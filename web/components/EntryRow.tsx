import type { VaultMessages } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";
import type { Item } from "@/lib/types";

/** Schemes of the addresses that can be opened. */
const PROTOCOLS = ["http:", "https:"];

/** Properties of an entry in the list. */
interface EntryRowProps {
  item: Item;
  texts: VaultMessages;
  onCopyLogin: () => void;
  onCopyPassword: () => void;
  onEdit: () => void;
  onRemove: () => void;
}

/** Returns the address of a website, or null if the text is not a web address. */
function parseWebsite(text: string): string | null {
  const url = URL.parse(text);
  return url && PROTOCOLS.includes(url.protocol) ? url.href : null;
}

/** Entry of the vault with its actions. */
export function EntryRow({
  item,
  texts,
  onCopyLogin,
  onCopyPassword,
  onEdit,
  onRemove,
}: EntryRowProps) {
  const website = parseWebsite(item.url);
  return (
    <li className="flex flex-wrap items-baseline gap-x-5 gap-y-1 border-b border-line py-3">
      <div className="mr-auto min-w-0 max-w-full">
        <p className="truncate font-heading font-semibold">
          {website ? (
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              title={texts.open}
              className="hover:underline"
            >
              {item.name}
            </a>
          ) : (
            item.name
          )}
        </p>
        <p className="truncate text-base text-muted">{item.login}</p>
      </div>
      {item.password && (
        <button type="button" onClick={onCopyPassword} className={TEXT_BUTTON}>
          {texts.copyPassword}
        </button>
      )}
      {item.login && (
        <button type="button" onClick={onCopyLogin} className={TEXT_BUTTON}>
          {texts.copyLogin}
        </button>
      )}
      <button
        type="button"
        onClick={onEdit}
        className={`text-muted ${TEXT_BUTTON}`}
      >
        {texts.edit}
      </button>
      <button
        type="button"
        onClick={onRemove}
        className={`text-muted ${TEXT_BUTTON}`}
      >
        {texts.remove}
      </button>
    </li>
  );
}
