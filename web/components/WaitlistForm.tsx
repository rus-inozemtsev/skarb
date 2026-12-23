/**
 * @see https://react.dev/reference/react/useActionState
 */
"use client";

import { useActionState } from "react";
import type { Locale } from "@/lib/locales";
import type { WaitlistMessages } from "@/lib/messages";
import { FIELD, PRIMARY_BUTTON } from "@/lib/styles";

/** Address of the waiting list of all plotno services. */
const WAITLIST_URL = "https://plotno.by/api/waitlist";

/** Addresses of the privacy policy. */
const PRIVACY_URLS: Record<Locale, string> = {
  be: "https://plotno.by/privacy",
  ru: "https://plotno.by/ru/privacy",
  en: "https://plotno.by/en/privacy",
};

/** State of the form after a submission. */
type Result = "idle" | "done" | "invalid" | "busy" | "failed";

/**
 * Adds an email to the waiting list.
 *
 * - sends the product, the email and the language
 * - converts the status of the answer to the state of the form
 */
async function join(email: string, locale: Locale): Promise<Result> {
  try {
    const { ok, status } = await fetch(WAITLIST_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ product: "skarb", email, locale }),
    });
    if (ok) {
      return "done";
    }
    return status === 422 ? "invalid" : status === 429 ? "busy" : "failed";
  } catch {
    return "failed";
  }
}

/** Form that adds an email to the waiting list. */
export function WaitlistForm({
  locale,
  texts,
}: {
  locale: Locale;
  texts: WaitlistMessages;
}) {
  const [result, submit, isPending] = useActionState<Result, FormData>(
    (_previous, data) => join(String(data.get("email")).trim(), locale),
    "idle",
  );
  if (result === "done") {
    return (
      <p role="status" className="text-xl">
        {texts.done}
      </p>
    );
  }
  return (
    <form action={submit} className="flex w-full max-w-md flex-col gap-2">
      <div className="flex gap-3">
        <input
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder={texts.email}
          aria-label={texts.email}
          className={FIELD}
        />
        <button
          type="submit"
          disabled={isPending}
          className={`shrink-0 ${PRIMARY_BUTTON}`}
        >
          {texts.join}
        </button>
      </div>
      <p
        role={result === "idle" ? undefined : "alert"}
        className={`text-base ${result === "idle" ? "text-muted" : "text-danger"}`}
      >
        {result === "idle" ? texts.hint : texts[result]}
      </p>
      <a
        href={PRIVACY_URLS[locale]}
        className="self-start border-b border-foreground/25 text-base text-muted hover:border-foreground"
      >
        {texts.privacy}
      </a>
    </form>
  );
}
