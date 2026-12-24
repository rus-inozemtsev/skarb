/** Styles of the main button. */
export const PRIMARY_BUTTON =
  "inline-flex items-center rounded-control bg-foreground px-4 py-2 text-base font-semibold text-background outline-none hover:bg-foreground/80 focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50";

/** Styles of the main button of the landing page and of the "not found" page. */
export const BRAND_BUTTON =
  "inline-flex items-center rounded-control bg-brand px-4 py-2 text-base font-semibold text-brand-on outline-none hover:bg-brand-hover focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of a button without a background. */
export const TEXT_BUTTON =
  "border-b border-foreground/25 text-base outline-none hover:border-brand-text focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of an entry in the list. The lines have the width of the search, and the background is wider. */
export const ROW =
  "relative isolate flex items-center gap-x-1 border-b border-line py-2.5 before:absolute before:-inset-x-3 before:inset-y-0 before:-z-10 max-sm:flex-wrap max-sm:gap-x-0";

/** Styles of a link in the header and in the messages of the vault. */
export const TEXT_LINK =
  "border-b border-foreground/25 outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of an item of the account menu. */
export const MENU_ITEM =
  "flex w-full items-center rounded-control px-3 py-1.5 text-left outline-none hover:bg-hover focus-visible:bg-hover pointer-coarse:min-h-touch";

/** Styles of a button in the bar at the bottom of the screen. */
export const BAR_BUTTON =
  "inline-flex h-touch items-center gap-2 rounded-control px-3 outline-none focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of a message at the bottom of the window. It stays above the bar and the message about cookies. */
export const NOTICE =
  "fixed bottom-[calc(1rem+var(--bottom-bar)+var(--cookie-notice-space,0px))] left-1/2 z-40 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-panel border border-line bg-surface py-1.5 pr-1.5 pl-4 text-sm shadow-lg max-sm:website:bottom-4 lg:bottom-4";

/** Styles of a window with a form. It covers the whole screen of a phone. */
export const DIALOG =
  "m-auto w-[calc(100%-2rem)] max-w-dialog overscroll-contain rounded-panel border border-line bg-surface p-6 text-sm text-foreground backdrop:bg-black/70 max-md:m-0 max-md:h-dvh max-md:max-h-none max-md:w-full max-md:max-w-none max-md:rounded-none max-md:border-0 max-md:pt-[max(1.5rem,var(--safe-top))] max-md:pb-[max(1.5rem,var(--safe-bottom))]";

/** Styles of the main button in the vault. */
export const ACTION_BUTTON =
  "inline-flex h-control shrink-0 items-center gap-1.5 rounded-control bg-foreground px-3.5 font-semibold text-background outline-none hover:bg-foreground/80 focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50 pointer-coarse:h-touch";

/** Styles of a secondary button in the vault. */
export const QUIET_BUTTON =
  "inline-flex h-control shrink-0 items-center gap-2 rounded-control px-2.5 text-muted outline-none hover:bg-hover hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset pointer-coarse:h-touch";

/** Styles of a button that deletes everything. */
export const DANGER_BUTTON =
  "inline-flex h-control shrink-0 items-center rounded-control bg-danger px-3.5 font-semibold text-background outline-none hover:bg-danger/80 focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50 pointer-coarse:h-touch";

/** Styles of an input field in the vault. */
export const FIELD =
  "h-control w-full rounded-control border border-field bg-surface px-3 outline-none focus-visible:border-foreground pointer-coarse:h-touch pointer-coarse:text-base";

/** Styles of a multiline input field in the vault. */
export const TEXT_AREA =
  "w-full rounded-control border border-field bg-surface px-3 py-2 outline-none focus-visible:border-foreground pointer-coarse:text-base";

/** Styles of the name of a key. */
export const KEY =
  "rounded-md border border-line bg-surface px-1.5 py-0.5 font-sans text-xs font-medium whitespace-nowrap";

/** Styles of an element on which the dragged files will be dropped. */
export const DROP_TARGET =
  "outline-2 -outline-offset-2 outline-dashed outline-foreground";
