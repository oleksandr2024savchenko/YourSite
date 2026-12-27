#!/usr/bin/env bash
# One-time setup of the Takt website on an Ubuntu server, next to other apps.
#
#   sudo bash server-setup.sh
#
# What it does:
#   - puts its own Node.js 22 into /opt/takt/node (a system Node stays as it is)
#   - creates a system user and a systemd service "takt" on 127.0.0.1:3200
#   - adds ONE nginx site for the free hostname <ip-with-dashes>.sslip.io
#   - gets a free Let's Encrypt certificate for that hostname
#   - lets the deploy user restart only this service
# Existing nginx sites and apps are not modified. Safe to run again.
set -euo pipefail

APP_PORT="${TAKT_PORT:-3200}"
HOST="${TAKT_HOST:-141-94-204-160.sslip.io}"
DEPLOY_USER="${TAKT_DEPLOY_USER:-ubuntu}"
APP_DIR=/opt/takt
ENV_FILE=/etc/takt/takt.env

if [[ $EUID -ne 0 ]]; then echo "Run with sudo: sudo bash $0"; exit 1; fi
id -u "$DEPLOY_USER" >/dev/null

# --- Safety checks, before anything is changed ------------------------------
port_users() { ss -Hltnp "sport = :$1"; }

if [[ -n "$(port_users "$APP_PORT")" ]] && ! systemctl is-active --quiet takt; then
  echo "!! Port $APP_PORT is already in use:"; port_users "$APP_PORT"
  echo "   Nothing was changed. Rerun with a free port: sudo TAKT_PORT=3201 bash $0"
  exit 1
fi
for port in 80 443; do
  if port_users "$port" | grep -v nginx | grep -q .; then
    echo "!! Port $port is used by something other than nginx:"; port_users "$port"
    echo "   Nothing was changed. Send this output to Claude."
    exit 1
  fi
done
if command -v nginx >/dev/null && ! nginx -t 2>/dev/null; then
  echo "!! The existing nginx configuration has errors:"; nginx -t || true
  echo "   Nothing was changed. Send this output to Claude."
  exit 1
fi

# --- Packages ----------------------------------------------------------------
echo "==> Installing nginx, certbot, rsync (if missing)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
# --no-upgrade: leave versions that other apps already rely on alone
apt-get install -y -qq --no-upgrade nginx certbot python3-certbot-nginx rsync curl ca-certificates xz-utils >/dev/null

# --- Private Node.js 22 ------------------------------------------------------
if [[ ! -x $APP_DIR/node/bin/node ]]; then
  case "$(uname -m)" in
    x86_64) arch=x64 ;;
    aarch64) arch=arm64 ;;
    *) echo "!! Unsupported CPU: $(uname -m)"; exit 1 ;;
  esac
  echo "==> Installing Node.js 22 into $APP_DIR/node"
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  base=https://nodejs.org/dist/latest-v22.x
  curl -fsSL "$base/SHASUMS256.txt" -o "$tmp/sums"
  grep "linux-$arch.tar.xz\$" "$tmp/sums" > "$tmp/sum"
  file=$(awk '{print $2}' "$tmp/sum")
  curl -fsSL "$base/$file" -o "$tmp/$file"
  (cd "$tmp" && sha256sum -c sum)
  mkdir -p $APP_DIR/node
  tar -xJf "$tmp/$file" -C $APP_DIR/node --strip-components=1 --no-same-owner
fi
echo "    Node $($APP_DIR/node/bin/node -v)"

# --- User, folders, secrets file ---------------------------------------------
id -u takt >/dev/null 2>&1 || useradd --system --user-group --no-create-home --shell /usr/sbin/nologin takt
mkdir -p $APP_DIR/app /etc/takt
chown "$DEPLOY_USER:" $APP_DIR/app
if [[ ! -f $ENV_FILE ]]; then
  cat > $ENV_FILE <<'ENV'
# Takt website secrets. After editing: sudo systemctl restart takt
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
ENV
fi
# systemd reads this file as root, so nobody else needs access
chown root:root $ENV_FILE
chmod 600 $ENV_FILE

# --- systemd service ----------------------------------------------------------
cat > /etc/systemd/system/takt.service <<UNIT
[Unit]
Description=Takt website (Next.js)
After=network-online.target
Wants=network-online.target

[Service]
User=takt
Group=takt
WorkingDirectory=$APP_DIR/app
EnvironmentFile=$ENV_FILE
Environment=NODE_ENV=production
Environment=PORT=$APP_PORT
Environment=HOSTNAME=127.0.0.1
ExecStart=$APP_DIR/node/bin/node server.js
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=full
ProtectHome=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable takt >/dev/null 2>&1
if [[ -f $APP_DIR/app/server.js ]]; then systemctl restart takt; fi

sudoers=$(mktemp)
echo "$DEPLOY_USER ALL=(root) NOPASSWD: /usr/bin/systemctl restart takt" > "$sudoers"
visudo -cf "$sudoers" >/dev/null
install -m 440 -o root -g root "$sudoers" /etc/sudoers.d/takt-deploy
rm -f "$sudoers"

# --- nginx site (only for this hostname) ---------------------------------------
cat > /etc/nginx/sites-available/takt <<NGINX
server {
    listen 80;
    server_name $HOST;

    client_max_body_size 64k;

    location / {
        proxy_pass http://127.0.0.1:$APP_PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
NGINX
ln -sf /etc/nginx/sites-available/takt /etc/nginx/sites-enabled/takt
if ! nginx -t; then
  rm -f /etc/nginx/sites-enabled/takt
  echo "!! nginx rejected the new site, so it was switched off again. Send this output to Claude."
  exit 1
fi
systemctl reload-or-restart nginx

if command -v ufw >/dev/null && ufw status | grep -q "Status: active"; then
  ufw allow 'Nginx Full' >/dev/null
fi

# --- HTTPS ----------------------------------------------------------------------
echo "==> Requesting a Let's Encrypt certificate for $HOST"
if certbot --nginx -d "$HOST" --non-interactive --agree-tos --register-unsafely-without-email --keep-until-expiring --redirect; then
  result="https://$HOST"
else
  result="http://$HOST  (certificate FAILED - send the output above to Claude)"
fi

echo
echo "================ Done ================"
echo "Address: $result"
echo "It shows \"502 Bad Gateway\" until the first deploy from GitHub."
echo "Telegram data: sudo nano $ENV_FILE   then: sudo systemctl restart takt"
