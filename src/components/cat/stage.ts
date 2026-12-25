import { createMotion, rest, type Cue } from "./motion";
import { createPainter, type Pet } from "./paint";

export function mountStage(section: HTMLElement) {
  const find = <T extends HTMLElement>(selector: string) => section.querySelector<T>(selector)!;
  const canvas = find<HTMLCanvasElement>(".companion");
  const yarn = find<HTMLButtonElement>(".yarn");
  const dock = find(".companion-dock");
  const tools = find(".companion-tools");
  const voice = find<HTMLButtonElement>(".pet-sound");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const controller = new AbortController();
  const events = { signal: controller.signal };
  const passive = { ...events, passive: true };
  const paint = createPainter(canvas);
  let pet: Pet = "cat";
  let visible = false, sound = false, frame = 0, last = 0, arrived = false;
  let audio: HTMLAudioElement | undefined;
  let nextCue = 0;
  let held: { id: number; x: number; y: number; time: number; moved: boolean } | undefined;

  function play(cue: Cue) {
    const now = performance.now();
    if (!sound || document.hidden || (cue !== "voice" && now < nextCue)) return;
    nextCue = now + (cue === "tap" ? 110 : 360);
    const file = cue === "voice" ? (pet === "duck" ? "duck" : "cat-trill")
      : cue === "purr" ? (pet === "duck" ? "duck" : "cat-purr")
      : cue === "tap" ? "soft-tap" : "roll";
    audio?.pause();
    audio = new Audio("/sounds/" + file + ".mp3");
    void audio.play().catch(() => {});
  }

  function home() {
    const area = section.getBoundingClientRect();
    const mark = dock.getBoundingClientRect();
    return { x: mark.left - area.left, y: mark.top - area.top + mark.height / 2 };
  }

  let origin = home();
  const scene = createMotion(section.clientWidth, section.clientHeight,
    { x: origin.x + 67, y: origin.y + 16 }, play);
  const { feet, pose, ball } = scene;
  let docked = true, ballMoved = false;
  let returnAt = Infinity;
  const controls = "button, input, label, a, h2, h3, p, strong, .workspace-activity";

  function returnHome() {
    if (scene.home(origin.x + 67, origin.y + 16)) returnAt = Infinity;
  }

  function park() {
    scene.cancel();
    docked = true;
    ball.x = origin.x + 18;
    ball.y = origin.y;
    ballMoved = false;
    returnHome();
  }
  park();

  function coversContent() {
    const area = section.getBoundingClientRect();
    const x = area.left + ball.x, y = area.top + ball.y;
    for (const el of section.querySelectorAll(controls + ", .desk")) {
      if (el === yarn) continue;
      const rect = el.getBoundingClientRect();
      if (rect.left < x + 19 && rect.right > x - 19 &&
          rect.top < y + 19 && rect.bottom > y - 19) return true;
    }
    return false;
  }

  // The sprite and shadow are one small, click-through surface. Its
  // resolution and drawing cost are independent of the page dimensions.
  function draw() {
    if (pose.time >= returnAt) returnHome();
    paint(pet, pose, pet === "cat" ? .94 : .87);
    canvas.style.transform = `translate3d(${feet.x - 44}px,${feet.y - 61}px,0)`;
    if (ballMoved && !ball.held && !ball.vx && !ball.vy) {
      ballMoved = false;
      // Check the full hit area once at rest, including offscreen controls.
      if (coversContent()) park();
    }
    yarn.style.transform = `translate3d(${ball.x - 19}px,${ball.y - 19}px,0)`;
    yarn.style.setProperty("--roll", ball.roll + "rad");
  }

  function animate(now: number) {
    const dt = now - last;
    if (!last || dt >= (pose.travel > .035 || pose.paw || pose.curl || ball.vx || ball.vy || pose.dizzy ? 14 : 38)) {
      scene.tick(last ? dt / 1000 : 0);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }

  function resetGrab() {
    if (held && yarn.hasPointerCapture(held.id)) yarn.releasePointerCapture(held.id);
    held = undefined;
    scene.cancel();
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    if (!visible || document.hidden) {
      audio?.pause();
      resetGrab();
      return;
    }
    if (reduced.matches) {
      resetGrab();
      park();
      Object.assign(feet, { x: origin.x + 67, y: origin.y + 16 });
      Object.assign(pose, rest());
    } else {
      if (!arrived) {
        // Peek around the edge, then bound to the yarn.
        feet.x = section.clientWidth + 12;
        pose.facing = Math.PI;
        pose.sit = 0;
        arrived = true;
      }
      frame = requestAnimationFrame(animate);
    }
    draw();
    // Reveal only after both transforms have been placed.
    section.dataset.ready = "";
  }

  const viewport = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  });
  viewport.observe(section);
  const sizes = new ResizeObserver(() => {
    origin = home();
    scene.bounds(section.clientWidth, section.clientHeight);
    if (docked) park();
    else if (!held) ballMoved = true;
    if (reduced.matches || !arrived) sync();
    else draw();
  });
  sizes.observe(section);
  sizes.observe(tools);
  document.addEventListener("visibilitychange", sync, events);
  reduced.addEventListener("change", sync, events);

  for (const button of tools.querySelectorAll<HTMLButtonElement>("[data-pet]")) {
    const species = button.dataset.pet as Pet;
    const icon = createPainter(button.querySelector("canvas")!);
    icon(species, { ...rest(), time: .5, facing: 1.95, gazeX: -.2 }, 1);
    button.addEventListener("click", () => {
      pet = species;
      tools.querySelector('[aria-pressed="true"][data-pet]')?.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      if (!reduced.matches) scene.press(1);
      scene.up();
      play("voice");
      draw();
    }, events);
  }
  voice.addEventListener("click", () => {
    sound = !sound;
    voice.setAttribute("aria-pressed", String(sound));
    audio?.pause();
    if (sound) play("voice");
  }, events);

  function point(e: PointerEvent) {
    const area = section.getBoundingClientRect();
    return { x: e.clientX - area.left, y: e.clientY - area.top };
  }
  function follow(e: PointerEvent) {
    if (held || !e.isPrimary || reduced.matches || e.target === yarn) return;
    const { x, y } = point(e);
    scene.move(x, y, e.timeStamp / 1000);
    returnAt = (e.target as Element).closest(controls) ? pose.time + .85 : Infinity;
  }
  section.addEventListener("pointermove", follow, passive);
  section.addEventListener("pointerleave", e => {
    if (!held && e.pointerType === "mouse") returnAt = pose.time + .35;
  }, passive);
  section.addEventListener("pointerdown", e => {
    if (held || !e.isPrimary || reduced.matches || tools.contains(e.target as Node)) return;
    follow(e);
    scene.press(e.button);
  }, passive);
  window.addEventListener("pointerup", () => scene.up(), passive);
  window.addEventListener("pointercancel", () => scene.up(), passive);
  section.addEventListener("wheel", e => {
    if (visible && !reduced.matches && !e.ctrlKey) scene.scroll(e.deltaY);
  }, passive);

  function launch(toss: boolean) {
    if (reduced.matches) {
      play("roll");
      return;
    }
    docked = false;
    ballMoved = true;
    returnAt = Infinity;
    scene.release(toss);
  }
  yarn.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0 || held) return;
    yarn.setPointerCapture(e.pointerId);
    held = { id: e.pointerId, ...point(e), time: e.timeStamp, moved: false };
    if (!reduced.matches) scene.grab(ball.x, ball.y);
  }, events);
  yarn.addEventListener("pointermove", e => {
    if (e.pointerId !== held?.id || reduced.matches) return;
    const { x, y } = point(e);
    if (!held.moved && Math.hypot(x - held.x, y - held.y) < 4) return;
    docked = false;
    held.moved = true;
    scene.pull(x, y, (e.timeStamp - held.time) / 1000);
    held.time = e.timeStamp;
    draw();
  }, events);
  yarn.addEventListener("pointerup", e => {
    if (e.pointerId !== held?.id) return;
    if (e.timeStamp - held.time > 90) ball.vx = ball.vy = 0;
    launch(!held.moved);
    held = undefined;
  }, events);
  yarn.addEventListener("lostpointercapture", e => {
    if (held?.id === e.pointerId) resetGrab();
  }, events);
  yarn.addEventListener("click", e => { if (e.detail === 0) launch(true); }, events);
  section.addEventListener("keydown", e => {
    if (e.key === "Escape" && !docked) {
      resetGrab();
      park();
      draw();
    }
  }, events);

  return () => {
    controller.abort();
    sizes.disconnect();
    viewport.disconnect();
    cancelAnimationFrame(frame);
    audio?.pause();
  };
}
