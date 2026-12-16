// Keep the HTML directory independent of GSAP. A restored scroll position
// or a direct section link needs the timeline immediately.
type Studio = typeof import("./motion");
export function onTour(setup: (module: Studio) => () => void) {
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  let dispose: (() => void) | undefined;
  let closed = false;
  function start() {
    controller.abort();
    import("./motion").then((studio) => {
      if (closed) return;
      document.documentElement.removeAttribute("data-static-tour");
      dispose = setup(studio);
    }, () => {
      // A failed split chunk must not leave a blank ten-screen runway.
      if (!closed) document.documentElement.setAttribute("data-static-tour", "");
    });
  }
  if (window.scrollY || location.hash) start();
  else {
    window.addEventListener("scroll", start, options);
    window.addEventListener("wheel", start, options);
    window.addEventListener("touchmove", start, options);
    window.addEventListener("hashchange", start, options);
  }
  return () => {
    closed = true;
    controller.abort();
    dispose?.();
  };
}
