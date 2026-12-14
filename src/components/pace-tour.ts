// Smooth direct scrolling through the animated chapters. The native document
// remains scrollable for anchor links, search, assistive tech and scrollbars.
export function paceTour() {
  const work = document.getElementById("features")!;
  const end = document.getElementById("architecture")!;
  const abort = new AbortController();
  const { signal } = abort;
  let frame = 0,
    y = scrollY,
    goal = y,
    last = 0;
  let finger: Touch | undefined;
  let velocity = 0;

  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
    velocity = 0;
    finger = undefined;
  }
  function draw(now: number) {
    frame = 0;
    // A direct jump or focus change always takes priority.
    if (Math.abs(scrollY - y) > 2 || document.hidden) return cancel();
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
    last = now;
    const remaining = goal - y;
    const viewport = innerHeight;
    const intro = work.getBoundingClientRect().top > viewport * 0.36;
    const reading = !intro && end.getBoundingClientRect().top > 0;
    // Shorter rails keep roughly 2.3 seconds per action at full speed.
    const speed = reading ? 0.3 : intro ? 0.62 : 0.95;
    const maxSpeed = speed * viewport;
    const target = Math.max(-maxSpeed, Math.min(maxSpeed, remaining * 8));
    velocity += (target - velocity) * (1 - Math.exp(-dt * 16));
    const moving =
      Math.abs(remaining) > Math.max(0.65, Math.abs(velocity * dt));
    y = moving ? y + velocity * dt : goal;
    window.scrollTo({ top: y, behavior: "instant" });
    if (moving) frame = requestAnimationFrame(draw);
    else velocity = 0;
  }
  function enqueue(event: Event, delta: number) {
    if (!delta || event.defaultPrevented || !event.cancelable) return;
    if (frame && Math.abs(scrollY - y) > 2) cancel();
    const max = document.documentElement.scrollHeight - innerHeight;
    if ((scrollY <= 0 && delta < 0) || (scrollY >= max && delta > 0))
      return cancel();
    if (!frame) {
      y = goal = scrollY;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
    event.preventDefault();
    // A reversed gesture cancels pending inertia immediately. Cap the queue
    // so a trackpad fling can never leave the page coasting for many scenes.
    if ((goal - y) * delta < 0) {
      velocity = 0;
      goal = y;
    }
    const inDemo = work.getBoundingClientRect().top <= innerHeight * 0.36;
    const queue = innerHeight * (inDemo ? 0.74 : 0.94);
    goal = Math.max(
      0,
      Math.min(max, y + Math.max(-queue, Math.min(queue, goal - y + delta))),
    );
  }

  function nativeTarget(target: EventTarget | null) {
    if (!(target instanceof Element)) return true;
    if (
      target.closest(
        'input, textarea, select, [contenteditable], dialog, .mast[data-open="true"] nav',
      )
    )
      return true;
    for (
      let el: Element | null = target;
      el && el !== document.body;
      el = el.parentElement
    ) {
      if (
        el.scrollHeight > el.clientHeight + 1 &&
        /auto|scroll/.test(getComputedStyle(el).overflowY)
      )
        return true;
    }
    return false;
  }

  window.addEventListener(
    "wheel",
    (event) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        nativeTarget(event.target)
      )
        return cancel();
      const unit =
        event.deltaMode === 1 ? 20 : event.deltaMode === 2 ? innerHeight : 1;
      enqueue(event, event.deltaY * unit * 1.12);
    },
    { passive: false, signal },
  );

  window.addEventListener(
    "touchstart",
    (event) => {
      cancel();
      if (event.touches.length === 1 && !nativeTarget(event.target))
        finger = event.touches[0];
    },
    { passive: true, signal },
  );
  window.addEventListener(
    "touchmove",
    (event) => {
      if (!finger || event.touches.length !== 1 || !event.cancelable)
        return cancel();
      const next = event.touches[0];
      const delta = finger.clientY - next.clientY;
      if (!frame && Math.abs(next.clientX - finger.clientX) > Math.abs(delta))
        return cancel();
      finger = next;
      enqueue(event, delta * 1.5);
    },
    { passive: false, signal },
  );
  window.addEventListener(
    "keydown",
    (event) => {
      if (
        !event.altKey &&
        !event.metaKey &&
        !event.ctrlKey &&
        !nativeTarget(event.target) &&
        (event.key === "PageDown" || event.key === "PageUp")
      ) {
        enqueue(event, innerHeight * 0.9 * (event.key === "PageUp" ? -1 : 1));
      } else cancel();
    },
    { signal },
  );
  for (const name of ["pointerdown", "hashchange", "resize", "pagehide"])
    window.addEventListener(name, cancel, { signal });
  document.addEventListener("visibilitychange", cancel, { signal });
  return () => {
    abort.abort();
    cancel();
  };
}
