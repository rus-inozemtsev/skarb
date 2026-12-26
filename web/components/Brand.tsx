/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { Pot } from "@/components/Pot";
import { LOCALES, type Locale } from "@/lib/locales";

/** Addresses of the plotno website. */
const STUDIO_URLS: Record<Locale, string> = {
  en: "https://plotno.by",
  be: "https://plotno.by/be",
  ru: "https://plotno.by/ru",
};

/** Mark and name of the product with links to the home page and the studio. */
export function Brand({ locale }: { locale: Locale }) {
  return (
    <span className="inline-flex h-10 items-center gap-2 pointer-coarse:h-touch">
      <Link
        href={LOCALES[locale]}
        prefetch={false}
        className="inline-flex items-center gap-2.5 rounded-sm text-xl font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-foreground/30"
      >
        <Pot className="size-8 text-brand-stitch" />
        Skarb
      </Link>
      <a
        href={STUDIO_URLS[locale]}
        className="group -mx-3 -mt-2 -mb-3.5 px-3 py-4 text-xs leading-none text-muted outline-none hover:text-foreground"
      >
        by{" "}
        <span className="border-b border-foreground/25 group-hover:border-brand-text group-focus-visible:ring-3 group-focus-visible:ring-foreground/30">
          plotno
        </span>
      </a>
    </span>
  );
}
