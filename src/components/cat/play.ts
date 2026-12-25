import type { Pose } from "./kitten";

type Point = { x: number; y: number };
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function ease(a: number, b: number, n: number) {
  const t = clamp((n - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

// Coordinates are in the same space as the rig. The yarn has a ground
// position and an independent height so a bounce can't move its shadow.
export function playground(width: number, height: number) {
  const home = { x: width * .52, y: height * .68 };
  const cat = { ...home };
  const ball = { x: width * .31, y: height * .73, lift: 0, roll: -.4 };
  const radius = 21;
  const pose: Pose = {
    time: 0, stride: 0, facing: 0, gazeX: -.48, gazeY: .5, tilt: -.08,
    travel: 0, sprint: 0, sleep: 0, blink: 0, paw: 0,
  };
  let pointer: Point | undefined;
  let idle = 0, chasing = 0, swat = 0, sinceThrow = 0;
  let vx = 0, vy = 0, vz = 0;
  let dragging = false, curious = true;
  const onFloor = (x: number, y: number) => ({
    x: clamp(x, radius + 10, width - radius - 10),
    y: clamp(y, 80, height - 15),
  });

  function look(at?: Point) {
    if (at) curious = false;
    pointer = at;
    idle = 0;
    pose.sleep = 0;
  }

  function bat() {
    curious = false;
    swat = .5;
    idle = 0;
    pose.sleep = 0;
  }

  function drag(x: number, y: number) {
    look();
    curious = false;
    dragging = true;
    chasing = 0;
    const next = onFloor(x, y);
    ball.roll += (next.x - ball.x) / radius;
    Object.assign(ball, next);
    ball.lift = 0;
    vx = vy = vz = 0;
  }

  function release(dx?: number, dy = 0) {
    look();
    curious = false;
    dragging = false;
    const direction = ball.x < width / 2 ? 1 : -1;
    vx = dx === undefined ? direction * width * 1.28 : clamp(dx, -940, 940);
    vy = dx === undefined ? (height * .63 - ball.y) * 2.9 : clamp(dy, -480, 480);
    vz = Math.min(310, Math.hypot(vx, vy) * .51);
    chasing = 3.4;
    sinceThrow = 0;
  }

  function stopBall() {
    dragging = false;
    chasing = 0;
    ball.lift = vx = vy = vz = 0;
  }

  function roll(dt: number) {
    if (!vx && !vy && !vz) return;
    const x = ball.x + vx * dt;
    const y = ball.y + vy * dt;
    const next = onFloor(x, y);
    ball.roll += (next.x - ball.x) / radius;
    Object.assign(ball, next);
    if (x !== ball.x) vx *= -.63;
    if (y !== ball.y) vy *= -.63;
    vz -= 1240 * dt;
    ball.lift += vz * dt;
    if (ball.lift <= 0) {
      ball.lift = 0;
      vz = Math.abs(vz) < 66 ? 0 : -vz * .48;
    }
    const drag = Math.exp(-dt * (ball.lift ? 1.6 : 3.9));
    vx *= drag;
    vy *= drag;
    if (Math.hypot(vx, vy) < 1) vx = vy = 0;
  }

  function advance(dt: number) {
    roll(dt);
    pose.time += dt;
    idle += dt;
    chasing = Math.max(0, chasing - dt);
    swat = Math.max(0, swat - dt);
    sinceThrow += dt;
    // One unprompted pat shows that the toy is alive. After a visitor
    // picks up the ball, leave it where they played with it.
    if (curious && idle > 7) {
      curious = false;
      chasing = 2.4;
      sinceThrow = .26;
    }
    const play = dragging || chasing > 0;
    const follow = play ? ball : idle < 5 ? pointer : undefined;
    const target = follow ?? home;
    const aim = follow ?? ball;
    const dx = aim.x - cat.x;
    const dy = aim.y - cat.y + 74 - (aim === ball ? radius + ball.lift : 0);
    const distance = Math.hypot(dx, dy);
    const settle = 1 - Math.exp(-dt * 12);
    pose.gazeX = mix(pose.gazeX, dx / Math.max(48, distance), settle);
    pose.gazeY = mix(pose.gazeY, dy / Math.max(62, distance), settle);
    pose.tilt = mix(pose.tilt, pose.gazeX * .12 + Math.sin(pose.time * 1.7) * .026, settle);

    // Leave the pointer visible. The cat looks beyond the edge of the
    // play area when someone is reading or using the feature controls.
    const standOff = aim.x < width / 2 ? 1 : -1;
    const offset = play ? standOff * 59 : clamp((width / 2 - aim.x) * .42, -37, 37);
    const x = clamp(target.x + (follow ? offset : 0), 74, width - 92);
    const y = clamp(target.y + (follow === pointer && pointer ? 76 : 0), 168, height - 22);
    const left = Math.hypot(x - cat.x, y - cat.y);
    const speed = Math.min(530, left * 5.9);
    const step = Math.min(speed * dt, left);
    if (left > .1) {
      const angle = Math.atan2(y - cat.y, x - cat.x);
      const turn = angle - pose.facing;
      pose.facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 18));
      cat.x = mix(cat.x, x, step / left);
      cat.y = mix(cat.y, y, step / left);
      pose.stride += step / (21 + pose.sprint * 11);
    }
    pose.travel = mix(pose.travel, ease(5, 110, speed), settle);
    pose.sprint = mix(pose.sprint, ease(165, 395, speed), settle);
    if (chasing > 1.5 && sinceThrow > .55 && left < 12 && ball.lift < 5 && Math.abs(ball.y - cat.y) < 30) {
      bat();
      chasing = 1.4;
      vx = -standOff * 150;
      vz = 118;
    }
    pose.paw = Math.sin(swat * 2 * Math.PI);
    const nap = idle % 18;
    pose.sleep = play ? 0 : ease(11, 12.3, nap) * (1 - ease(16, 17, nap));
    pose.blink = Math.pow(Math.max(0, Math.cos(pose.time * 1.55 - 3)), 245);
  }

  let steps = 0;
  function tick(dt: number) {
    // Fixed physics steps keep collisions identical at different refresh rates.
    steps += Math.min(dt, .1) * 120;
    while (steps >= 1) {
      advance(1 / 120);
      steps--;
    }
  }

  return { cat, pose, ball, radius, look, bat, drag, release, stopBall, tick };
}
