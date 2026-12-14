import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { buildTile } from "./tile";

export function runStudio(root: HTMLElement, still: boolean) {
  const stage = root.querySelector<HTMLElement>(".view")!;
  const canvas = root.querySelector<HTMLCanvasElement>(".tile")!;
  const paper = root.querySelector<HTMLElement>(".directory")!;
  const fallback = root.querySelector<HTMLElement>(".substitute")!;
  const portal = root.querySelector<HTMLElement>(".portal")!;
  const home = root.closest<HTMLElement>(".showcase")!;
  const next = document.getElementById("features")!;
  gsap.registerPlugin(ScrollTrigger);
  const state = { p: 0, tilt: 0 };
  let width = 0,
    height = 0,
    closed = false;
  let tile: ReturnType<typeof buildTile>;
  function render() {
    if (!width || !height || closed) return;
    const progress = state.p;
    const step = (from: number, to: number) => {
      const t = gsap.utils.clamp(0, 1, (progress - from) / (to - from));
      return t * t * (3 - 2 * t);
    };
    const entry = still ? 1 : step(0.834, 0.996);
    home.toggleAttribute(
      "data-tour",
      still ? root.getBoundingClientRect().bottom < 75 : entry > 0.37,
    );
    if (entry !== lastEntry) {
      next.style.setProperty("--entry", String(entry));
      next.inert = entry < 0.05;
      lastEntry = entry;
    }
    if (still) return;
    const front = 1.32 * Math.max(width, height / 2.25);
    const size = Math.min(width * 0.68, height * 0.58);
    const dive = step(0.843, 0.989);
    const centerWidth =
      front * Math.pow((0.1075 * size) / front, step(0, 0.279));
    const scale = centerWidth / front;
    const alpha = 1 - step(0.123, 0.209);
    paper.style.transform = "scale(" + scale + ")";
    paper.style.opacity = String(alpha);
    paper.style.background = tile ? "transparent" : "white";
    paper.inert = scale < 0.52;
    portal.style.opacity = String(step(0.847, 0.986));
    fallback.style.opacity = tile
      ? "0"
      : String(step(0.3, 0.52) * (1 - step(0.825, 0.902)));
    fallback.style.transform = "scale(" + (1 + 6 * dive) + ")";
    // Only redraw when the scroll or pointer pose changes.
    if (progress < 0.987)
      tile?.draw(
        {
          progress,
          centerWidth,
          dive,
          tilt: state.tilt * step(0.28, 0.49) * (1 - step(0.63, 0.705)),
        },
        width,
        height,
      );
  }
  let lastEntry = -1;
  const resize = () => {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!still) root.style.setProperty("--index-h", paper.offsetHeight + "px");
    render();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(paper);
  observer.observe(stage);
  resize();
  const tween = still
    ? ScrollTrigger.create({
        trigger: root,
        start: "bottom 75px",
        onToggle: render,
        onRefresh: render,
      })
    : gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: render,
        scrollTrigger: {
          trigger: root,
          start: "top top",
          endTrigger: next,
          end: "top 70px",
          scrub: 0.82,
          invalidateOnRefresh: true,
        },
      });
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || state.p < 0.28 || state.p > 0.686) return;
    gsap.to(state, {
      tilt: (e.clientX / width - 0.5) * 0.27,
      duration: 0.75,
      ease: "power2.out",
      overwrite: "auto",
      onUpdate: render,
    });
  };
  const lose = () => {
    tile?.dispose();
    tile = undefined;
    canvas.style.opacity = "0";
    render();
  };
  let idle: number | undefined;
  const loadTile = () => {
    if (idle !== undefined) window.cancelIdleCallback(idle);
    window.removeEventListener("scroll", loadTile);
    if (closed) return;
    import("./tile")
      .then(({ buildTile }) => {
        if (closed) return;
        tile = buildTile(canvas);
        canvas.style.opacity = tile ? "1" : "0";
        render();
      })
      .catch(lose);
  };
  if (!still) {
    stage.addEventListener("pointermove", move);
    canvas.addEventListener("webglcontextlost", lose);
    // Prioritize the HTML directory. Begin loading early if visitors scroll
    // before the first idle slot, without delaying touch or wheel handling.
    if (window.requestIdleCallback && !scrollY) {
      idle = window.requestIdleCallback(loadTile, { timeout: 450 });
      window.addEventListener("scroll", loadTile, { passive: true, once: true });
    } else loadTile();
  }
  return () => {
    closed = true;
    if (idle !== undefined) window.cancelIdleCallback(idle);
    window.removeEventListener("scroll", loadTile);
    observer.disconnect();
    if ("scrollTrigger" in tween) tween.scrollTrigger?.kill();
    tween.kill();
    gsap.killTweensOf(state);
    stage.removeEventListener("pointermove", move);
    canvas.removeEventListener("webglcontextlost", lose);
    tile?.dispose();
    next.inert = paper.inert = false;
    next.style.removeProperty("--entry");
    home.removeAttribute("data-tour");
    root.style.removeProperty("--index-h");
    for (const el of [fallback, canvas, portal, paper])
      el.removeAttribute("style");
  };
}
