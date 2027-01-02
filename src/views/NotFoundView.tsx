import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/dictionary";
import SiteShell from "@/components/site/SiteShell";
import { ui } from "@/content/ui";
import { tx } from "@/content/copy";
import { paths, withLocale } from "@/lib/routes";

export default function NotFoundView({ locale }: { locale: Locale }) {
  const copy = ui.notFound;
  const links = [
    { href: paths.services, label: copy.services },
    { href: paths.preise, label: copy.prices },
    { href: paths.contact, label: copy.contact },
  ];
  return (
    <SiteShell locale={locale}>
      <main className="hero-atmosphere flex flex-1 items-center">
        <div className="mx-auto w-full max-w-2xl px-4 py-20 text-center sm:px-6 sm:py-32">
          <p className="text-sm font-medium text-accent-dark">{tx(copy.eyebrow, locale)}</p>
          <h1 className="mt-3 text-4xl break-words text-charcoal sm:text-5xl">{tx(copy.title, locale)}</h1>
          <p className="mt-5 text-lg text-balance text-muted">{tx(copy.text, locale)}</p>
          <Link
            href={withLocale(paths.home, locale)}
            className="group mt-9 inline-flex min-h-12 items-center gap-2 rounded-full bg-accent-dark px-7 py-3.5 text-sm font-medium text-white transition-colors duration-300 hover:bg-charcoal"
          >
            {tx(copy.home, locale)}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-3 text-sm font-medium">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={withLocale(link.href, locale)}
                  className="inline-block py-1 text-accent-dark underline-offset-4 hover:underline"
                >
                  {tx(link.label, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </SiteShell>
  );
}
