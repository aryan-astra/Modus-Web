export type Cue = {
  target: string;
  label: string;
  click: boolean;
  land: () => void;
};
type Point = { x: number; y: number };
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Keep the caption in place after contact, even for a stationary mouse.
const approach = 1.05;
const hold = 2.25;
const retreat = 1.65;
// The Ink arrow points up and left, from its stem to the click point.
const inkHeading = Math.atan2(-38, -21);

export function startFlight(surface: HTMLElement, cues: Map<HTMLElement, Cue>) {
  const rail = document.getElementById("features")!;
  const work = rail.querySelector<HTMLElement>("section")!;
  const paper = document.querySelector<HTMLElement>("#exports section")!;
  const paperActions = paper.querySelector<HTMLElement>(".paper-actions")!;
  const end = document.getElementById("architecture")!;
  const wing = surface.querySelector<HTMLElement>(".wing")!;
  const note = wing.querySelector("span")!;
  const pointer = wing.querySelector<HTMLElement>(".pointer-body")!;
  const plane = pointer.querySelector("svg")!;
  const ring = wing.querySelector("i")!;
  const pixels = Array.from(wing.querySelectorAll("b"));
  let frame = 0,
    dirty = true,
    shown = false,
    token: Cue | undefined,
    begun = 0;
  let pos: Point = { x: 0, y: 0 },
    start = pos,
    aim = pos;
  let landed = false,
    stage: HTMLElement | undefined;
  let top = 0,
    transition = 0,
    exit = 0,
    oldExit = -1,
    labelWidth = 0;
  let item: HTMLElement | null = null;
  let phase = "";
  let captionTop: number | undefined;
  let rotation = 0, heading = 0, lastTime = 0;

  function wake() {
    dirty = true;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function hide() {
    surface.style.visibility = "hidden";
    shown = false;
    phase = "";
    token = undefined;
  }
  function dissolve() {
    if (oldExit === exit) return;
    oldExit = exit;
    plane.style.opacity = String(1 - ease(exit * 1.95));
    pixels.forEach((pixel, i) => {
      const delay = (i % 7) * 0.038;
      const scatter = ease((exit - delay) / 0.74);
      const spread = 18 + ((i * 43) % 49);
      pixel.style.opacity = String(ease(exit * 3) * (1 - scatter));
      pixel.style.transform =
        "translate(" +
        Math.sin(i * 4.37) * spread * scatter +
        "px," +
        scatter * spread +
        "px) scale(" +
        (1 - scatter) +
        ")";
    });
  }
  function target() {
    if (!item?.isConnected) return aim;
    const b = item.getBoundingClientRect();
    if (!b.width || !b.height) return aim;
    return { x: b.left + b.width * 0.56, y: b.top + b.height * 0.52 };
  }
  function draw(time: number) {
    frame = 0;
    const w = document.documentElement.clientWidth,
      h = innerHeight;
    if (dirty) {
      dirty = false;
      top = rail.getBoundingClientRect().top;
      const next = paper.getBoundingClientRect().top / h;
      const finish = end.getBoundingClientRect().top / h;
      if (top > h * 0.42 || finish < 0.21 || document.hidden) {
        hide();
        return;
      }
      transition = clamp((1 - next) / 0.72);
      exit = clamp((1 - finish) / 0.79);
      stage = next > 0.28 ? work : paper;
      // On narrow screens the controls are stacked directly below the pointer.
      // Use the space between the actions and the page instead of hiding a row.
      captionTop = stage === paper && w < 760
        ? paperActions.getBoundingClientRect().bottom + 5
        : undefined;
      const mode =
        exit > 0
          ? "out"
          : transition > 0 && transition < 1
            ? "cross"
            : stage === work
              ? "work"
              : "paper";
      const cue =
        mode === "work" || mode === "paper" ? cues.get(stage) : undefined;
      if (!shown) {
        shown = true;
        rotation = heading = 0;
        lastTime = time;
        pos = { x: w * 0.47, y: h * 0.89 };
        surface.style.visibility = "visible";
      }
      if (mode !== phase || token !== cue) {
        token = cue;
        phase = mode;
        begun = time;
        landed = false;
        start = { ...pos };
        item = cue ? stage.querySelector<HTMLElement>(cue.target) : null;
        note.textContent = cue?.label ?? "";
        labelWidth = note.offsetWidth;
        if (cue) {
          aim = target();
          if (!item) {
            cue.land();
            landed = true;
          }
        }
      }
      if (item?.isConnected && !landed) aim = target();
    }
    if (!shown) return;
    const age = (time - begun) / 1000;
    let scale = 1;
    const old = pos;
    const moving = phase === "cross" || phase === "out";
    if (moving) {
      // The same pointer crosses the gap, following the scroll in
      // either direction. Never replace it with a second, section-local copy.
      const q = phase === "cross" ? transition : exit;
      const t = ease(age / 0.95);
      pos = {
        x: mix(start.x, w * (0.66 - 0.37 * Math.sin(q * Math.PI)), t),
        y: mix(
          start.y,
          h * (0.75 - 0.36 * q + 0.1 * Math.sin(2 * Math.PI * q)),
          t,
        ),
      };
    } else if (token && (!landed || age < approach + hold)) {
      const p = ease(age / approach);
      const sweep = Math.sin(p * Math.PI);
      pos = {
        x: mix(start.x, aim.x, p) + sweep * (aim.y - start.y) * 0.12,
        y:
          mix(start.y, aim.y, p) -
          sweep * Math.min(74, Math.abs(start.x - aim.x) * 0.18),
      };
      if (!landed && p === 1) {
        pos = aim = target();
        landed = true;
        token.land();
        if (captionTop !== undefined) dirty = true;
        if (token.click)
          ring.animate(
            [
              { opacity: 1, transform: "scale(.12)" },
              { opacity: 0, transform: "scale(1.35)" },
            ],
            { duration: 800, easing: "ease-out" },
          );
      }
      if (token.click)
        scale -= 0.22 * Math.max(0, 1 - Math.abs(age - approach) * 8);
    } else {
      // Settle toward clear space below the demonstration in a banked arc.
      const t = ease((age - (token ? approach + hold : 0)) / retreat);
      const base = token ? aim : start;
      const arc = Math.sin(t * Math.PI);
      const side = phase === "work" ? 1 : -1;
      pos = {
        x:
          mix(base.x, w * (phase === "work" ? 0.48 : 0.52), t) -
          side * arc * Math.min(140, w * 0.22),
        y:
          mix(base.y, h - 0.085 * h, t) -
          arc * 52 +
          Math.sin(t * Math.PI * 2) * 20,
      };
    }
    pos.x = Math.max(26, Math.min(w - 26, pos.x));
    pos.y = Math.max(96, Math.min(h - 26, pos.y));
    const dx = pos.x - old.x, dy = pos.y - old.y;
    if (Math.hypot(dx, dy) > 0.05)
      heading = Math.atan2(dy, dx) - inkHeading;
    // Turn through the shortest arc, including across the ±π seam.
    const delta = heading - rotation;
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
    const turning = Math.abs(turn) > 0.002;
    rotation += turn * (turning ? 1 - Math.exp(-(time - lastTime) / 70) : 1);
    lastTime = time;
    wing.style.transform = "translate3d(" + pos.x + "px," + pos.y + "px,0)";
    pointer.style.transform = `rotate(${rotation}rad) scale(${scale})`;
    dissolve();
    const alpha = token
      ? ease((age - approach) / 0.3) *
        (1 - ease((age - approach - hold + 0.4) / 0.4))
      : 0;
    note.style.opacity = String(alpha);
    if (alpha > 0) {
      const dx = Math.min(
        w - pos.x - labelWidth - 9,
        Math.max(10 - pos.x, -labelWidth * 0.32),
      );
      const dy = captionTop !== undefined
        ? Math.min(captionTop, h - 38) - pos.y
        : pos.y + 68 > h ? -58 : 30;
      note.style.transform = "translate(" + dx + "px," + dy + "px)";
    }
    const duration = moving ? 1 : (token ? approach + hold : 0) + retreat;
    if (!frame && (age < duration || dirty || turning))
      frame = requestAnimationFrame(draw);
  }
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);
  document.addEventListener("visibilitychange", wake);
  wake();
  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      hide();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      document.removeEventListener("visibilitychange", wake);
    },
  };
}
