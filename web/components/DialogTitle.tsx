import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { QUIET_BUTTON } from "@/lib/styles";

/** Properties of the title. */
interface DialogTitleProps {
  id?: string;
  /** Name of the button for screen readers. */
  backLabel: string;
  onBack: () => void;
  children: ReactNode;
}

/** Title of a window. On a phone it has a button that closes the window. */
export function DialogTitle({
  id,
  backLabel,
  onBack,
  children,
}: DialogTitleProps) {
  return (
    <div className="mb-6 flex items-center gap-1">
      <button
        type="button"
        aria-label={backLabel}
        onClick={onBack}
        className={`-ml-3 ui-button-icon md:hidden ${QUIET_BUTTON}`}
      >
        <Icon name="back" />
      </button>
      <h2 id={id} className="ui-dialog-title mb-0 wrap-anywhere">
        {children}
      </h2>
    </div>
  );
}
