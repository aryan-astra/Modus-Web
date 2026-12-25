// Local coordinates are measured from the floor between the cat's paws.
// Turning changes the projected distance between hips and shoulders. The
// far legs and head pass behind the body when the cat runs away from us.
export type Pose = {
  time: number;
  stride: number;
  travel: number;
  sprint: number;
  facing: number;
  gazeX: number;
  gazeY: number;
  sleep: number;
  blink: number;
  paw: number;
  tilt: number;
};

type Paint = CanvasRenderingContext2D;
const { sin, cos, abs, max, min, PI } = Math;
const ink = "#070910";
const sides = [-1, 1];

function oval(c: Paint, x: number, y: number, w: number, h: number, color: string | CanvasGradient, rotation = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, rotation, 0, PI * 2);
  c.fill();
}

function head(c: Paint, p: Pose, away: number) {
  const { gazeX: x, gazeY: y, sleep, blink, time } = p;
  const side = abs(x);
  const light = c.createRadialGradient(-8, 12, 10, 0, -4, 54);
  light.addColorStop(0, "#040508");
  light.addColorStop(.78, "#0a0d16");
  light.addColorStop(1, "#23293a");

  // Separate ear bases let one ear swivel without stretching the skull.
  for (const sign of sides) {
    const twitch = max(0, cos(time * 1.53 + sign * 1.6)) ** 36;
    c.save();
    c.translate(sign * (24 - 6 * side) - x * 4, -16);
    c.scale(sign, 1);
    c.rotate(.06 + sleep * .49 + twitch * .18 + .09 * sign * x);
    c.beginPath();
    c.moveTo(-21, -8);
    c.bezierCurveTo(-13, -23, -3, -43, 3, -43);
    c.bezierCurveTo(9, -43, 15, -11, 13, 12);
    c.closePath();
    c.fillStyle = ink;
    c.fill();
    c.strokeStyle = "#c5dbff99";
    c.lineWidth = .95;
    c.stroke();
    c.beginPath();
    c.moveTo(-9, -15);
    c.quadraticCurveTo(-1, -34, 3, -35);
    c.quadraticCurveTo(8, -30, 8, -5);
    c.fillStyle = "#252335";
    c.fill();
    c.restore();
  }
  c.beginPath();
  c.moveTo(-39, 6);
  c.bezierCurveTo(-40, -22, -24, -34, 0, -34);
  c.bezierCurveTo(26, -34, 39, -17, 39, 5);
  c.bezierCurveTo(39, 26, 20, 35, 0, 35);
  c.bezierCurveTo(-21, 35, -38, 26, -39, 6);
  c.fillStyle = light;
  c.fill();
  if (away >= .5) return;
  c.save();
  c.clip();
  c.translate(x * 16, y * 7 + 5);
  for (const sign of sides) {
    const eye = sign * (16 - side * 2);
    c.save();
    c.translate(eye, -1);
    c.scale(1 - max(0, x * sign) * .36, 1);
    const aperture = 1 - max(sleep, blink);
    if (aperture < .12) {
      c.beginPath();
      c.moveTo(-8, 1);
      c.quadraticCurveTo(0, 6, 8, 0);
      c.strokeStyle = "#ceb074";
      c.lineWidth = 1.65;
      c.stroke();
    } else {
      c.scale(1, aperture);
      const gold = c.createLinearGradient(0, -10, 0, 10);
      gold.addColorStop(0, "#d98b29");
      gold.addColorStop(.55, "#ffcd58");
      gold.addColorStop(1, "#ffe7a3");
      oval(c, 0, 0, 10.4, 11, gold);
      oval(c, x * 2, y * 1.5, 7.2 - side, 8.6, "#020309");
      oval(c, x * 2 - 3, y * 1.5 - 4, 1.65, 1.75, "#fff");
    }
    c.restore();
  }
  oval(c, 0, 10, 2.5, 1.45, "#726576");
  c.restore();
  for (const sign of sides) {
    for (let i = 0; i < 3; i++) {
      const end = sign * (52 - 4 * i) + x * 7;
      c.beginPath();
      c.moveTo(sign * 21 + x * 13, 14 + i * 2 + 5 * y);
      c.quadraticCurveTo(sign * 35 + x * 13, 10 + 5 * i + 5 * y, end, 10 + 7 * i + y * 4);
      c.strokeStyle = "#ccd8fa69";
      c.lineWidth = .7;
      c.stroke();
    }
  }
}

function tail(c: Paint, p: Pose, x: number, y: number, dir: number) {
  const { time, sleep, travel, sprint } = p;
  const raised = travel * (1 - .72 * sprint);
  // Cubic tail with the flick concentrated at the tapered tip.
  const wave = sin(time * 2.4) + sin(time * 4.1) * .22;
  const ax = x + dir * (48 + sprint * 14);
  const ay = y + (1 - travel) * 27 - raised * 30;
  const bx = x + dir * (89 - raised * 27);
  const by = -1 - 124 * raised - 47 * sprint;
  const ex = x + dir * (93 - raised * 62 + 10 * wave - 64 * sleep);
  const ey = -16 - 108 * raised - 50 * sprint + 8 * wave + 9 * sleep;
  for (let i = 0; i <= 36; i++) {
    const u = i / 36, v = 1 - u;
    const px = v ** 3 * x + 3 * v * v * u * ax + 3 * v * u * u * bx + u ** 3 * ex;
    const py = v ** 3 * y + 3 * v * v * u * ay + 3 * v * u * u * by + u ** 3 * ey;
    const r = 9.5 - 5.2 * u;
    oval(c, px, py, r, r, ink);
  }
}

export function drawKitten(c: Paint, p: Pose) {
  const { stride, time, travel, sprint, sleep, facing, paw } = p;
  const side = cos(facing);
  const depth = sin(facing);
  const away = min(1, max(0, -depth * 2 - .55)) * travel;
  const bob = travel * (3 + 5 * sprint) * (1 - cos(stride * 2));
  const breath = sin(time * 2.6) * 1.35;
  const span = travel * (30 + sprint * 8 * cos(stride));
  const hip = -side * span + (1 - travel) * (13 + sleep * 8);
  const shoulder = side * span - (1 - travel) * (7 + sleep * 7);
  const hipY = -30 - travel * 16 - bob - depth * span * .29 + 6 * sleep;
  const neckY = -61 + 14 * travel - bob + depth * span * .29 + 37 * sleep + breath;
  const face = () => {
    c.save();
    c.translate(shoulder + side * travel * 11 - sleep * 17 + p.gazeX * 4,
      neckY - 33 + 13 * travel + 21 * sleep + p.gazeY * 4);
    c.rotate(p.tilt + .07 * travel * sin(stride) - .23 * sleep);
    head(c, p, away);
    c.restore();
  };
  const legs = (far: boolean) => {
    for (const front of sides) {
      const baseX = front > 0 ? shoulder : hip;
      const baseY = front > 0 ? neckY : hipY;
      const s = far ? -1 : 1;
      const phase = stride + (s < 0 ? PI * (1 - .8 * sprint) : 0) + (front > 0 ? PI * .8 : 0);
      const reach = cos(phase) * travel * (19 + 12 * sprint);
      const lift = max(0, sin(phase)) * travel * 14;
      const swipe = !far && front > 0 ? paw : 0;
      const spacing = (1 - travel) * (front > 0 ? -s * 11 : s * 14)
        + travel * s * (12 - 7 * abs(side));
      const x = baseX + spacing + side * reach + swipe * (p.gazeX * 46 - 6);
      const y = -9 - lift + depth * (front * span + reach) * .28 - swipe * 26;
      const kneeX = baseX + spacing + side * (reach * .4 - front * 7 * travel);
      c.beginPath();
      c.moveTo(baseX + spacing * .75, baseY + 6);
      c.quadraticCurveTo(kneeX, baseY * .48, x, y);
      c.lineWidth = front > 0 ? 17 : 20;
      c.strokeStyle = far ? "#111420" : ink;
      c.stroke();
      oval(c, x, y, 11, 8, c.strokeStyle);
    }
  };
  c.save();
  c.lineCap = "round";
  if (away < .5) tail(c, p, hip, hipY + 6, .64 * (1 - travel) - side * travel);
  if (away >= .5) face();
  if (travel < 1) oval(c, hip, -14, 30 * (1 - travel), 13 * (1 - travel), ink);
  legs(true);
  const coat = c.createLinearGradient(0, min(hipY, neckY) - 26, 0, -2);
  coat.addColorStop(0, "#212636");
  coat.addColorStop(.26, "#0a0c14");
  coat.addColorStop(1, ink);
  c.strokeStyle = coat;
  c.beginPath();
  c.moveTo(hip, hipY);
  c.lineTo(shoulder, neckY);
  c.lineWidth = 54;
  c.stroke();
  oval(c, hip, hipY, 33 + sleep * 10, 30 + breath, coat);
  oval(c, shoulder, neckY + 4, 26, 29, coat);
  legs(false);
  if (away < .5) face();
  else tail(c, p, hip, hipY, -side - .35 * (1 - abs(side)));
  c.restore();
}
