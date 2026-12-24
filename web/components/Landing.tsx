/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Pot } from "@/components/Pot";
import { SiteHeader } from "@/components/SiteHeader";
import { authPageUrl } from "@/lib/env";
import { LOCALES, type Locale } from "@/lib/locales";
import { DOWNLOAD_URL } from "@/lib/links";
import { messages } from "@/lib/messages";
import { PRIMARY_BUTTON, TEXT_BUTTON } from "@/lib/styles";

/** Properties of the landing page. */
interface LandingProps {
  locale: Locale;
  /** Paths of the page in each language. */
  paths?: Record<Locale, string>;
  /** Menu of the signed-in visitor. */
  menu?: ReactNode;
}

/** Page that describes the product. */
export function Landing({ locale, paths, menu }: LandingProps) {
  const texts = messages[locale];
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col p-gutter">
      <SiteHeader locale={locale} paths={paths} menu={menu} />
      <main className="flex flex-1 flex-col justify-center gap-16 py-16">
        <section className="grid items-center gap-10 md:grid-cols-[1fr_auto] md:gap-16">
          <div className="flex flex-col items-start gap-6">
            <h1 className="text-4xl leading-tight text-balance sm:text-5xl sm:leading-tight">
              {texts.headline}
            </h1>
            <p className="max-w-xl text-xl">{texts.lead}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={menu ? LOCALES[locale] : authPageUrl(locale, "/sign-up")}
                className={PRIMARY_BUTTON}
              >
                {menu ? texts.openVault : texts.start}
              </a>
              <a
                href={DOWNLOAD_URL}
                className={`hidden sm:inline ${TEXT_BUTTON}`}
              >
                {texts.download}
              </a>
            </div>
          </div>
          <Pot
            className="order-first size-40 md:order-none md:size-72"
            label={texts.ornament}
            isAnimated
          />
        </section>
        <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {texts.features.map(({ title, text }) => (
            <li key={title} className="border-t border-line pt-4">
              <h2 className="text-xl">{title}</h2>
              <p className="mt-1">{text}</p>
            </li>
          ))}
        </ul>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
