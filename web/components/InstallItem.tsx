/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/BeforeInstallPromptEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/display-mode
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { useVault } from "@/components/VaultProvider";
import { ACTION_BUTTON, MENU_ITEM } from "@/lib/styles";

/** Event of Chromium that can open the window with the installation. */
interface InstallEvent extends Event {
  prompt: () => Promise<void>;
}

/** Way to install the application in this browser. */
type Way = InstallEvent | "ios" | "safari";

/** Finds the browsers of Apple that install the application only by hand. */
function findManualWay(): Way | null {
  const { platform, maxTouchPoints, vendor } = navigator;
  if (/iP(hone|ad)/.test(platform) || maxTouchPoints > 1) {
    return vendor.startsWith("Apple") ? "ios" : null;
  }
  return vendor.startsWith("Apple") ? "safari" : null;
}

/**
 * Menu item that installs the application.
 *
 * - opens the window of the browser, or a tip where the browser has no such window
 * - is hidden in the installed application and where the installation is not possible
 */
export function InstallItem() {
  const { texts } = useVault();
  const [way, setWay] = useState<Way | null>(null);
  const tip = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) {
      return;
    }
    const manual = findManualWay();
    const frame = requestAnimationFrame(() => setWay(manual));
    const offer = (event: Event) => {
      event.preventDefault();
      setWay(event as InstallEvent);
    };
    const hide = () => setWay(null);
    window.addEventListener("beforeinstallprompt", offer);
    window.addEventListener("appinstalled", hide);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("beforeinstallprompt", offer);
      window.removeEventListener("appinstalled", hide);
    };
  }, []);

  if (!way) {
    return null;
  }
  const install = () =>
    typeof way === "string" ? tip.current?.showModal() : void way.prompt();
  return (
    <>
      <button type="button" onClick={install} className={MENU_ITEM}>
        {texts.install}
      </button>
      <dialog
        ref={tip}
        aria-label={texts.install}
        className="m-auto w-[calc(100%-2rem)] max-w-dialog rounded-panel border border-line bg-surface p-6 text-sm text-foreground backdrop:bg-black/70"
      >
        <form method="dialog" className="flex flex-col items-start gap-4">
          <h2 className="text-lg">{texts.install}</h2>
          <p>{way === "ios" ? texts.installIos : texts.installSafari}</p>
          <button type="submit" className={ACTION_BUTTON}>
            {texts.close}
          </button>
        </form>
      </dialog>
    </>
  );
}
