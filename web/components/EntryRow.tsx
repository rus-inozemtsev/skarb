import { IconButton } from "@/components/IconButton";
import type { VaultMessages } from "@/lib/messages";
import { DROP_TARGET, QUIET_BUTTON } from "@/lib/styles";
import type { Item } from "@/lib/types";

/** Schemes of the addresses that can be opened. */
const PROTOCOLS = ["http:", "https:"];

/** Properties of an entry in the list. */
interface EntryRowProps {
  item: Item;
  texts: VaultMessages;
  isSelected: boolean;
  /** Whether files are dragged over the entry. */
  isTarget: boolean;
  /** Number of the files of the entry. */
  fileCount: number;
  onCopyLogin: () => void;
  onCopyPassword: () => void;
  onOpenFiles: () => void;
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
  isSelected,
  isTarget,
  fileCount,
  onCopyLogin,
  onCopyPassword,
  onOpenFiles,
  onEdit,
  onRemove,
}: EntryRowProps) {
  const website = parseWebsite(item.url);
  return (
    <li
      ref={(row) => {
        if (isSelected) {
          row?.scrollIntoView({ block: "nearest" });
        }
      }}
      className={`-mx-3 flex items-center gap-x-1 border-b border-line px-3 py-2.5 max-sm:flex-wrap max-sm:gap-x-0 ${isSelected ? "pointer-fine:bg-hover" : ""} ${isTarget ? DROP_TARGET : ""}`}
      data-drop-entry={item.id}
    >
      <div className="mr-auto min-w-0 max-sm:w-full">
        <p className="truncate font-semibold">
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
        <p className="truncate text-muted">{item.login}</p>
      </div>
      {item.password && (
        <button
          type="button"
          onClick={onCopyPassword}
          className={`max-sm:-ml-2.5 ${QUIET_BUTTON}`}
        >
          {texts.copyPassword}
        </button>
      )}
      <span className="flex">
        {item.login && (
          <IconButton
            icon="user"
            label={texts.copyLogin}
            keys="⇧↩"
            onClick={onCopyLogin}
          />
        )}
        <IconButton
          icon="clip"
          label={texts.files}
          keys="⌘O"
          onClick={onOpenFiles}
          count={fileCount}
        />
        <IconButton icon="edit" label={texts.edit} keys="⌘E" onClick={onEdit} />
        <IconButton
          icon="trash"
          label={texts.remove}
          keys="⌘⌫"
          onClick={onRemove}
        />
      </span>
    </li>
  );
}
