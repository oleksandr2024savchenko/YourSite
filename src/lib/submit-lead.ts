import { FORM_ENDPOINT } from "@/lib/site";
import type { LeadErrors, LeadKind } from "@/lib/lead";

/** Own backend (Telegram) on the server; empty on the static preview, which uses FormSubmit. */
export const LEAD_ENDPOINT = process.env.NEXT_PUBLIC_LEAD_ENDPOINT ?? "";

export type LeadMeta = {
  kind: LeadKind;
  locale: "de" | "en";
  consent: boolean;
  page: string;
  startedAt: number;
};

/**
 * Sends a form to whichever backend this build has. `bot` is the honeypot
 * value and only travels to our own endpoint, which drops such submissions.
 */
export async function submitLead(
  fields: Record<string, string>,
  meta: LeadMeta,
  bot: Record<string, string>,
  subject: string,
): Promise<{ ok: boolean; errors: LeadErrors }> {
  const payload = LEAD_ENDPOINT
    ? { ...fields, ...meta, ...bot }
    : { ...fields, _subject: `Takt: ${subject}`, _template: "table", _captcha: "false" };
  try {
    const response = await fetch(LEAD_ENDPOINT || FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    if (response.ok) return { ok: true, errors: {} };
    const body = response.status === 422 ? await response.json() : {};
    return { ok: false, errors: body.fields ?? {} };
  } catch {
    return { ok: false, errors: {} };
  }
}
