import type { VaultMessages } from "@/lib/messages";
import { modifierNames } from "@/lib/shortcuts";

/** List of the key combinations of the vault. It is hidden on devices without a mouse or a trackpad. */
export function ShortcutHints({ texts }: { texts: VaultMessages }) {
  const { alt, control } = modifierNames();
  const hints = [
    ["↑ ↓", texts.select],
    ["Enter", texts.copyPassword],
    ["Shift+Enter", texts.copyLogin],
    [`${control}Enter`, texts.edit],
    [`${alt}N`, texts.add],
    [`${alt}F`, texts.files],
    [`${alt}D`, texts.remove],
    [`${alt}L`, texts.lock],
    ["/", texts.search],
  ];
  return (
    <dl className="hidden flex-wrap gap-x-5 gap-y-1 text-sm text-muted pointer-fine:flex">
      {hints.map(([keys, text]) => (
        <div key={keys} className="flex gap-1.5">
          <dt className="font-heading font-semibold">{keys}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}
