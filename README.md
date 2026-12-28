# Takt — website

Static export of the Next.js website for Vienna web projects.

## Live site

https://oleksandr2024savchenko.github.io/YourSite/

## Required Pages setting (one-time)

1. Open the repo on GitHub → **Settings** → **Pages**
2. Under **Build and deployment** → **Source**, choose **Deploy from a branch**
3. Branch: **`gh-pages`** / folder: **`/ (root)`**
4. Save

Do **not** use `main` as the Pages branch — that only shows the README.

## Redeploy

```bash
git add -A
git commit -m "Update site"
git push origin main
```

GitHub Actions builds the site and updates the `gh-pages` branch automatically
(on pushes to `main` and to the working branch `claude/bold-feynman-52ayl5`).
The Pages build is a **preview**: it is marked `noindex` so it never competes
with the main domain in search.

## Own server (with backend)

`deploy-server.yml` builds the standalone Next.js server (incl. `/api/lead`,
which sends enquiries to Telegram) and deploys it on every push to `main` and
the working branch. It skips itself until the repository secret
`DEPLOY_SSH_KEY` exists. One-time server setup: `deploy/server-setup.sh`
(works next to an existing Caddy or nginx).
`TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` live only on the server, in
`/etc/takt/takt.env`. Test address: https://141-94-204-160.sslip.io

## Contact form

On the own server the form posts to `/api/lead` (Telegram). The GitHub Pages
preview posts to FormSubmit (`hello@clearpoint.at`). The first submission sends a confirmation mail that must be approved once.
