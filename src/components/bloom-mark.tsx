// Match the center-first assembly of the extension's Ink Bloom update tile.
export const cells = Array.from({ length: 64 }, (_, index) => {
  const x = index % 8,
    y = Math.floor(index / 8);
  const edge = Math.min(x, 7 - x),
    row = Math.min(y, 7 - y);
  return {
    x,
    y,
    order: Math.abs(y - 3.5) + Math.abs(x - 3.5) * 0.68,
    lit: edge < (row < 2 ? 3 : 2),
  };
}).filter((c) => c.lit);

export function BloomMark() {
  return (
    <svg
      viewBox="0 0 48 48"
      height="32"
      width="32"
      aria-hidden="true"
      className="bloom-mark"
    >
      <rect
        x=".6"
        y=".6"
        width="46.8"
        height="46.8"
        rx="9"
        fill="#11141c"
        stroke="#707888"
      />
      <g className="bloom-matrix">
        {cells.map(({ x, y, order }) => (
          <rect
            key={x + 8 * y}
            x={8 + x * 4}
            y={8 + y * 4}
            width="3.6"
            height="3.6"
            rx=".65"
            style={{
              animationDelay: 0.22 + order * 0.094 + (x % 3) * 0.038 + "s",
            }}
          />
        ))}
      </g>
      <path
        className="bloom-face"
        fill="#f6f8ff"
        d="M8 8h12v8h-4v16h4v8H8zM40 8H28v8h4v16h-4v8h12z"
      />
      <rect
        className="bloom-core"
        x="21.5"
        y="18"
        width="5"
        height="12"
        rx=".8"
        fill="#91bdff"
      />
    </svg>
  );
}

// Cache a small set of self-contained icons. Even when hidden timers are
// suspended each individual frame remains a recognizable blue Modus mark.
function iconAt(phase: number) {
  const pixels = cells
    .map(({ x, y, order }) => {
      const distance = (8 + Math.round(order) - phase) % 8;
      const shade = [
        "#eff8ff",
        "#b9dcff",
        "#8bbeff",
        "#5b9afe",
        "#337efb",
        "#387fed",
        "#528de7",
        "#8abaff",
      ][distance];
      return (
        '<rect x="' +
        (4 + x * 3) +
        '" y="' +
        (4 + y * 3) +
        '" width="2.5" height="2.5" rx=".45" fill="' +
        shade +
        '"/>'
      );
    })
    .join("");
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0b1121"/>' +
        pixels +
        '<rect x="14.5" y="11" width="3" height="10" rx=".6" fill="#a5ccff"/></svg>',
    )
  );
}

export function watchTab() {
  const frames: string[] = [];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let timer: number | undefined;
  const inactive = "Modus is inactive";
  let phase = 0;
  let originalTitle: string | undefined;
  let icon: HTMLLinkElement | null = null;
  let originalHref: string | null = null;
  function restore() {
    window.clearInterval(timer);
    timer = undefined;
    if (originalTitle !== undefined && document.title === inactive)
      document.title = originalTitle;
    originalTitle = undefined;
    if (icon) {
      if (originalHref === null) icon.remove();
      else icon.setAttribute("href", originalHref);
      icon = null;
    }
    phase = 0;
  }
  function tick() {
    if (!icon) return;
    icon.href = frames[phase] ??= iconAt(phase);
    phase = (phase + 1) % 8;
  }
  function update() {
    restore();
    if (!document.hidden) return;
    if (document.title !== inactive) originalTitle = document.title;
    document.title = inactive;
    // Change the existing SVG link in place. Some browsers keep displaying
    // the most recently loaded icon after a temporary link is removed.
    icon = document.head.querySelector<HTMLLinkElement>(
      'link[rel="icon"][href*=".svg"]',
    );
    originalHref = icon?.getAttribute("href") ?? null;
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      icon.type = "image/svg+xml";
      icon.sizes = "any";
    }
    tick();
    if (!icon.isConnected) document.head.append(icon);
    if (!motion.matches) timer = window.setInterval(tick, 1000);
  }
  const resume = () => {
    if (!document.hidden) restore();
  };
  window.addEventListener("pageshow", resume);
  window.addEventListener("focus", resume);
  window.addEventListener("pagehide", restore);
  document.addEventListener("visibilitychange", update);
  motion.addEventListener("change", update);
  update();
  return () => {
    restore();
    window.removeEventListener("pageshow", resume);
    window.removeEventListener("focus", resume);
    window.removeEventListener("pagehide", restore);
    document.removeEventListener("visibilitychange", update);
    motion.removeEventListener("change", update);
  };
}
