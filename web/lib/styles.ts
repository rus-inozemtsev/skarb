/** Styles of a button with a border on the website. */
export const PAGE_BUTTON = "ui-button ui-button-secondary ui-page-size";

/** Styles of the main button of a page of the website. */
export const BRAND_BUTTON = "ui-button ui-button-brand ui-page-size";

/** Styles of a button without a background. */
export const TEXT_BUTTON =
  "border-b border-foreground/25 text-base outline-none hover:border-brand-text focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles that extend the area of a small link on a touch screen. */
export const TOUCH_AREA =
  "relative before:absolute before:-inset-x-3.5 before:-inset-y-3 not-pointer-coarse:before:hidden";

/** Styles of an entry in the list. The lines have the width of the search, and the background is wider. */
export const ROW =
  "relative isolate flex items-center gap-x-1 border-b border-line py-2.5 before:absolute before:-inset-x-3 before:inset-y-0 before:-z-10 max-sm:flex-wrap max-sm:gap-x-0";

/** Styles of a link in the header and in the messages of the vault. */
export const TEXT_LINK =
  "border-b border-foreground/25 outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of an item of the account menu. */
export const MENU_ITEM = "ui-menu-item";

/** Styles of a message at the bottom of the window. It stays above the bar and the message about cookies. */
export const NOTICE =
  "ui-notice fixed bottom-[calc(1rem+var(--bottom-bar)+var(--cookie-notice-space,0px))] left-1/2 z-40 -translate-x-1/2 max-sm:website:bottom-4 lg:bottom-4";

/** Styles of a window with a form. It covers the whole screen of a phone. */
export const DIALOG =
  "ui-dialog max-md:m-0 max-md:h-dvh max-md:max-h-none max-md:w-full max-md:max-w-none max-md:rounded-none max-md:border-0 max-md:pt-[max(1.5rem,var(--safe-top))] max-md:pb-[max(1.5rem,var(--safe-bottom))]";

/** Styles of the main button in the vault. */
export const ACTION_BUTTON = "ui-button ui-button-primary";

/** Styles of a button without a border in the vault. */
export const QUIET_BUTTON = "ui-button ui-button-quiet";

/** Styles of a button that deletes everything. */
export const DANGER_BUTTON = "ui-button ui-button-danger";

/** Styles of an input field in the vault, also of a multiline one. */
export const FIELD = "ui-field";

/** Styles of the name of a key. */
export const KEY = "ui-key";

/** Styles of an element on which the dragged files will be dropped. */
export const DROP_TARGET =
  "outline-2 -outline-offset-2 outline-dashed outline-foreground";
