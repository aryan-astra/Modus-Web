import type { CursorPose } from "./motion";

const { sin, cos, sqrt, max, abs, PI } = Math;
const fur = "#050508";
const gold = "#ffca58";
const sides = [-1, 1];
type Paint = CanvasRenderingContext2D;
type Joint = [number, number];

function round(c: Paint, [x, y]: Joint, radius: number) {
  c.beginPath();
  c.arc(x, y, radius, 0, 2 * PI);
  c.fill();
}

function bone(c: Paint, from: Joint, to: Joint, radius: number) {
  c.beginPath();
  c.lineWidth = radius * 2;
  c.moveTo(...from);
  c.lineTo(...to);
  c.stroke();
}

// Project the skeleton rather than flipping a left-facing sprite. The
// nearer shoulder, feet, ears and eyes swap continuously through a turn.
export function drawCat(c: Paint, p: CursorPose) {
  const { time, stride, travel, sprint, paw, side, sleep, drag, stretch, curl } = p;
  const forward = cos(p.facing), depth = sin(p.facing);
  const sit = p.sit * (1 - sleep) * (1 - stretch);
  const bow = max(stretch, drag);
  const gather = max(curl, sleep);
  const bounce = max(0, sin(stride)) * sprint * 3 + (side === 0 ? 4 * paw : 0);
  const strideLength = 1 + .17 * sprint * sin(stride) - .62 * sit - .7 * curl;
  const joint = (length: number, across: number, up: number): Joint => [
    length * forward - across * depth,
    .42 * (length * depth + across * forward) - up - bounce,
  ];
  const breath = .37 * sin(2.2 * time);
  const hipHeight = 12 + sprint * cos(stride) * 1.6 - 5 * sit - 6 * gather + bow * 2;
  const shoulderHeight = 13 - sprint * cos(stride) * 1.3 + breath - 6 * gather - 5 * bow;
  const hip = joint(-6.6 * strideLength, 0, hipHeight);
  const chest = joint(4 * strideLength, 0, shoulderHeight);
  const head = joint(9 * strideLength + 3 * bow, 0,
    22 + sit * 2.3 + breath - 14 * gather - 8.4 * bow - sprint * 2 + paw);
  c.save();
  c.lineCap = "round";
  c.fillStyle = c.strokeStyle = fur;

  function tail() {
    const sweep = sin(time * 2) * .21 + .7 * p.tilt;
    const rest = max(sit, gather);
    const wag = .85 * cos(time * 3) + .4 * sin(stride) * travel;
    let prev = hip;
    for (let i = 1; i <= 24; i++) {
      const t = i / 24;
      const reach = t * (5 + 11 * sprint + 2.5 * wag) + 4 * sin(t * PI);
      const extend = -6.6 * strideLength - (1 - rest) * reach;
      const drape = (forward < 0 ? -1 : 1) * rest * (18 - 13 * curl - 7 * sleep) * t;
      const cross = drape + sweep * 12 * t * t;
      const height = hipHeight + (1 - rest) * (18 - 12 * sprint) * t
        - rest * (hipHeight - 2) * sin(t * PI * .69) + 1.5 * wag * t * t;
      const next = joint(extend - rest * sin(PI * t) * 8 + sleep * 16 * t ** 3, cross, height);
      next[1] += rest * (1.2 * t - 4.4 * t ** 5);
      bone(c, prev, next, 2.35 - 1.26 * t);
      prev = next;
    }
  }

  function legs(near: boolean) {
    for (const fore of sides) {
      const front = fore > 0;
      const base = front ? chest : hip;
      const legSide = (forward > 0 ? 1 : -1) * (near ? 1 : -1);
      const footfall = stride + (near ? 0 : PI - sprint * 2.7) + (front ? PI * .88 : 0);
      const step = travel * (1 - gather) * (4.6 + 3.4 * sprint);
      const reach = front ? bow * 7 : 0;
      const wave = front && (side === 0 || legSide === -side) ? paw : 0;
      const across = legSide * (3.05 + (side === 0 ? 6 : 3) * wave);
      const foot = joint(
        fore * 6.2 * strideLength + cos(footfall) * step + reach + 5 * wave,
        across,
        2.25 + max(0, sin(footfall)) * step * .53 + 10 * wave + 4 * curl,
      );
      const elbow = joint(fore * 4.5 * strideLength + reach / 2, across * .9, 6.7 + wave * 4);
      bone(c, base, elbow, front ? 3.05 : 3.6);
      bone(c, elbow, foot, 2.22 + .28 * sit);
      round(c, foot, 2.55);
    }
  }

  function face() {
    c.save();
    c.translate(...head);
    c.rotate(p.tilt + .055 * travel * sin(stride) + sleep * .26);
    const yaw = p.facing + atanFront(p.facing) * (.36 * sit + .12 * (1 - travel));
    const turn = cos(yaw), front = sin(yaw);
    for (const sign of sides) {
      c.save();
      c.translate(sign * (2.6 + 2.35 * abs(front)) - turn, -3.4);
      c.scale(sign, 1);
      const flick = max(0, sin(time * 1.73 + sign)) ** 30;
      c.rotate(.12 + .17 * flick + .4 * sleep + sign * turn * .23 * sprint);
      c.beginPath();
      c.moveTo(-5.6, -1.85);
      c.bezierCurveTo(-4, -4.5, -.9, -11.7, .6, -11.6);
      c.bezierCurveTo(2.5, -11.5, 3.9, -1.4, 3, 1.4);
      c.fill();
      c.restore();
    }
    round(c, [0, 0], 8.4);
    // Foreshorten each eye independently around the head. When the pet
    // runs up the page the face rotates out of view.
    for (const sign of sides) {
      const angle = yaw - sign * .49;
      const visible = sin(angle);
      if (visible <= .025) continue;
      c.save();
      c.translate(7.6 * cos(angle), 1.7 - visible * .55);
      c.scale(sqrt(visible), 1);
      c.lineWidth = .82;
      c.strokeStyle = gold;
      c.beginPath();
      if (sleep > .47 || p.blink > .64 || p.purr > .12 || stretch > .45) {
        c.moveTo(-1.9, 0);
        c.quadraticCurveTo(0, p.purr ? -2.6 : 1.7, 1.9, 0);
      } else if (p.dizzy > .35 && p.dizzy < 1.85) {
        c.moveTo(-1, -1);
        c.lineTo(1, 1);
        c.moveTo(1, -1);
        c.lineTo(-1, 1);
      } else {
        c.ellipse(0, 0, 1.94, 2.04 * (1 - p.blink), 0, 0, 2 * PI);
      }
      c.stroke();
      c.restore();
    }
    c.restore();
  }

  if (depth > -.4) tail();
  if (depth < 0) face();
  legs(false);
  bone(c, hip, chest, 5.8 + sit * .46);
  round(c, hip, 6.15 + sit + gather);
  round(c, chest, 5.9 + .42 * sit + curl);
  bone(c, chest, head, 5.35 + .4 * sit);
  legs(true);
  if (depth >= 0) face();
  if (depth <= -.4) tail();
  c.restore();
}

function atanFront(angle: number) {
  return Math.atan2(cos(angle), sin(angle));
}
