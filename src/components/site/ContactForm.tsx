"use client";

import { useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { Locale } from "@/i18n/dictionary";
import { ui } from "@/content/ui";
import { tx } from "@/content/copy";
import { CONTACT_EMAIL } from "@/lib/site";
import { HONEYPOT_FIELD } from "@/lib/lead";
import { submitLead } from "@/lib/submit-lead";
import { ConsentField, Honeypot, fieldClass, labelClass, revealOnMount } from "./form-parts";

export default function ContactForm({
  locale,
  defaultProject,
  compact = false,
}: {
  locale: Locale;
  defaultProject?: string;
  compact?: boolean;
}) {
  const copy = ui.form;
  const pathname = usePathname();
  const [startedAt] = useState(() => Date.now());
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">(
    "idle",
  );
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    website: "",
    projectType: defaultProject ?? "",
    message: "",
    dsgvo: false,
  });

  const update = (field: keyof typeof form) => (value: string | boolean) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.dsgvo) return;
    setStatus("sending");

    const { dsgvo, ...fields } = form;
    const result = await submitLead(
      fields,
      { kind: "contact", locale, consent: dsgvo, page: pathname, startedAt },
      { [HONEYPOT_FIELD]: honeypot },
      form.projectType || "Anfrage",
    );
    setStatus(result.ok ? "success" : "error");
  };

  if (status === "success") {
    return (
      <div ref={revealOnMount} role="status" className="rounded-2xl border border-accent/40 bg-accent-soft/50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-accent-deep" />
        <h3 className="mt-4 text-xl font-semibold text-charcoal">
          {tx(copy.successTitle, locale)}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {tx(copy.successText, locale)}
        </p>
        <button
          type="button"
          className="mt-6 text-sm font-medium text-accent-dark hover:text-charcoal"
          onClick={() => {
            setStatus("idle");
            setForm({
              name: "",
              email: "",
              company: "",
              website: "",
              projectType: defaultProject ?? "",
              message: "",
              dsgvo: false,
            });
          }}
        >
          {tx(copy.another, locale)}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`relative ${compact ? "" : "space-y-4"}`}>
      <Honeypot value={honeypot} onChange={setHoneypot} />
      <div className={compact ? "space-y-4" : "space-y-4"}>
        <div>
          <label htmlFor="lead-name" className={labelClass}>
            {tx(copy.name, locale)}
          </label>
          <input
            id="lead-name"
            name="name"
            required
            value={form.name}
            onChange={(e) => update("name")(e.target.value)}
            className={`mt-2 ${fieldClass}`}
          />
        </div>
        <div>
          <label htmlFor="lead-email" className={labelClass}>
            {tx(copy.email, locale)}
          </label>
          <input
            id="lead-email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => update("email")(e.target.value)}
            className={`mt-2 ${fieldClass}`}
          />
        </div>
        <div>
          <label htmlFor="lead-company" className={labelClass}>
            {tx(copy.company, locale)}
          </label>
          <input
            id="lead-company"
            name="company"
            value={form.company}
            onChange={(e) => update("company")(e.target.value)}
            className={`mt-2 ${fieldClass}`}
          />
        </div>
        <div>
          <label htmlFor="lead-website" className={labelClass}>
            {tx(copy.website, locale)}
          </label>
          <input
            id="lead-website"
            name="website"
            value={form.website}
            onChange={(e) => update("website")(e.target.value)}
            className={`mt-2 ${fieldClass}`}
          />
        </div>
        <div>
          <label htmlFor="lead-project" className={labelClass}>
            {tx(copy.projectType, locale)}
          </label>
          <select
            id="lead-project"
            name="projectType"
            required
            value={form.projectType}
            onChange={(e) => update("projectType")(e.target.value)}
            className={`mt-2 ${fieldClass}`}
          >
            <option value="" disabled>
              {tx(copy.projectTypePlaceholder, locale)}
            </option>
            {copy.projectOptions.map((option) => (
              <option key={option.de} value={tx(option, locale)}>
                {tx(option, locale)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="lead-message" className={labelClass}>
            {tx(copy.message, locale)}
          </label>
          <textarea
            id="lead-message"
            name="message"
            rows={4}
            value={form.message}
            onChange={(e) => update("message")(e.target.value)}
            className={`mt-2 resize-none ${fieldClass}`}
          />
        </div>
        <ConsentField locale={locale} checked={form.dsgvo} onChange={update("dsgvo")} />
      </div>

      {status === "error" && (
        <p className="text-sm text-red-700">
          {tx(copy.error, locale)}{" "}
          <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent-dark px-6 py-3.5 text-sm font-medium text-white shadow-sm transition-colors duration-300 hover:bg-charcoal disabled:opacity-70"
      >
        {status === "sending" ? tx(copy.sending, locale) : tx(copy.submit, locale)}
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
