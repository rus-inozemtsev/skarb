import type { IllustrationName } from "@/lib/illustrations";
import type { Locale } from "@/lib/locales";

/** Texts of the vault. */
export interface VaultMessages {
  about: string;
  hint: string;
  hintLabel: string;
  hintReveals: string;
  hintWarning: string;
  showHint: string;
  account: string;
  add: string;
  addEntry: string;
  address: string;
  all: string;
  cancel: string;
  changed: string;
  changePassword: string;
  clearing: string;
  copied: string;
  copyLogin: string;
  copyPassword: string;
  create: string;
  createLead: string;
  createTitle: string;
  currentPassword: string;
  deleteVault: string;
  deleteVaultConfirm: string;
  edit: string;
  empty: string;
  failed: string;
  forgot: string;
  forgotText: string;
  generate: string;
  length: string;
  hide: string;
  lock: string;
  login: string;
  masterPassword: string;
  mismatch: string;
  name: string;
  newPassword: string;
  notFound: string;
  notes: string;
  open: string;
  password: string;
  remove: string;
  repeatPassword: string;
  save: string;
  search: string;
  select: string;
  show: string;
  signOut: string;
  tooMany: string;
  understand: string;
  unlock: string;
  unlockTitle: string;
  unreadable: string;
  vaultExists: string;
  webWarning: string;
  working: string;
  attach: string;
  close: string;
  done: string;
  deleted: string;
  keys: string;
  closeOrClear: string;
  undo: string;
  download: string;
  files: string;
  filesLead: string;
  fileTooLarge: string;
  folder: string;
  storageFull: string;
  install: string;
  installIos: string;
  installSafari: string;
  newVersion: string;
  noCopy: string;
  offline: string;
  offlineTitle: string;
  retry: string;
  savedHere: string;
  signInAgain: string;
  syncing: string;
  syncNow: string;
  synced: string;
  unsent: string;
  update: string;
  wrongPassword: string;
}

/** Texts of the website in one language. */
export interface Messages {
  title: string;
  description: string;
  headline: string;
  lead: string;
  languages: string;
  ornament: string;
  features: { illustration: IllustrationName; title: string; text: string }[];
  start: string;
  openVault: string;
  signIn: string;
  docs: string;
  download: string;
  downloadExtension: string;
  extensionGuide: string;
  notFound: { title: string; text: string; home: string };
  cookies: { title: string; text: string; more: string; close: string };
  vault: VaultMessages;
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
        text: "Увайдзіце ў акаўнт, і тыя ж паролі будуць на іншым Mac і ў браўзеры. На сервер яны трапляюць ужо зашыфраванымі.",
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
    openVault: "Адкрыць",
    start: "Пачаць",
    signIn: "Увайсці",
    docs: "Дакументацыя",
    download: "Спампаваць для Mac",
    downloadExtension: "Спампаваць пашырэнне для Chrome",
    extensionGuide: "Як яго ўсталяваць",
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
    vault: {
      install: "Усталяваць",
      installIos:
        "Націсніце кнопку са стрэлкай уверх (Share, «Поделиться»), потым «Add to Home Screen» («На экран „Домой“»). Праграма на экране трымае даныя асобна ад Safari, таму ўвайсці трэба будзе яшчэ раз.",
      installSafari:
        "У радку меню выберыце File («Файл»), потым Add to Dock («Добавить в Dock»).",
      newVersion: "Ёсць новая версія",
      noCopy:
        "У гэтым браўзеры яшчэ няма копіі вашага сховішча. Падключыцеся да інтэрнэту і паспрабуйце зноў.",
      offline: "Няма сувязі. Для гэтага патрэбны інтэрнэт.",
      offlineTitle: "Няма сувязі",
      retry: "Паспрабаваць яшчэ раз",
      savedHere:
        "Няма сувязі. Змены застаюцца ў гэтым браўзеры зашыфраванымі і будуць адпраўлены пазней.",
      signInAgain: "Увайдзіце, каб сінхранізаваць",
      syncing: "Сінхранізуем…",
      syncNow: "Сінхранізаваць зараз",
      synced: "Сінхранізавана:",
      unsent:
        "Некаторыя змены не трапілі ў ваш акаўнт. Калі выйсці зараз, яны знікнуць.",
      update: "Абнавіць",
      hint: "Падказка, неабавязкова",
      hintLabel: "Падказка",
      hintWarning:
        "Падказка не абаронена майстар-паролем: уладальнік сервера можа яе прачытаць. Напішыце намёк, зразумелы толькі вам, і ні ў якім разе не сам пароль.",
      hintReveals: "У падказцы ёсць частка пароля. Прыдумайце іншую.",
      showHint: "Паказаць падказку",
      about: "Пра Skarb",
      attach: "Прымацаваць файлы",
      close: "Закрыць",
      done: "Гатова",
      deleted: "Выдалена",
      keys: "Клавішы",
      closeOrClear: "Закрыць або ачысціць пошук",
      undo: "Вярнуць",
      download: "Спампаваць",
      files: "Файлы",
      filesLead:
        "Тут можна захоўваць ключы SSH, сертыфікаты і іншыя файлы да 10 МБ. Назва і змест шыфруюцца на вашай прыладзе. Файлы можна перацягнуць сюды.",
      fileTooLarge: "Файл большы за 10 МБ.",
      folder: "Папку прымацаваць нельга. Спачатку запакуйце яе ў архіў.",
      storageFull:
        "Месца скончылася: усе файлы разам могуць займаць да 200 МБ.",
      account: "Акаўнт",
      add: "Стварыць",
      addEntry: "Новы запіс",
      address: "Адрас сайта",
      all: "Паролі",
      cancel: "Скасаваць",
      changed:
        "Запіс або майстар-пароль змянілі ў іншым акне. Абнавіце старонку.",
      changePassword: "Змяніць майстар-пароль",
      clearing:
        "Скапіявана. Праз 30 секунд пароль знікне з буфера, калі гэтая старонка адкрыта.",
      copied: "Скапіявана.",
      copyLogin: "Скапіяваць лагін",
      copyPassword: "Скапіяваць пароль",
      create: "Стварыць сховішча",
      createLead:
        "Гэта асобны пароль, не той, з якім вы ўваходзіце ў акаўнт. Ім шыфруюцца ўсе запісы, і ён не адпраўляецца на сервер.",
      createTitle: "Прыдумайце майстар-пароль",
      currentPassword: "Цяперашні майстар-пароль",
      deleteVault: "Выдаліць усё і пачаць нанова",
      deleteVaultConfirm:
        "Выдаліць усе паролі назаўсёды? Вярнуць іх будзе нельга.",
      edit: "Змяніць",
      empty: "Тут будуць вашы паролі.",
      failed: "Не атрымалася. Паспрабуйце яшчэ раз.",
      forgot: "Забылі майстар-пароль?",
      forgotText:
        "Аднавіць яго немагчыма: сервер яго не ведае. Можна толькі выдаліць усе запісы і стварыць новае сховішча.",
      generate: "Згенераваць",
      length: "Даўжыня пароля",
      hide: "Схаваць",
      lock: "Заблакаваць",
      login: "Лагін",
      masterPassword: "Майстар-пароль",
      mismatch: "Паролі не супадаюць.",
      name: "Назва",
      newPassword: "Новы майстар-пароль, ад 12 сімвалаў",
      notFound: "Нічога не знайшлося.",
      notes: "Нататкі",
      open: "Адкрыць сайт",
      password: "Пароль",
      remove: "Выдаліць",
      repeatPassword: "Яшчэ раз",
      save: "Захаваць",
      search: "Пошук",
      select: "Выбраць",
      show: "Паказаць",
      signOut: "Выйсці",
      tooMany: "Дасягнута найбольшая колькасць запісаў.",
      understand:
        "Я разумею: калі забуду майстар-пароль, паролі не адновіць ніхто.",
      unlock: "Адкрыць",
      unlockTitle: "Сховішча заблакавана",
      unreadable:
        "Некаторыя запісы пашкоджаны, і іх не атрымалася расшыфраваць:",
      vaultExists: "Сховішча ўжо створана ў іншым акне. Абнавіце старонку.",
      webWarning:
        "Код гэтай старонкі прыходзіць з сервера. Калі вы не хочаце давяраць серверу нават у гэтым, адкрывайце паролі ў праграме для Mac.",
      working: "Пачакайце…",
      wrongPassword: "Няправільны майстар-пароль.",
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
        text: "Войдите в аккаунт, и те же пароли будут на другом Mac и в браузере. На сервер они попадают уже зашифрованными.",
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
    openVault: "Открыть",
    start: "Начать",
    signIn: "Войти",
    docs: "Документация",
    download: "Скачать для Mac",
    downloadExtension: "Скачать расширение для Chrome",
    extensionGuide: "Как его установить",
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
    vault: {
      install: "Установить",
      installIos:
        "Нажмите «Поделиться», затем «На экран „Домой“». Приложение на экране хранит данные отдельно от Safari, поэтому войти нужно будет ещё раз.",
      installSafari: "В строке меню выберите «Файл», затем «Добавить в Dock».",
      newVersion: "Есть новая версия",
      noCopy:
        "В этом браузере ещё нет копии вашего хранилища. Подключитесь к интернету и попробуйте снова.",
      offline: "Нет связи. Для этого нужен интернет.",
      offlineTitle: "Нет связи",
      retry: "Попробовать ещё раз",
      savedHere:
        "Нет связи. Изменения остаются в этом браузере зашифрованными и отправятся позже.",
      signInAgain: "Войдите, чтобы синхронизировать",
      syncing: "Синхронизируем…",
      syncNow: "Синхронизировать сейчас",
      synced: "Синхронизировано:",
      unsent:
        "Некоторые изменения не попали в ваш аккаунт. Если выйти сейчас, они пропадут.",
      update: "Обновить",
      hint: "Подсказка, необязательно",
      hintLabel: "Подсказка",
      hintWarning:
        "Подсказка не защищена мастер-паролем: владелец сервера может её прочитать. Напишите намёк, понятный только вам, и ни в коем случае не сам пароль.",
      hintReveals: "В подсказке есть часть пароля. Придумайте другую.",
      showHint: "Показать подсказку",
      about: "О Skarb",
      attach: "Приложить файлы",
      close: "Закрыть",
      done: "Готово",
      deleted: "Удалено",
      keys: "Клавиши",
      closeOrClear: "Закрыть или очистить поиск",
      undo: "Вернуть",
      download: "Скачать",
      files: "Файлы",
      filesLead:
        "Здесь можно хранить ключи SSH, сертификаты и другие файлы до 10 МБ. Имя и содержимое шифруются на вашем устройстве. Файлы можно перетащить сюда.",
      fileTooLarge: "Файл больше 10 МБ.",
      folder: "Папку приложить нельзя. Сначала упакуйте её в архив.",
      storageFull:
        "Место закончилось: все файлы вместе могут занимать до 200 МБ.",
      account: "Аккаунт",
      add: "Создать",
      addEntry: "Новая запись",
      address: "Адрес сайта",
      all: "Пароли",
      cancel: "Отмена",
      changed:
        "Запись или мастер-пароль изменили в другом окне. Обновите страницу.",
      changePassword: "Сменить мастер-пароль",
      clearing:
        "Скопировано. Через 30 секунд пароль исчезнет из буфера, если эта страница открыта.",
      copied: "Скопировано.",
      copyLogin: "Скопировать логин",
      copyPassword: "Скопировать пароль",
      create: "Создать хранилище",
      createLead:
        "Это отдельный пароль, не тот, с которым вы входите в аккаунт. Им шифруются все записи, и он не отправляется на сервер.",
      createTitle: "Придумайте мастер-пароль",
      currentPassword: "Текущий мастер-пароль",
      deleteVault: "Удалить всё и начать заново",
      deleteVaultConfirm:
        "Удалить все пароли навсегда? Вернуть их будет нельзя.",
      edit: "Изменить",
      empty: "Здесь будут ваши пароли.",
      failed: "Не получилось. Попробуйте ещё раз.",
      forgot: "Забыли мастер-пароль?",
      forgotText:
        "Восстановить его невозможно: сервер его не знает. Можно только удалить все записи и создать новое хранилище.",
      generate: "Сгенерировать",
      length: "Длина пароля",
      hide: "Скрыть",
      lock: "Заблокировать",
      login: "Логин",
      masterPassword: "Мастер-пароль",
      mismatch: "Пароли не совпадают.",
      name: "Название",
      newPassword: "Новый мастер-пароль, от 12 символов",
      notFound: "Ничего не нашлось.",
      notes: "Заметки",
      open: "Открыть сайт",
      password: "Пароль",
      remove: "Удалить",
      repeatPassword: "Ещё раз",
      save: "Сохранить",
      search: "Поиск",
      select: "Выбрать",
      show: "Показать",
      signOut: "Выйти",
      tooMany: "Достигнуто наибольшее число записей.",
      understand:
        "Я понимаю: если забуду мастер-пароль, пароли не восстановит никто.",
      unlock: "Открыть",
      unlockTitle: "Хранилище заблокировано",
      unreadable: "Некоторые записи повреждены, и их не удалось расшифровать:",
      vaultExists: "Хранилище уже создано в другом окне. Обновите страницу.",
      webWarning:
        "Код этой страницы приходит с сервера. Если вы не хотите доверять серверу даже в этом, открывайте пароли в приложении для Mac.",
      working: "Подождите…",
      wrongPassword: "Неверный мастер-пароль.",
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
        text: "Sign in, and the same passwords are on another Mac and in the browser. They are already encrypted when they reach the server.",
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
    openVault: "Open",
    start: "Get started",
    signIn: "Sign in",
    docs: "Docs",
    download: "Download for Mac",
    downloadExtension: "Download the extension for Chrome",
    extensionGuide: "How to install it",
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
    vault: {
      install: "Install",
      installIos:
        "Tap Share, then “Add to Home Screen”. The app on the Home Screen keeps its data apart from Safari, so you will sign in once more.",
      installSafari: "In the menu bar choose “File”, then “Add to Dock”.",
      newVersion: "A new version is available",
      noCopy:
        "This browser has no copy of your vault yet. Connect to the internet and try again.",
      offline: "No connection. This needs the internet.",
      offlineTitle: "No connection",
      retry: "Try again",
      savedHere:
        "No connection. Changes stay encrypted in this browser and will be sent later.",
      signInAgain: "Sign in to sync",
      syncing: "Syncing…",
      syncNow: "Sync now",
      synced: "Synced:",
      unsent:
        "Some changes have not reached your account. If you sign out now, they will be lost.",
      update: "Update",
      hint: "Hint, optional",
      hintLabel: "Hint",
      hintWarning:
        "The hint is not protected by the master password: the owner of the server can read it. Write something that only you will understand, and never the password itself.",
      hintReveals:
        "The hint contains a part of the password. Choose another one.",
      showHint: "Show hint",
      about: "About Skarb",
      attach: "Attach files",
      close: "Close",
      done: "Done",
      deleted: "Deleted",
      keys: "Keys",
      closeOrClear: "Close or clear the search",
      undo: "Undo",
      download: "Download",
      files: "Files",
      filesLead:
        "Keep SSH keys, certificates and other files up to 10 MB here. The name and the contents are encrypted on your device. You can drop files here.",
      fileTooLarge: "The file is larger than 10 MB.",
      folder: "A folder cannot be attached. Compress it first.",
      storageFull:
        "There is no space left: all files together can take up to 200 MB.",
      account: "Account",
      add: "Create",
      addEntry: "New entry",
      address: "Website address",
      all: "Passwords",
      cancel: "Cancel",
      changed:
        "The entry or the master password was changed in another window. Reload the page.",
      changePassword: "Change master password",
      clearing:
        "Copied. The password will leave the clipboard in 30 seconds if this page is open.",
      copied: "Copied.",
      copyLogin: "Copy login",
      copyPassword: "Copy password",
      create: "Create vault",
      createLead:
        "This is a separate password, not the one you sign in with. It encrypts all entries and is never sent to the server.",
      createTitle: "Choose a master password",
      currentPassword: "Current master password",
      deleteVault: "Delete everything and start again",
      deleteVaultConfirm: "Delete all passwords forever? You cannot undo this.",
      edit: "Edit",
      empty: "Your passwords will be here.",
      failed: "Something went wrong. Please try again.",
      forgot: "Forgot the master password?",
      forgotText:
        "It cannot be recovered: the server does not know it. You can only delete all entries and create a new vault.",
      generate: "Generate",
      length: "Password length",
      hide: "Hide",
      lock: "Lock",
      login: "Login",
      masterPassword: "Master password",
      mismatch: "The passwords do not match.",
      name: "Name",
      newPassword: "New master password, 12 characters or more",
      notFound: "Nothing found.",
      notes: "Notes",
      open: "Open website",
      password: "Password",
      remove: "Delete",
      repeatPassword: "Once more",
      save: "Save",
      search: "Search",
      select: "Select",
      show: "Show",
      signOut: "Sign out",
      tooMany: "The vault has reached the largest number of entries.",
      understand:
        "I understand: if I forget the master password, nobody can recover my passwords.",
      unlock: "Unlock",
      unlockTitle: "The vault is locked",
      unreadable: "Some entries are damaged and could not be decrypted:",
      vaultExists:
        "The vault was already created in another window. Reload the page.",
      webWarning:
        "The code of this page comes from the server. If you do not want to trust the server even with that, open your passwords in the Mac app.",
      working: "Please wait…",
      wrongPassword: "Wrong master password.",
    },
  },
};
