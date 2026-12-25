import { drawKitten } from "./kitten";
import { playground, ease } from "./play";

const width = 480, height = 330;
const ground = height * .68;
function paint(c: CanvasRenderingContext2D, scene: ReturnType<typeof playground>, entry: number) {
  const { cat, pose, ball } = scene;
  const peek = ease(.16, .73, entry);
  const rise = ease(.99, 1.54, entry);
  const opening = ease(0, .35, entry) * (1 - ease(1.42, 1.96, entry));
  c.clearRect(0, 0, width, height);
  function shadow(x: number, y: number, size: number, opacity: number) {
    c.save();
    c.translate(x, y);
    c.scale(size, size * .16);
    const gradient = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, "rgba(2, 6, 22, " + opacity + ")");
    gradient.addColorStop(1, "rgba(2, 6, 22, 0)");
    c.fillStyle = gradient;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  shadow(cat.x, cat.y + 1, 81 + 13 * pose.sleep, .7);
  shadow(ball.x, ball.y, 36, .65 - ball.lift * .009);
  if (opening > 0) {
    c.beginPath();
    c.ellipse(cat.x, ground, opening * 78, opening * 13, 0, 0, Math.PI * 2);
    c.fillStyle = "#01020b";
    c.fill();
    c.strokeStyle = "#d7e7ffaf";
    c.lineWidth = 1;
    c.stroke();
  }
  c.save();
  if (rise < 1) {
    c.beginPath();
    c.rect(0, 0, width, ground + opening * 9);
    c.clip();
  }
  const offset = 166 * (1 - peek) + (1 - rise) * 87 * peek;
  c.translate(cat.x, cat.y + offset - 15 * Math.sin(rise * Math.PI));
  drawKitten(c, pose);
  c.restore();
}

export function mountStage(section: HTMLElement, visible: () => boolean) {
  const canvas = section.querySelector("canvas")!;
  const yarn = section.querySelector<HTMLButtonElement>(".yarn")!;
  const sound = section.querySelector<HTMLButtonElement>(".cat-sound")!;
  const toss = section.querySelector<HTMLButtonElement>(".cat-toss")!;
  const c = canvas.getContext("2d");
  if (!c) return;
  const scene = playground(width, height);
  const { pose, cat, ball, radius } = scene;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const options = { signal: events.signal };
  let frame = 0, last = 0, entry = reduced.matches ? 2 : 0;
  let voice: HTMLAudioElement | undefined;
  let nextSound = 0;
  let held: { id: number; x: number; y: number; t: number; dx: number; dy: number; moved: boolean } | undefined;

  function draw() {
    paint(c!, scene, entry);
    yarn.style.left = ball.x / width * 100 + "%";
    yarn.style.top = (ball.y - ball.lift - radius) / height * 100 + "%";
    yarn.style.setProperty("--roll", ball.roll + "rad");
    yarn.style.setProperty("--flip", ball.x < 100 ? "-1" : "1");
  }
  function animate(now: number) {
    frame = 0;
    if (!visible() || document.hidden || reduced.matches) return;
    const busy = entry < 2 || held || pose.travel > .01 || pose.paw || ball.lift;
    if (now - last >= (busy ? 14 : 40)) {
      const dt = last ? Math.min(.07, (now - last) / 1000) : 0;
      last = now;
      entry += dt;
      if (entry >= 1.58) scene.tick(dt);
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = last = 0;
    if (!visible() || document.hidden) {
      voice?.pause();
      if (held) {
        if (yarn.hasPointerCapture(held.id)) yarn.releasePointerCapture(held.id);
        held = undefined;
        scene.stopBall();
      }
      return;
    }
    if (reduced.matches) {
      entry = 2;
      scene.stopBall();
      pose.travel = pose.sleep = pose.paw = pose.blink = 0;
    } else {
      frame = requestAnimationFrame(animate);
    }
    draw();
  }
  function resize() {
    const scale = Math.min(3, Math.max(1, canvas.clientWidth * devicePixelRatio / width));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    c!.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  function say(clip: "trill" | "purr") {
    if (sound.getAttribute("aria-pressed") !== "true" || performance.now() < nextSound) return;
    nextSound = performance.now() + 420;
    voice?.pause();
    voice = new Audio("/sounds/cat-" + clip + ".mp3");
    void voice.play().catch(() => {});
  }
  sound.addEventListener("click", () => {
    const enabled = sound.getAttribute("aria-pressed") !== "true";
    sound.setAttribute("aria-pressed", String(enabled));
    voice?.pause();
    if (enabled) {
      nextSound = 0;
      say("trill");
    }
  }, options);

  function point(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * width / rect.width,
      y: (e.clientY - rect.top) * height / rect.height,
    };
  }
  function tossBall() {
    if (reduced.matches) {
      scene.drag(ball.x < width / 2 ? width * .72 : width * .31, height * .73);
      scene.stopBall();
      pose.gazeX = ball.x < width / 2 ? -.6 : .6;
      draw();
    } else scene.release();
    say("trill");
  }
  toss.addEventListener("click", tossBall, options);
  // The native button also accepts Space, Enter and assistive clicks.
  yarn.addEventListener("click", e => { if (!e.detail) tossBall(); }, options);
  yarn.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0 || held) return;
    yarn.setPointerCapture(e.pointerId);
    held = { id: e.pointerId, ...point(e), t: e.timeStamp, dx: 0, dy: 0, moved: false };
  }, options);
  yarn.addEventListener("pointermove", e => {
    if (held?.id !== e.pointerId) return;
    const { x, y } = point(e);
    if (!held.moved && Math.hypot(x - held.x, y - held.y) < 4) return;
    const dt = Math.max(8, e.timeStamp - held.t) / 1000;
    held = { id: e.pointerId, x, y, t: e.timeStamp, dx: (x - held.x) / dt, dy: (y - held.y) / dt, moved: true };
    scene.drag(x, y + radius);
    draw();
  }, options);
  yarn.addEventListener("pointerup", e => {
    if (held?.id !== e.pointerId) return;
    if (!held.moved) tossBall();
    else if (reduced.matches) scene.stopBall();
    else if (e.timeStamp - held.t > 90) scene.release(0);
    else scene.release(held.dx, held.dy);
    held = undefined;
  }, options);
  yarn.addEventListener("lostpointercapture", e => {
    if (held?.id !== e.pointerId) return;
    scene.stopBall();
    held = undefined;
  }, options);
  section.addEventListener("pointermove", e => {
    if (visible() && !held && !reduced.matches && e.isPrimary) scene.look(point(e));
  }, { ...options, passive: true });
  section.addEventListener("pointerleave", e => {
    if (!held && e.pointerType === "mouse") scene.look();
  }, options);
  canvas.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0) return;
    const p = point(e);
    const petting = Math.hypot(p.x - cat.x, p.y - cat.y + 70) < 80;
    if (!reduced.matches) {
      if (!petting) scene.look(p);
      scene.bat();
    }
    if (petting) say("purr");
  }, options);
  reduced.addEventListener("change", sync, options);
  document.addEventListener("visibilitychange", sync, options);
  sync();
  return {
    sync,
    dispose() {
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      voice?.pause();
    },
  };
}
