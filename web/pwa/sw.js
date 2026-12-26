/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration/unregister
 * @see https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage/delete
 */

/** Names of the caches that the vault of the website created. */
const CACHE_PATTERN = /^(shell-|settings$)/;

/**
 * Deletes the caches of the vault and the registration of this service worker.
 *
 * - finds the caches by their names
 * - deletes them
 * - deletes the registration
 */
async function remove() {
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => CACHE_PATTERN.test(name))
      .map((name) => caches.delete(name)),
  );
  await self.registration.unregister();
}

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => event.waitUntil(remove()));
