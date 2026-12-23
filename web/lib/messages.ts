import type { Locale } from "@/lib/locales";

/** Texts of the waiting list form. */
export interface WaitlistMessages {
  email: string;
  join: string;
  hint: string;
  done: string;
  invalid: string;
  busy: string;
  failed: string;
  privacy: string;
}

/** Texts of the website in one language. */
export interface Messages {
  title: string;
  description: string;
  headline: string;
  lead: string;
  languages: string;
  ornament: string;
  features: { title: string; text: string }[];
  waitlist: WaitlistMessages;
}

/** Texts of the website in each language. */
export const messages: Record<Locale, Messages> = {
  be: {
    title: "Skarb — менеджар пароляў",
    description:
      "Паролі шыфруюцца на вашай прыладзе. На сервер трапляе толькі шыфратэкст.",
    headline: "Паролі, якія не\u00a0можа прачытаць нават наш\u00a0сервер",
    lead: "Skarb шыфруе паролі на вашай прыладзе майстар-паролем, які ведаеце толькі вы. Мы захоўваем шыфратэкст і не маем да яго ключа.",
    languages: "Мова",
    ornament: "Арнамент «Скарб»: гаршчок са скарбам з чырвоных крыжыкаў",
    features: [
      {
        title: "Шыфруецца ўвесь запіс",
        text: "Не толькі пароль, але і назва, адрас, лагін і нататкі.",
      },
      {
        title: "Адзін майстар-пароль",
        text: "Ён не пакідае вашу прыладу. Калі вы яго забудзеце, аднавіць паролі не зможа ніхто, нават мы.",
      },
      {
        title: "Пад рукой на Mac",
        text: "Знайсці і скапіяваць пароль можна ў невялікай праграме, не адкрываючы браўзер.",
      },
      {
        title: "Адкрыты код",
        text: "Як менавіта ўсё шыфруецца, апісана на GitHub, і гэта можна праверыць.",
      },
    ],
    waitlist: {
      email: "Ваша пошта",
      join: "Паведаміць",
      hint: "Напішам адзін раз, калі Skarb будзе гатовы.",
      done: "Дзякуй! Напішам, калі Skarb будзе гатовы.",
      invalid: "Праверце адрас пошты.",
      busy: "Занадта шмат спроб. Паспрабуйце пазней.",
      failed: "Не атрымалася. Паспрабуйце яшчэ раз.",
      privacy: "Палітыка прыватнасці",
    },
  },
  ru: {
    title: "Skarb — менеджер паролей",
    description:
      "Пароли шифруются на вашем устройстве. На сервер попадает только шифротекст.",
    headline: "Пароли, которые не\u00a0может прочитать даже наш\u00a0сервер",
    lead: "Skarb шифрует пароли на вашем устройстве мастер-паролем, который знаете только вы. Мы храним шифротекст и не имеем к нему ключа.",
    languages: "Язык",
    ornament: "Орнамент «Скарб»: горшок с кладом из красных крестиков",
    features: [
      {
        title: "Шифруется вся запись",
        text: "Не только пароль, но и название, адрес, логин и заметки.",
      },
      {
        title: "Один мастер-пароль",
        text: "Он не покидает ваше устройство. Если вы его забудете, восстановить пароли не сможет никто, даже мы.",
      },
      {
        title: "Под рукой на Mac",
        text: "Найти и скопировать пароль можно в небольшом приложении, не открывая браузер.",
      },
      {
        title: "Открытый код",
        text: "Как именно всё шифруется, описано на GitHub, и это можно проверить.",
      },
    ],
    waitlist: {
      email: "Ваша почта",
      join: "Сообщить",
      hint: "Напишем один раз, когда Skarb будет готов.",
      done: "Спасибо! Напишем, когда Skarb будет готов.",
      invalid: "Проверьте адрес почты.",
      busy: "Слишком много попыток. Попробуйте позже.",
      failed: "Не получилось. Попробуйте ещё раз.",
      privacy: "Политика конфиденциальности",
    },
  },
  en: {
    title: "Skarb — password manager",
    description:
      "Passwords are encrypted on your device. Only ciphertext reaches the server.",
    headline: "Passwords that even our\u00a0server cannot\u00a0read",
    lead: "Skarb encrypts passwords on your device with a master password that only you know. We store the ciphertext and have no key to it.",
    languages: "Language",
    ornament: "The “Skarb” ornament: a pot of treasure in red cross-stitches",
    features: [
      {
        title: "The whole entry is encrypted",
        text: "Not only the password but also the name, the address, the login and the notes.",
      },
      {
        title: "One master password",
        text: "It never leaves your device. If you forget it, nobody can recover your passwords, not even us.",
      },
      {
        title: "At hand on a Mac",
        text: "Find and copy a password in a small app without opening a browser.",
      },
      {
        title: "Open source",
        text: "How everything is encrypted is described on GitHub, and you can check it.",
      },
    ],
    waitlist: {
      email: "Your email",
      join: "Notify me",
      hint: "We will write once, when Skarb is ready.",
      done: "Thank you! We will write when Skarb is ready.",
      invalid: "Check the email address.",
      busy: "Too many attempts. Please try again later.",
      failed: "Something went wrong. Please try again.",
      privacy: "Privacy policy",
    },
  },
};
