const STORAGE_KEY = "portfolio-chunk-reload";
const SETTLE_MS = 10_000;

const claimRetry = () => {
   try {
      if (globalThis.sessionStorage.getItem(STORAGE_KEY)) return false;
      globalThis.sessionStorage.setItem(STORAGE_KEY, "1");
      return true;
   } catch {
      return false;
   }
};

globalThis.addEventListener("vite:preloadError", (event) => {
   if (!globalThis.navigator.onLine || !claimRetry()) return;
   event.preventDefault();
   globalThis.location.reload();
});

globalThis.addEventListener("load", () => {
   globalThis.setTimeout(() => {
      try {
         globalThis.sessionStorage.removeItem(STORAGE_KEY);
      } catch {}
   }, SETTLE_MS);
});
