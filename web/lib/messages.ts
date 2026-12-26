import type { IllustrationName } from "@/lib/illustrations";
import type { Locale } from "@/lib/locales";

/** Texts of the website in one language. */
export interface Messages {
  title: string;
  description: string;
  headline: string;
  lead: string;
  languages: string;
  ornament: string;
  features: { illustration: IllustrationName; title: string; text: string }[];
  docs: string;
  download: string;
  notFound: { title: string; text: string; home: string };
  cookies: { title: string; text: string; more: string; close: string };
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
        illustration: "code",
        title: "Адкрыты код",
        text: "Код праграмы і сервера апублікаваны на GitHub па ліцэнзіі PolyForm Strict 1.0.0 з дадатковымі дазволамі. Вы можаце праверыць, як усё шыфруецца.",
      },
      {
        illustration: "keyboard",
        title: "Усё з клавіятуры",
        text: "Знайсці, скапіяваць, дадаць і змяніць запіс можна без мышы. На Mac акно адкрываецца праз ⌃⌥⌘P, а спіс клавіш праз ?.",
      },
      {
        illustration: "light",
        title: "Мала важыць",
        text: "Праграма для Mac спампоўваецца як файл на 5 МБ і займае 10 МБ на дыску.",
      },
      {
        illustration: "fast",
        title: "Працуе імгненна",
        text: "Сярод тысячы запісаў праграма для Mac знаходзіць патрэбны за сотую долю секунды.",
      },
      {
        illustration: "entry",
        title: "Шыфруецца ўвесь запіс",
        text: "Не толькі пароль, але і назва, адрас, лагін, нататкі і файлы. Нават уладальнік сервера не можа прачытаць вашы паролі.",
      },
      {
        illustration: "key",
        title: "Адзін майстар-пароль",
        text: "Ён не пакідае вашу прыладу. Калі вы яго забудзеце, аднавіць паролі не зможа ніхто, нават мы.",
      },
      {
        illustration: "computer",
        title: "Працуе без інтэрнэту і рэгістрацыі",
        text: "Праграма для Mac трымае зашыфраванае сховішча на вашым камп’ютары. Акаўнт патрэбны толькі для сінхранізацыі.",
      },
      {
        illustration: "devices",
        title: "Сінхранізуецца, калі захочаце",
        text: "Увайдзіце ў акаўнт, і тыя ж паролі будуць на іншым Mac. На сервер яны трапляюць ужо зашыфраванымі.",
      },
      {
        illustration: "file",
        title: "Файлы побач з паролем",
        text: "Да запісу можна прымацаваць ключы SSH, сертыфікаты і іншыя файлы. Яны, як і іх назвы, шыфруюцца на вашай прыладзе.",
      },
      {
        illustration: "hourglass",
        title: "Прыбірае за сабой",
        text: "Скапіяваны пароль знікае з буфера праз 30 секунд, а сховішча блакуецца, калі вы адышлі.",
      },
    ],
    docs: "Дакументацыя",
    download: "Спампаваць для Mac",
    notFound: {
      title: "Старонка не знойдзена",
      text: "Такога адраса ў Skarb няма. Праверце яго або пачніце з галоўнай.",
      home: "На галоўную",
    },
    cookies: {
      title: "Паведамленне пра cookie",
      text: "Cookie патрэбныя толькі для ўваходу ў акаўнт і мовы. Для рэкламы і аналітыкі мы іх не ставім.",
      more: "Падрабязней",
      close: "Зразумела",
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
        illustration: "code",
        title: "Открытый код",
        text: "Код приложения и сервера опубликован на GitHub по лицензии PolyForm Strict 1.0.0 с дополнительными разрешениями. Вы можете проверить, как всё шифруется.",
      },
      {
        illustration: "keyboard",
        title: "Всё с клавиатуры",
        text: "Найти, скопировать, добавить и изменить запись можно без мыши. На Mac окно открывается по ⌃⌥⌘P, а список клавиш по ?.",
      },
      {
        illustration: "light",
        title: "Мало весит",
        text: "Приложение для Mac скачивается как файл на 5 МБ и занимает 10 МБ на диске.",
      },
      {
        illustration: "fast",
        title: "Работает мгновенно",
        text: "Среди тысячи записей приложение для Mac находит нужную за сотую долю секунды.",
      },
      {
        illustration: "entry",
        title: "Шифруется вся запись",
        text: "Не только пароль, но и название, адрес, логин, заметки и файлы. Даже владелец сервера не может прочитать ваши пароли.",
      },
      {
        illustration: "key",
        title: "Один мастер-пароль",
        text: "Он не покидает ваше устройство. Если вы его забудете, восстановить пароли не сможет никто, даже мы.",
      },
      {
        illustration: "computer",
        title: "Работает без интернета и регистрации",
        text: "Приложение для Mac держит зашифрованное хранилище на вашем компьютере. Аккаунт нужен только для синхронизации.",
      },
      {
        illustration: "devices",
        title: "Синхронизируется, если захотите",
        text: "Войдите в аккаунт, и те же пароли будут на другом Mac. На сервер они попадают уже зашифрованными.",
      },
      {
        illustration: "file",
        title: "Файлы рядом с паролем",
        text: "К записи можно приложить ключи SSH, сертификаты и другие файлы. Они, как и их имена, шифруются на вашем устройстве.",
      },
      {
        illustration: "hourglass",
        title: "Убирает за собой",
        text: "Скопированный пароль исчезает из буфера через 30 секунд, а хранилище блокируется, когда вы отошли.",
      },
    ],
    docs: "Документация",
    download: "Скачать для Mac",
    notFound: {
      title: "Страница не найдена",
      text: "Такого адреса в Skarb нет. Проверьте его или начните с главной.",
      home: "На главную",
    },
    cookies: {
      title: "Сообщение о cookie",
      text: "Cookie нужны только для входа в аккаунт и языка. Для рекламы и аналитики мы их не ставим.",
      more: "Подробнее",
      close: "Понятно",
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
        illustration: "code",
        title: "Source available",
        text: "The code of the app and of the server is on GitHub under the PolyForm Strict 1.0.0 license with additional permissions. You can check how everything is encrypted.",
      },
      {
        illustration: "keyboard",
        title: "Keyboard friendly",
        text: "Find, copy, add and edit an entry without a mouse. On a Mac, ⌃⌥⌘P opens the window, and ? shows the list of keys.",
      },
      {
        illustration: "light",
        title: "Lightweight",
        text: "The Mac app is a 5 MB download and takes 10 MB on the disk.",
      },
      {
        illustration: "fast",
        title: "Blazing fast",
        text: "Among a thousand entries, the Mac app finds the right one in a hundredth of a second.",
      },
      {
        illustration: "entry",
        title: "The whole entry is encrypted",
        text: "Not only the password but also the name, the address, the login, the notes and the files. Even the owner of the server cannot read your passwords.",
      },
      {
        illustration: "key",
        title: "One master password",
        text: "It never leaves your device. If you forget it, nobody can recover your passwords, not even us.",
      },
      {
        illustration: "computer",
        title: "Works offline, without an account",
        text: "The Mac app keeps the encrypted vault on your computer. An account is needed only to sync.",
      },
      {
        illustration: "devices",
        title: "Syncs if you want it to",
        text: "Sign in, and the same passwords are on another Mac. They are already encrypted when they reach the server.",
      },
      {
        illustration: "file",
        title: "Files next to passwords",
        text: "Attach SSH keys, certificates and other files to an entry. They are encrypted on your device together with their names.",
      },
      {
        illustration: "hourglass",
        title: "Cleans up after itself",
        text: "A copied password leaves the clipboard in 30 seconds, and the vault locks when you step away.",
      },
    ],
    docs: "Docs",
    download: "Download for Mac",
    notFound: {
      title: "Page not found",
      text: "There is no such address in Skarb. Check it or start from the home page.",
      home: "Go to the home page",
    },
    cookies: {
      title: "Cookie notice",
      text: "We use cookies only for signing in and for the language. We set none for ads or analytics.",
      more: "Learn more",
      close: "Got it",
    },
  },
};
