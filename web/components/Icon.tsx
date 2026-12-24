/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import {
  ArrowLeft,
  Lock,
  Paperclip,
  Pencil,
  Plus,
  Search,
  Trash2,
  User,
} from "lucide-react";

/** Icons of the actions. */
const ICONS = {
  back: ArrowLeft,
  clip: Paperclip,
  edit: Pencil,
  lock: Lock,
  plus: Plus,
  search: Search,
  trash: Trash2,
  user: User,
};

/** Name of an icon. */
export type IconName = keyof typeof ICONS;

/** Decorative icon of an action. */
export function Icon({ name }: { name: IconName }) {
  const Drawing = ICONS[name];
  return <Drawing aria-hidden="true" className="size-4 shrink-0" />;
}
