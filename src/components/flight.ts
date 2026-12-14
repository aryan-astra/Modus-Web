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

// The tail records where the fold actually travelled over the last half
// second. A fixed history in milliseconds keeps it consistent at 60/120 Hz.
function ribbon(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const history: Array<Point & { time: number }> = [];
  let ink = false;
  function resize() {
    const dpr = Math.min(1.5, devicePixelRatio);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    history.length = 0;
  }
  function paint(time: number, point?: Point) {
    if (!ctx) return;
    if (ink) ctx.clearRect(0, 0, innerWidth, innerHeight);
    ink = false;
    if (point) history.push({ ...point, time });
    while (history.length && time - history[0].time > 540) history.shift();
    ctx.lineCap = "round";
    for (let i = 1; i < history.length; i++) {
      const a = history[i - 1],
        b = history[i];
      if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 0.25) continue;
      const t = clamp(1 - (time - b.time) / 540);
      ctx.lineWidth = 1 + 5.5 * t;
      ctx.strokeStyle = "rgba(80,142,255," + 0.76 * t * t + ")";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.lineWidth = 0.5 + t;
      ctx.strokeStyle = "rgba(205,235,255," + 0.85 * t + ")";
      ctx.beginPath();
      ctx.moveTo(a.x - 3, a.y + 4);
      ctx.lineTo(b.x - 3, b.y + 4);
      ctx.stroke();
      ink = true;
    }
  }
  return {
    paint,
    resize,
    clear() {
      history.length = 0;
      paint(0);
    },
  };
}

export function startFlight(surface: HTMLElement, cues: Map<HTMLElement, Cue>) {
  const rail = document.getElementById("features")!;
  const work = rail.querySelector<HTMLElement>("section")!;
  const paper = document.querySelector<HTMLElement>("#exports section")!;
  const end = document.getElementById("architecture")!;
  const wing = surface.querySelector<HTMLElement>(".wing")!;
  const note = wing.querySelector("span")!;
  const plane = wing.querySelector("svg")!;
  const ring = wing.querySelector("i")!;
  const pixels = Array.from(wing.querySelectorAll("b"));
  const tail = ribbon(surface.querySelector("canvas")!);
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

  function wake() {
    dirty = true;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    tail.resize();
    wake();
  }
  function hide() {
    surface.style.visibility = "hidden";
    if (shown) tail.clear();
    shown = false;
    phase = "";
    token = undefined;
  }
  function dissolve() {
    if (oldExit === exit) return;
    oldExit = exit;
    plane.style.opacity = String(1 - ease(exit * 3.1));
    pixels.forEach((pixel, i) => {
      const delay = (i % 7) * 0.038;
      const scatter = ease((exit - delay) / 0.74);
      const spread = 18 + ((i * 43) % 49);
      pixel.style.opacity = String(ease(exit * 6) * (1 - scatter));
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
    const w = innerWidth,
      h = innerHeight;
    if (dirty) {
      dirty = false;
      top = rail.getBoundingClientRect().top;
      const next = paper.getBoundingClientRect().top / h;
      const finish = end.getBoundingClientRect().top / h;
      if (top > h * 0.42 || finish < 0.52 || document.hidden) {
        hide();
        return;
      }
      transition = clamp((1 - next) / 0.72);
      exit = clamp((1 - finish) / 0.48);
      stage = next > 0.28 ? work : paper;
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
    let angle = 0,
      scale = 1;
    const old = pos;
    const moving = phase === "cross" || phase === "out";
    if (moving) {
      // The same paper airplane crosses the gap, following the scroll in
      // either direction. Never replace it with a second, section-local copy.
      const q = phase === "cross" ? transition : exit;
      const t = ease(age / 0.56);
      pos = {
        x: mix(start.x, w * (0.66 - 0.37 * Math.sin(q * Math.PI)), t),
        y: mix(
          start.y,
          h * (0.75 - 0.36 * q + 0.1 * Math.sin(2 * Math.PI * q)),
          t,
        ),
      };
      angle = 33 * Math.sin(q * Math.PI * 2) * t;
    } else if (token && age < 1.96) {
      const p = ease(age / 0.69);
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
        if (token.click)
          ring.animate(
            [
              { opacity: 1, transform: "scale(.12)" },
              { opacity: 0, transform: "scale(1.35)" },
            ],
            { duration: 570, easing: "ease-out" },
          );
      }
      if (token.click)
        scale -= 0.22 * Math.max(0, 1 - Math.abs(age - 0.69) * 8);
    } else {
      // Settle toward clear space below the demonstration in a banked arc.
      const t = ease((age - (token ? 1.96 : 0)) / 1.28);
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
      angle = side * arc * 32;
    }
    pos.x = Math.max(7, Math.min(w - 39, pos.x));
    pos.y = Math.max(78, Math.min(h - 44, pos.y));
    angle += Math.max(-28, Math.min(28, (pos.x - old.x) * 1.25));
    wing.style.transform = "translate3d(" + pos.x + "px," + pos.y + "px,0)";
    plane.style.transform = "rotate(" + angle + "deg) scale(" + scale + ")";
    dissolve();
    const alpha = token
      ? ease((age - 0.7) / 0.22) * (1 - ease((age - 1.7) / 0.25))
      : 0;
    note.style.opacity = String(alpha);
    if (alpha > 0) {
      const dx = Math.min(
        w - pos.x - labelWidth - 9,
        Math.max(10 - pos.x, -labelWidth * 0.32),
      );
      note.style.transform =
        "translate(" + dx + "px," + (pos.y + 80 > h ? -42 : 43) + "px)";
    }
    // Trail originates at the blue trailing fold, always under the aircraft.
    const rad = (angle * Math.PI) / 180;
    tail.paint(
      time,
      exit > 0.2
        ? undefined
        : {
            x: pos.x + 13 * Math.cos(rad) - 31 * Math.sin(rad),
            y: pos.y + 31 * Math.cos(rad) + 13 * Math.sin(rad),
          },
    );
    if (!frame && (age < (moving ? 1.13 : token ? 3.83 : 1.87) || dirty))
      frame = requestAnimationFrame(draw);
  }
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", wake);
  resize();
  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      hide();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", wake);
    },
  };
}
