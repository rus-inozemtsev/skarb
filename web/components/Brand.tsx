import { Pot } from "@/components/Pot";
import type { Locale } from "@/lib/locales";

/** Addresses of the plotno website. */
const STUDIO_URLS: Record<Locale, string> = {
  en: "https://plotno.by",
  be: "https://plotno.by/be",
  ru: "https://plotno.by/ru",
};

/** Mark and name of the product with a link to its studio. */
export function Brand({ locale }: { locale: Locale }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-flex items-center gap-2.5 font-heading text-xl font-semibold tracking-tight">
        <Pot className="size-8" />
        skarb
      </span>
      <a
        href={STUDIO_URLS[locale]}
        className="group -mx-3 -mt-2 -mb-3.5 px-3 py-4 text-xs leading-none text-muted hover:text-foreground"
      >
        by{" "}
        <span className="border-b border-foreground/25 group-hover:border-foreground">
          plotno
        </span>
      </a>
    </span>
  );
}
