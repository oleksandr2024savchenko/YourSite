/**
 * Shared lead model for the site forms. Validation runs on the server
 * (src/app/api/lead/route.server.ts); the client only adds native HTML checks.
 */

export const leadKinds = ["contact", "website-check"] as const;
export type LeadKind = (typeof leadKinds)[number];

/** Name of the invisible honeypot input. Real users never fill it. */
export const HONEYPOT_FIELD = "fax_number";

export type LeadPayload = {
  kind: LeadKind;
  locale: "de" | "en";
  name: string;
  email: string;
  phone: string;
  company: string;
  website: string;
  projectType: string;
  message: string;
  calculator: string;
  consent: boolean;
  page: string;
  /** ms timestamp when the form was rendered – submissions faster than a human are dropped. */
  startedAt: number;
};

export type LeadErrors = Partial<Record<"name" | "email" | "phone" | "website" | "consent" | "contact", string>>;

const LIMITS = {
  name: 120,
  email: 200,
  phone: 40,
  company: 160,
  website: 300,
  projectType: 120,
  message: 2500,
  calculator: 400,
  page: 200,
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9 ()/.-]{6,24}$/;

function str(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function normaliseUrl(value: string) {
  if (!value) return "";
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function parseLead(raw: unknown): { lead: LeadPayload; errors: LeadErrors; spam: boolean } {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const kind: LeadKind = leadKinds.includes(input.kind as LeadKind) ? (input.kind as LeadKind) : "contact";
  const locale = input.locale === "en" ? "en" : "de";
  const de = locale === "de";

  const lead: LeadPayload = {
    kind,
    locale,
    name: str(input.name, LIMITS.name),
    email: str(input.email, LIMITS.email).toLowerCase(),
    phone: str(input.phone, LIMITS.phone),
    company: str(input.company, LIMITS.company),
    website: str(input.website, LIMITS.website),
    projectType: str(input.projectType, LIMITS.projectType),
    message: str(input.message, LIMITS.message),
    calculator: str(input.calculator, LIMITS.calculator),
    consent: input.consent === true,
    page: str(input.page, LIMITS.page),
    startedAt: typeof input.startedAt === "number" ? input.startedAt : 0,
  };

  const errors: LeadErrors = {};
  if (lead.name.length < 2) errors.name = de ? "Bitte geben Sie Ihren Namen an." : "Please enter your name.";
  if (lead.email && !EMAIL_RE.test(lead.email)) errors.email = de ? "Bitte prüfen Sie die E-Mail-Adresse." : "Please check the email address.";
  if (lead.phone && !PHONE_RE.test(lead.phone)) errors.phone = de ? "Bitte prüfen Sie die Telefonnummer." : "Please check the phone number.";

  if (kind === "contact") {
    if (!lead.email) errors.email = de ? "Bitte geben Sie Ihre E-Mail-Adresse an." : "Please enter your email address.";
  } else {
    if (!lead.email && !lead.phone) {
      errors.contact = de ? "Bitte E-Mail oder Telefonnummer angeben." : "Please enter an email or phone number.";
    }
    if (!lead.website) errors.website = de ? "Bitte geben Sie die URL Ihrer Website an." : "Please enter your website URL.";
  }
  if (lead.website) {
    const url = normaliseUrl(lead.website);
    if (url) lead.website = url;
    // An odd website value ("keine") must not cost us an enquiry; only the check needs a real URL.
    else if (kind === "website-check") {
      errors.website = de ? "Bitte geben Sie eine gültige URL an (z. B. ihre-firma.at)." : "Please enter a valid URL (e.g. your-company.com).";
    }
  }
  if (!lead.consent) {
    errors.consent = de ? "Bitte stimmen Sie der Datenschutzerklärung zu." : "Please accept the privacy policy.";
  }

  const honeypot = str(input[HONEYPOT_FIELD], 200);
  const elapsed = Date.now() - lead.startedAt;
  // Negative values come from visitors whose clock runs ahead – not from bots.
  const tooFast = lead.startedAt > 0 && elapsed >= 0 && elapsed < 2500;
  return { lead, errors, spam: Boolean(honeypot) || tooFast };
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Telegram message in HTML parse mode. All user input is escaped. */
export function formatTelegramMessage(lead: LeadPayload, meta: { site?: string } = {}) {
  const title = lead.kind === "website-check" ? "🔎 <b>Neuer Website-Check</b>" : "📩 <b>Neue Anfrage</b>";
  const rows: [string, string][] = [
    ["Name", lead.name],
    ["E-Mail", lead.email],
    ["Telefon", lead.phone],
    ["Firma", lead.company],
    ["Website", lead.website],
    ["Projekt", lead.projectType],
    ["Kostenrechner", lead.calculator],
  ];
  const lines = [title, ""];
  for (const [label, value] of rows) {
    if (value) lines.push(`<b>${label}:</b> ${escapeHtml(value)}`);
  }
  if (lead.message) lines.push("", "<b>Nachricht:</b>", escapeHtml(lead.message));
  lines.push(
    "",
    `<i>Sprache: ${lead.locale.toUpperCase()} · Seite: ${escapeHtml(lead.page || "–")}${meta.site ? ` · ${escapeHtml(meta.site)}` : ""}</i>`,
    "<i>DSGVO-Einwilligung: ja</i>",
  );
  // LIMITS keep the visible text below Telegram's 4096 characters, so tags are never cut.
  return lines.join("\n");
}
