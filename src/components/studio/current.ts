// A ruled surface woven between pairs of cubic splines. Each filament
// gets its own ink value so the folds stay sharp at high pixel densities.
type Curve = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];
export function paintCurrent(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const d = Math.min(devicePixelRatio * 1.2, 2.25);
  canvas.width = w * d;
  canvas.height = h * d;
  ctx.scale(canvas.width / 1600, canvas.height / 960);
  function ribbon(
    a: Curve,
    b: Curve,
    colors: string[],
    count: number,
    alpha: number,
  ) {
    const c = ctx!;
    const grad = c.createLinearGradient(0, 0, 0, colors.length * 100);
    colors.forEach((v, i) => grad.addColorStop(i / (colors.length - 1), v));
    c.fillStyle = grad;
    c.fillRect(0, 0, 4, colors.length * 100);
    const palette = c.getImageData(
      0,
      0,
      1,
      Math.floor((colors.length * 100 * canvas.height) / 960),
    ).data;
    c.clearRect(0, 0, 6, colors.length * 100 + 2);
    const draw = (t: number, reverse = false) => {
      const v = a.map((x, i) => x + (b[i] - x) * t);
      if (reverse) {
        c.lineTo(v[12], v[13]);
        c.bezierCurveTo(v[10], v[11], v[8], v[9], v[6], v[7]);
        c.bezierCurveTo(v[4], v[5], v[2], v[3], v[0], v[1]);
      } else {
        c.moveTo(v[0], v[1]);
        c.bezierCurveTo(v[2], v[3], v[4], v[5], v[6], v[7]);
        c.bezierCurveTo(v[8], v[9], v[10], v[11], v[12], v[13]);
      }
    };
    for (let j = 0; j < count; j++) {
      const t = j / count,
        i = Math.floor(t * (palette.length / 4 - 1)) * 4;
      c.beginPath();
      draw(t);
      draw((j + 1) / count, true);
      c.closePath();
      c.fillStyle =
        "rgba(" +
        palette[i] +
        "," +
        palette[i + 1] +
        "," +
        palette[i + 2] +
        "," +
        alpha +
        ")";
      c.fill();
      c.strokeStyle = c.fillStyle;
      c.lineWidth = 1.15;
      c.stroke();
      c.beginPath();
      draw(t);
      c.lineWidth = j % 6 === 0 ? 1 : 0.56;
      c.strokeStyle =
        "rgba(255,255,255," + (j % 6 === 0 ? 0.67 : 0.38) * alpha + ")";
      c.stroke();
    }
  }
  ribbon(
    [
      180, 1170, 780, 896, 850, 160, 1230, 330, 1420, 420, 1480, -110, 1820,
      -50,
    ],
    [
      100, 1080, 900, 1010, 860, 400, 1320, 620, 1550, 730, 1600, 410, 1900,
      360,
    ],
    ["#edf5ff", "#abcfff", "#538cff", "#2253ff", "#577bff", "#daeaff"],
    110,
    0.44,
  );
  ribbon(
    [320, 1200, 850, 1150, 780, 280, 1200, 372, 1570, 453, 1500, 0, 1900, -120],
    [
      610, 1280, 690, 700, 1110, 1150, 1400, 620, 1570, 310, 1650, 250, 1850,
      430,
    ],
    [
      "#eaf3ff",
      "#66adff",
      "#0837ec",
      "#1422bb",
      "#185cff",
      "#6dbbff",
      "#deeaff",
    ],
    155,
    0.94,
  );
  ribbon(
    [
      200, 1110, 770, 1090, 780, 435, 1180, 635, 1430, 760, 1540, 350, 1840,
      510,
    ],
    [
      280, 1210, 580, 730, 1060, 990, 1320, 890, 1560, 800, 1760, 500, 1820,
      950,
    ],
    [
      "#cbf1ff",
      "#579dff",
      "#043cff",
      "#081bb5",
      "#124cff",
      "#89bdff",
      "#e2f5ff",
    ],
    142,
    0.97,
  );
  ribbon(
    [70, 1200, 760, 1180, 750, 630, 1150, 790, 1540, 946, 1560, 469, 2020, 710],
    [
      480, 1290, 920, 982, 1230, 1400, 1510, 983, 1660, 790, 1790, 946, 1890,
      1200,
    ],
    [
      "#f4fcff",
      "#7ebfff",
      "#2867ff",
      "#0c26dd",
      "#1139ec",
      "#3382ff",
      "#b0f0ff",
    ],
    126,
    0.99,
  );
}
