import Link from "next/link";
import type { Locale } from "@/i18n/dictionary";
import { ui } from "@/content/ui";
import { tx } from "@/content/copy";
import { withLocale } from "@/lib/routes";
import { HONEYPOT_FIELD } from "@/lib/lead";

export const fieldClass =
  "w-full rounded-2xl border border-border bg-surface px-4 py-3 text-base text-charcoal transition-all duration-300 placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none md:text-sm";
export const labelClass = "block text-xs font-medium tracking-wide text-charcoal";

/**
 * Ref for the thank-you box: it is shorter than the form it replaces, so on
 * phones it would otherwise end up above the visible area.
 */
export function revealOnMount(element: HTMLElement | null) {
  element?.scrollIntoView({ block: "center" });
}

/** Hidden from people, bots fill it in. Needs a positioned <form> around it. */
export function Honeypot({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute top-0 left-0 h-px w-px overflow-hidden opacity-0">
      <input
        name={HONEYPOT_FIELD}
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export function ConsentField({
  locale,
  checked,
  onChange,
}: {
  locale: Locale;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 text-sm leading-relaxed text-muted">
      <input
        type="checkbox"
        required
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 rounded border-border accent-accent-dark md:mt-1 md:h-4 md:w-4"
      />
      <span>
        {tx(ui.form.dsgvo, locale)}{" "}
        <Link
          href={withLocale("/datenschutz/", locale)}
          className="font-medium text-accent-dark underline-offset-2 hover:underline"
        >
          {tx(ui.form.dsgvoLink, locale)}
        </Link>
        .
      </span>
    </label>
  );
}
