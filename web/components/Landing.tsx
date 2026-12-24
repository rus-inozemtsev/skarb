/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { Footer } from "@/components/Footer";
import { Illustration } from "@/components/Illustration";
import { Pot } from "@/components/Pot";
import { SiteHeader } from "@/components/SiteHeader";
import { authPageUrl } from "@/lib/env";
import { LOCALES, type Locale } from "@/lib/locales";
import { DOWNLOAD_URL } from "@/lib/links";
import { messages } from "@/lib/messages";
import { BRAND_BUTTON, TEXT_BUTTON } from "@/lib/styles";

/** Properties of the landing page. */
interface LandingProps {
  locale: Locale;
  /** Paths of the page in each language. */
  paths?: Record<Locale, string>;
  /** Whether the main button opens the vault instead of the sign-up. */
  isSignedIn?: boolean;
}

/** Page that describes the product. */
export function Landing({ locale, paths, isSignedIn }: LandingProps) {
  const texts = messages[locale];
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col p-gutter">
      <SiteHeader locale={locale} paths={paths} />
      <main className="flex flex-1 flex-col justify-center gap-16 py-16">
        <section className="grid items-center gap-10 md:grid-cols-[1fr_auto] md:gap-16">
          <div>
            <h1 className="text-4xl leading-tight text-balance sm:text-5xl sm:leading-tight">
              {texts.headline}
            </h1>
            <p className="mt-4 max-w-xl text-xl">{texts.lead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={
                  isSignedIn ? LOCALES[locale] : authPageUrl(locale, "/sign-up")
                }
                className={BRAND_BUTTON}
              >
                {isSignedIn ? texts.openVault : texts.start}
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
            className="order-first size-40 rounded-[32px] bg-brand-tile p-4 text-brand-stitch md:order-none md:size-72 md:rounded-[48px] md:p-7"
            label={texts.ornament}
            isAnimated
          />
        </section>
        <ul className="grid gap-x-12 gap-y-8 md:grid-cols-2">
          {texts.features.map(({ illustration, title, text }) => (
            <li
              key={illustration}
              className="grid grid-cols-[auto_1fr] content-start gap-x-4 border-t-2 border-brand-line pt-4 sm:grid-rows-[auto_1fr] sm:gap-x-6"
            >
              <Illustration
                name={illustration}
                className="size-16 sm:row-span-2 sm:size-26"
              />
              <h2 className="self-end text-xl text-brand-text">{title}</h2>
              <p className="col-span-2 mt-2 sm:col-span-1 sm:mt-1">{text}</p>
            </li>
          ))}
        </ul>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
