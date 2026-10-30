// The page's intro moment: when the loading screen starts to leave (or at once, when it isn't shown —
// a repeat visit this session, a client-side navigation). The hero's swivel and the E·S·P rings start
// on it so they play as the page appears, not behind the loader.

const event = "cordo:intro";

export function startIntro() {
  document.documentElement.dataset.intro = "started";
  window.dispatchEvent(new Event(event));
}

/** Calls `run` at the intro moment; returns a cleanup. */
export function onIntro(run: () => void): () => void {
  const root = document.documentElement;
  const loaderShowing = root.classList.contains("js") && !root.classList.contains("loader-seen");
  if (root.dataset.intro === "started" || !loaderShowing) {
    run();
    return () => {};
  }
  window.addEventListener(event, run, { once: true });
  return () => window.removeEventListener(event, run);
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

/** Subscribes to the Reduce Motion setting (for useSyncExternalStore). */
export function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
