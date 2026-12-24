/** Styles of the main button. */
export const PRIMARY_BUTTON =
  "inline-flex items-center rounded-control bg-foreground px-4 py-2 text-base font-semibold text-background outline-none hover:bg-foreground/80 focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50";

/** Styles of the main button of the landing page and of the "not found" page. */
export const BRAND_BUTTON =
  "inline-flex items-center rounded-control bg-brand px-4 py-2 text-base font-semibold text-brand-on outline-none hover:bg-brand-hover focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of a button without a background. */
export const TEXT_BUTTON =
  "border-b border-foreground/25 text-base outline-none hover:border-brand-text focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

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
