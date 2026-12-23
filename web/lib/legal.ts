import type { ComponentType } from "react";
import { PrivacyEn } from "@/content/legal/privacy.en";
import { PrivacyRu } from "@/content/legal/privacy.ru";
import { PrivacyBe } from "@/content/legal/privacy.be";
import { TermsEn } from "@/content/legal/terms.en";
import { TermsRu } from "@/content/legal/terms.ru";
import { TermsBe } from "@/content/legal/terms.be";
import { LOCALES, type Locale } from "@/lib/locales";

/** Legal page in one language. */
interface LegalText {
  title: string;
  description: string;
  Text: ComponentType;
}

/** Legal pages by their address and language. */
export const LEGAL = {
  privacy: {
    be: {
      title: "Палітыка прыватнасці",
      description: "Якія даныя атрымлівае Skarb і што з імі адбываецца.",
      Text: PrivacyBe,
    },
    ru: {
      title: "Политика конфиденциальности",
      description: "Какие данные получает Skarb и что с ними происходит.",
      Text: PrivacyRu,
    },
    en: {
      title: "Privacy Policy",
      description: "What data Skarb receives and what happens to it.",
      Text: PrivacyEn,
    },
  },
  terms: {
    be: {
      title: "Умовы выкарыстання",
      description: "Правілы выкарыстання Skarb.",
      Text: TermsBe,
    },
    ru: {
      title: "Условия использования",
      description: "Правила использования Skarb.",
      Text: TermsRu,
    },
    en: {
      title: "Terms of Use",
      description: "The rules for using Skarb.",
      Text: TermsEn,
    },
  },
} satisfies Record<string, Record<Locale, LegalText>>;

/** Address of a legal page within its language. */
export type LegalSlug = keyof typeof LEGAL;

/** Addresses of the legal pages. */
export const LEGAL_SLUGS = Object.keys(LEGAL) as LegalSlug[];

/** Checks that a legal page with this address exists. */
export function isLegalSlug(slug: string): slug is LegalSlug {
  return Object.hasOwn(LEGAL, slug);
}

/** Returns the paths of a legal page in each language. */
export function legalPaths(slug: LegalSlug): Record<Locale, string> {
  const path = (locale: Locale) =>
    `${LOCALES[locale].replace(/\/$/, "")}/legal/${slug}`;
  return { en: path("en"), be: path("be"), ru: path("ru") };
}
