/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/File_drag_and_drop
 * @see https://react.dev/reference/react/useEffectEvent
 */
import { useEffect, useEffectEvent, useState } from "react";
import { hasFiles } from "@/lib/files";

/** Attribute of the elements on which files can be dropped. Its value is the identifier of an entry. */
export const DROP_ATTRIBUTE = "data-drop-entry";

/** Returns the identifier of the entry under the pointer. */
function findTarget(event: DragEvent): string | null {
  const element = event.target instanceof Element ? event.target : null;
  const target = element?.closest(`[${DROP_ATTRIBUTE}]`);
  return target?.getAttribute(DROP_ATTRIBUTE) ?? null;
}

/**
 * Accepts files dropped on an entry.
 *
 * - prevents the browser from opening files dropped on any part of the page
 * - passes the identifier of the entry and the event to the handler
 * - returns the identifier of the entry under the dragged files
 */
export function useFileDrop(
  handler: (entryId: string, event: DragEvent) => void,
): string | null {
  const [targetId, setTargetId] = useState<string | null>(null);
  const onDrop = useEffectEvent(handler);
  useEffect(() => {
    const over = (event: DragEvent) => {
      if (hasFiles(event)) {
        event.preventDefault();
        setTargetId(findTarget(event));
      }
    };
    const leave = (event: DragEvent) => {
      if (!event.relatedTarget) {
        setTargetId(null);
      }
    };
    const drop = (event: DragEvent) => {
      if (hasFiles(event)) {
        event.preventDefault();
        setTargetId(null);
        const id = findTarget(event);
        if (id) {
          onDrop(id, event);
        }
      }
    };
    document.addEventListener("dragover", over);
    document.addEventListener("dragleave", leave);
    document.addEventListener("drop", drop);
    return () => {
      document.removeEventListener("dragover", over);
      document.removeEventListener("dragleave", leave);
      document.removeEventListener("drop", drop);
    };
  }, []);
  return targetId;
}
