"use client";

import { useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { Locale } from "@/i18n/dictionary";
import { ui } from "@/content/ui";
import { tx } from "@/content/copy";
import { CONTACT_EMAIL } from "@/lib/site";
import { HONEYPOT_FIELD, type LeadErrors } from "@/lib/lead";
import { submitLead } from "@/lib/submit-lead";
import { ConsentField, Honeypot, fieldClass, labelClass, revealOnMount } from "./form-parts";

/** Short lead form for the free website check: URL, name and one way to reply. */
export default function CheckForm({ locale }: { locale: Locale }) {
  const copy = ui.check;
  const pathname = usePathname();
  const [startedAt] = useState(() => Date.now());
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errors, setErrors] = useState<LeadErrors>({});
  const [form, setForm] = useState({ website: "", name: "", contact: "" });
  const [consent, setConsent] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("sending");
    setErrors({});
    const contact = form.contact.trim();
    const result = await submitLead(
      {
        website: form.website,
        name: form.name,
        // One field for both: an @ makes it an email address
        ...(contact.includes("@") ? { email: contact } : { phone: contact }),
      },
      { kind: "website-check", locale, consent, page: pathname, startedAt },
      { [HONEYPOT_FIELD]: honeypot },
      "Website Check",
    );
    setErrors(result.errors);
    setStatus(result.ok ? "success" : "error");
    const { website, name } = result.errors;
    if (Object.keys(result.errors).length > 0) {
      document.getElementById(`check-${website ? "website" : name ? "name" : "contact"}`)?.focus();
    }
  };

  if (status === "success") {
    return (
      <div ref={revealOnMount} role="status" className="py-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-accent-deep" />
        <h2 className="mt-4 text-2xl text-charcoal">{tx(copy.successTitle, locale)}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">{tx(copy.successText, locale)}</p>
      </div>
    );
  }

  const messages = {
    website: errors.website,
    name: errors.name,
    contact: errors.contact ?? errors.email ?? errors.phone,
  };
  const inputs = [
    { key: "website", label: copy.url, placeholder: copy.urlPlaceholder, inputMode: "url", autoComplete: "url" },
    { key: "name", label: ui.form.name, placeholder: undefined, inputMode: "text", autoComplete: "name" },
    { key: "contact", label: copy.contact, placeholder: undefined, inputMode: "email", autoComplete: "email" },
  ] as const;

  return (
    <form onSubmit={handleSubmit} className="relative space-y-4">
      <Honeypot value={honeypot} onChange={setHoneypot} />
      <h2 className="text-2xl text-charcoal">{tx(copy.title, locale)}</h2>
      {inputs.map(({ key, label, placeholder, inputMode, autoComplete }) => (
        <div key={key}>
          <label htmlFor={`check-${key}`} className={labelClass}>
            {tx(label, locale)}
          </label>
          <input
            id={`check-${key}`}
            name={key}
            required
            inputMode={inputMode}
            autoComplete={autoComplete}
            autoCapitalize={key === "name" ? "words" : "none"}
            placeholder={placeholder && tx(placeholder, locale)}
            value={form[key]}
            aria-invalid={messages[key] ? true : undefined}
            aria-describedby={messages[key] ? `check-${key}-error` : undefined}
            onChange={(event) => setForm((prev) => ({ ...prev, [key]: event.target.value }))}
            className={`mt-2 ${fieldClass}`}
          />
          {messages[key] && (
            <p id={`check-${key}-error`} role="alert" className="mt-1.5 text-sm text-red-700">
              {messages[key]}
            </p>
          )}
        </div>
      ))}
      <ConsentField locale={locale} checked={consent} onChange={setConsent} />
      {status === "error" && Object.keys(errors).length === 0 && (
        <p role="alert" className="text-sm text-red-700">
          {tx(ui.form.error, locale)}{" "}
          <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent-dark px-6 py-3.5 text-sm font-medium text-white shadow-sm transition-colors duration-300 hover:bg-charcoal disabled:opacity-70"
      >
        {status === "sending" ? tx(ui.form.sending, locale) : tx(copy.submit, locale)}
        <ArrowRight className="h-4 w-4" />
      </button>
      <p className="text-center text-xs text-muted">{tx(copy.note, locale)}</p>
    </form>
  );
}
