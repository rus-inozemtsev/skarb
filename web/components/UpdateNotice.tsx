"use client";

import { useEffect, useState } from "react";
import { useVault } from "@/components/VaultProvider";
import {
  activate,
  saveOfflineLanguage,
  watchServiceWorker,
} from "@/lib/service-worker";
import { NOTICE, QUIET_BUTTON } from "@/lib/styles";

/**
 * Runs the service worker and shows a button when its new version is ready.
 *
 * - stays hidden while the message about a deletion is visible
 */
export function UpdateNotice() {
  const { locale, texts } = useVault();
  const [worker, setWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => watchServiceWorker(setWorker), []);
  useEffect(() => {
    saveOfflineLanguage(locale).catch(() => {});
  }, [locale]);

  return (
    worker && (
      <div
        role="status"
        className={`[:root:has([data-undo])_&]:hidden ${NOTICE}`}
      >
        {texts.newVersion}
        <button
          type="button"
          onClick={() => activate(worker)}
          className={`font-semibold text-foreground ${QUIET_BUTTON}`}
        >
          {texts.update}
        </button>
      </div>
    )
  );
}
