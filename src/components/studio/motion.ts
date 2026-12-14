import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { paintCurrent } from "./current";
import type { buildTile, Pose } from "./tile";

export function runStudio(root: HTMLElement, still: boolean) {
  const get = <T extends HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const field = get<HTMLCanvasElement>(".current"),
    canvas = get<HTMLCanvasElement>(".tile"),
    stage = get(".view");
  const model = get(".substitute"),
    surface = get(".turn"),
    title = get(".opening"),
    portal = get(".portal");
  const hint = get(".scrollcue"),
    toggle = get(".motion-toggle");
  const next = document.getElementById("features")!;
  const clamp = (a: number) => Math.max(0, Math.min(1, a));
  function smooth(a: number) {
    const v = clamp(a);
    return v * v * (3 - 2 * v);
  }
  let tile: ReturnType<typeof buildTile>,
    gone = false,
    visible = true,
    drag = false,
    lastX = 0;
  let wide = 0,
    high = 0,
    progress = 0,
    tilt = 0,
    turn = 0,
    px = 0,
    py = 0,
    frame = 0;
  const start = performance.now();
  let previous = start;
  function draw(time: number) {
    frame = 0;
    if (
      !visible ||
      gone ||
      !wide ||
      !high ||
      document.hidden ||
      progress >= 0.92
    )
      return;
    const delta = Math.max(0, Math.min(80, time - previous));
    if (
      !still &&
      progress === 0 &&
      !drag &&
      Math.abs(turn) < 0.01 &&
      delta < 30
    ) {
      wake();
      return;
    }
    previous = time;
    const mobile = wide < 760;
    const elapsed = still ? 0 : (time - start) / 1000;
    const born = still ? 1 : smooth(elapsed / 1.45);
    const p = progress,
      center = smooth(p / 0.57),
      open = smooth((p - 0.1) / 0.38) * (1 - smooth((p - 0.51) / 0.23)),
      dive = smooth((p - 0.635) / 0.285);
    turn += (tilt - turn) * (1 - Math.exp(-delta / 138));
    if (!drag) tilt *= Math.exp(-delta / 172);
    const sway = born * (1 - center);
    const pose: Pose = {
      x: wide * (0.5 + (mobile ? 0 : 0.226) * (1 - center)),
      y:
        high * (0.5 + (mobile ? 0.215 : -0.015) * (1 - center)) +
        sway * Math.sin(elapsed * 1.42) * 6,
      size:
        Math.min(
          mobile ? wide * 0.43 : wide * 0.217,
          high * (mobile ? 0.233 : 0.37),
        ) *
        (1 + center * 0.24),
      yaw:
        sway * (-0.42 + px * 0.2 + 0.045 * Math.sin(elapsed * 0.93)) +
        open * 1.09 +
        turn * (1 - center),
      pitch: sway * (0.27 + py * 0.15 + 0.04 * Math.sin(elapsed)) + 0.41 * open,
      roll: sway * (-0.205 + 0.024 * Math.cos(elapsed)) - 0.69 * open,
      open,
      dive,
    };
    if (tile) tile.draw(pose, wide, high);
    else {
      model.style.width = pose.size + "px";
      model.style.transform =
        "translate(" +
        pose.x +
        "px," +
        pose.y +
        "px) translate(-50%,-50%) perspective(780px) rotateX(" +
        pose.pitch +
        "rad) rotateY(" +
        pose.yaw +
        "rad) rotateZ(" +
        -pose.roll +
        "rad) scale(" +
        (1 + 8 * dive) +
        ")";
    }
    if (!still && p < 1) frame = requestAnimationFrame(draw);
  }
  function wake() {
    if (!frame && !gone) frame = requestAnimationFrame(draw);
  }
  function resize() {
    if (wide === stage.clientWidth && high === stage.clientHeight) return;
    wide = stage.clientWidth;
    high = stage.clientHeight;
    paintCurrent(field);
    wake();
  }
  function update(value: number) {
    progress = value;
    const exit = smooth(value / 0.32);
    title.style.transform =
      "translate3d(" + -exit * 20 + "%,0,0) scale(" + (1 - exit * 0.2) + ")";
    title.style.opacity = String(1 - exit);
    title.inert = exit > 0.85;
    hint.style.opacity = String(1 - smooth(value / 0.11));
    hint.inert = value > 0.1;
    field.style.transform =
      "translate3d(" +
      -value * 7 +
      "%," +
      value * 12 +
      "%,0) scale(" +
      (1 + value * 0.48) +
      ")";
    portal.style.opacity = String(smooth((value - 0.815) / 0.105));
    const entry = still ? 1 : smooth((value - 0.834) / 0.138);
    next.style.setProperty("--entry", String(entry));
    next.inert = entry < 0.08;
    toggle.inert = value > 0.4;
    toggle.style.opacity = String(1 - exit);
    wake();
  }
  function move(e: PointerEvent) {
    if (still) return;
    px = e.clientX / wide - 0.5;
    py = e.clientY / high - 0.5;
    if (drag) {
      tilt += (e.clientX - lastX) * 0.014;
      lastX = e.clientX;
    }
  }
  function grab(e: PointerEvent) {
    drag = true;
    lastX = e.clientX;
    surface.setPointerCapture(e.pointerId);
  }
  function release() {
    drag = false;
  }
  const observer = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  observer.observe(stage);
  visibility.observe(root);
  document.addEventListener("visibilitychange", wake);
  if (!still) {
    root.addEventListener("pointermove", move);
    surface.addEventListener("pointerdown", grab);
    surface.addEventListener("lostpointercapture", release);
  }
  resize();
  update(0);
  gsap.registerPlugin(ScrollTrigger);
  const ctx = gsap.context(() => {
    if (!still) {
      const state = { p: 0 };
      gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: () => update(state.p),
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.32,
        },
      });
    }
  }, root);
  const lose = () => {
    tile?.dispose();
    tile = undefined;
    canvas.style.opacity = "0";
    model.style.opacity = "1";
    wake();
  };
  canvas.addEventListener("webglcontextlost", lose);
  import("./tile")
    .then(({ buildTile }) => {
      if (gone) return;
      tile = buildTile(canvas);
      if (tile) {
        cancelAnimationFrame(frame);
        draw(performance.now());
        model.style.opacity = "0";
        canvas.style.opacity = "1";
      }
    })
    .catch(lose);
  return () => {
    gone = true;
    ctx.revert();
    cancelAnimationFrame(frame);
    observer.disconnect();
    visibility.disconnect();
    tile?.dispose();
    document.removeEventListener("visibilitychange", wake);
    root.removeEventListener("pointermove", move);
    surface.removeEventListener("pointerdown", grab);
    surface.removeEventListener("lostpointercapture", release);
    canvas.removeEventListener("webglcontextlost", lose);
    model.style.opacity = "1";
    canvas.style.opacity = "0";
  };
}
