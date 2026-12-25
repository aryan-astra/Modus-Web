// Browser-space motion for the tiny companion. Positions use CSS pixels,
// with the origin at the feet. Positive y points towards the viewer.
export interface CursorPose {
  time: number;
  facing: number;
  stride: number;
  travel: number;
  sprint: number;
  gazeX: number;
  gazeY: number;
  sleep: number;
  blink: number;
  tilt: number;
  paw: number;
  side: number;
  sit: number;
  stretch: number;
  curl: number;
  spin: number;
  purr: number;
  dizzy: number;
  drag: number;
}
export type Point = { x: number; y: number };
export type Cue = "voice" | "tap" | "purr" | "roll";
const { PI, cos, sin, hypot, atan2, abs, min, max, exp } = Math;
const tau = 2 * PI;
const clamp = (v: number, low: number, high: number) => max(low, min(v, high));
const ease = (t: number) => .5 - .5 * cos(PI * clamp(t, 0, 1));
const smooth = (v: number, target: number, rate: number, dt: number) =>
  target + (v - target) * exp(-rate * dt);

export function rest(): CursorPose {
  return {
    time: 0, facing: 2.2, stride: 0, travel: 0, sprint: 0, gazeX: -.32, gazeY: .2,
    sleep: 0, blink: 0, tilt: 0, paw: 0, side: 1, sit: 1, stretch: 0,
    curl: 0, spin: 0, purr: 0, dizzy: 0, drag: 0,
  };
}

export function createMotion(width: number, height: number, start: Point, play: (cue: Cue) => void) {
  const pose = rest();
  const feet = { ...start };
  const ball = { x: start.x, y: start.y, vx: 0, vy: 0, roll: 0, held: false };
  const aim = { ...start };
  let active = false, chasing = 0, idle = 0, lastTurn = 0;
  let heading = pose.facing, turn = 0, strike = 0, wake = 0;
  let rolling = 0, direction = 0, mood = 0, cooldown = 0;
  let nextBlink = 2.2;
  let dragStart: Point | undefined;
  let reversals = 0, run = 0, runTime = 0, speedSum = 0;

  function bounds(w: number, h: number) {
    width = w;
    height = h;
    ball.x = clamp(ball.x, 20, width - 20);
    ball.y = clamp(ball.y, 20, height - 20);
    feet.x = clamp(feet.x, 32, width - 32);
    feet.y = clamp(feet.y, 52, height - 12);
  }

  function stir() {
    if (pose.sleep > .6) wake = .65;
    idle = 0;
  }

  // Classify reversals over a short gesture, ignoring fine hand tremor.
  function shake(dx: number, now: number) {
    if (!dx || dragStart || cooldown > 0) return;
    if (now - lastTurn > .36) {
      reversals = run = speedSum = 0;
      lastTurn = runTime = now;
    }
    if (dx * run < 0) {
      if (abs(run) > 14) {
        reversals++;
        lastTurn = now;
        speedSum += abs(run) / max(.016, now - runTime);
        if (reversals >= 5) {
          mood = speedSum / reversals > 1100 ? -2.6 : 2;
          play(mood > 0 ? "purr" : "roll");
          cooldown = 3;
        }
      }
      run = 0;
      runTime = now;
    }
    run += dx;
  }

  function move(x: number, y: number, now: number) {
    const dx = x - aim.x, dy = y - aim.y;
    const gap = hypot(dx, dy);
    if (active && gap < .35) return;
    if (active) shake(dx, now);
    if (gap > 1) heading = atan2(dy / .62, dx);
    aim.x = x;
    aim.y = y;
    active = true;
    chasing = 0;
    stir();
  }

  function press(button: number) {
    stir();
    pose.side = button === 0 ? 1 : button === 2 ? -1 : 0;
    dragStart = { ...aim };
    strike = .42;
    play("tap");
  }

  function up() { dragStart = undefined; }

  function scroll(delta: number) {
    if (!delta || ball.held) return;
    if (!rolling) play("roll");
    stir();
    rolling = .36;
    direction = Math.sign(delta);
  }

  function grab(x: number, y: number) {
    move(x, y, pose.time);
    ball.held = true;
    ball.vx = ball.vy = 0;
    dragStart = { ...aim };
    strike = 0;
  }

  function pull(x: number, y: number, seconds: number) {
    const dx = x - ball.x, dy = y - ball.y;
    const rate = 1 / max(seconds, .008);
    ball.vx = .52 * ball.vx + .48 * dx * rate;
    ball.vy = .52 * ball.vy + .48 * dy * rate;
    ball.roll += dx / 12;
    ball.x = clamp(x, 20, width - 20);
    ball.y = clamp(y, 20, height - 20);
    move(ball.x, ball.y, pose.time);
  }

  function release(throwBall = false) {
    up();
    ball.held = false;
    if (throwBall) {
      ball.vx = (ball.x < width / 2 ? 1 : -1) * min(width * .94, 670);
      ball.vy = (height / 2 - ball.y) * .6 - 105;
    }
    const cap = max(1, hypot(ball.vx, ball.vy) / 1250);
    ball.vx /= cap;
    ball.vy /= cap;
    chasing = 1.85;
    stir();
    play("roll");
  }

  function cancel() {
    up();
    ball.held = false;
    ball.vx = ball.vy = chasing = 0;
  }

  // Return to the sitting spot without counting the trip as a shake gesture.
  function home(x: number, y: number) {
    if (ball.held || dragStart || chasing) return false;
    if (active || aim.x !== x || aim.y !== y) {
      heading = atan2((y - feet.y) / .62, x - feet.x);
      aim.x = x;
      aim.y = y;
      active = false;
      stir();
    }
    return true;
  }

  function roll(dt: number) {
    if (ball.held || (!ball.vx && !ball.vy)) return;
    const drag = exp(-2.1 * dt);
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.roll += ball.vx * dt / 12;
    if (ball.x < 20 || ball.x > width - 20) {
      ball.x = clamp(ball.x, 20, width - 20);
      ball.vx *= -.76;
    }
    if (ball.y < 20 || ball.y > height - 20) {
      ball.y = clamp(ball.y, 20, height - 20);
      ball.vy *= -.76;
    }
    ball.vx *= drag;
    ball.vy *= drag;
    if (hypot(ball.vx, ball.vy) < 3) ball.vx = ball.vy = 0;
  }

  function step(dt: number) {
    pose.time += dt;
    idle += dt;
    cooldown -= dt;
    wake = max(0, wake - dt);
    rolling = max(0, rolling - dt);
    chasing = max(0, chasing - dt);
    strike = max(dragStart && strike ? .24 : 0, strike - dt);
    mood -= Math.sign(mood) * min(dt, abs(mood));
    roll(dt);
    const drag = ball.held || (dragStart && hypot(aim.x - dragStart.x, aim.y - dragStart.y) > 6);
    const target = chasing ? ball : aim;
    const dx = target.x - feet.x, dy = target.y - feet.y;
    if (chasing && hypot(dx, dy) > 25) heading = atan2(dy / .62, dx);
    if (!chasing && idle > .35 && !dragStart) heading = cos(heading) < 0 ? 2.28 : .86;
    const arc = atan2(sin(heading - pose.facing), cos(heading - pose.facing));
    const step = clamp(arc * (1 - exp(-dt * 18)), -dt * 15, dt * 15);
    pose.facing = atan2(sin(pose.facing + step), cos(pose.facing + step));
    turn = smooth(turn, step / dt, 14, dt);
    const reach = ball.held ? 17 : chasing ? 24 : active ? 15 : 0;
    const x = clamp(target.x - reach * cos(pose.facing), 32, width - 32);
    const y = clamp(target.y - reach * .42 * sin(pose.facing), 52, height - 12);
    const speed = drag ? 23 : 11;
    const delta = hypot(x - feet.x, y - feet.y);
    const follow = min(1 - exp(-speed * dt), dt * 1600 / max(.1, delta));
    feet.x += (x - feet.x) * follow;
    feet.y += (y - feet.y) * follow;
    const velocity = delta * follow / dt;
    const moving = velocity > 13;
    if (chasing > .85 && chasing < 1.36 && delta < 9) {
      pose.side = cos(pose.facing) > 0 ? -1 : 1;
      strike = .42;
      chasing = .7;
      ball.vx += cos(pose.facing) * 190;
      ball.vy += sin(pose.facing) * 124;
      play("tap");
    }
    if (chasing) {
      aim.x = ball.x;
      aim.y = ball.y;
    }

    pose.travel = smooth(pose.travel, moving ? 1 : 0, 17, dt);
    pose.sprint = smooth(pose.sprint, ease((velocity - 74) / 114), 14, dt);
    pose.stride = (pose.stride + tau * dt * clamp(velocity / 49, 1.2, 3.6) * pose.travel) % tau;
    pose.paw = drag ? 0 : strike ? sin(PI * strike / .42) : 0;
    pose.drag = smooth(pose.drag, drag ? 1 : 0, 23, dt);
    pose.sit = smooth(pose.sit, !drag && !moving && (idle > 6 || !active) ? 1 : 0, 8, dt);
    pose.sleep = smooth(pose.sleep, idle > 40 && !dragStart ? 1 : 0, 6, dt);
    pose.purr = mood > 0 ? sin(mood * PI / 2) : 0;
    pose.dizzy = mood < 0 ? -mood : 0;
    const stretch = idle > 12 && idle < 40 ? (idle - 12) % 17 : 20;
    pose.stretch = max(ease(wake / .65), stretch < 1.3 ? sin(stretch * PI / 1.3) : 0);
    pose.curl = smooth(pose.curl, rolling ? 1 : 0, 13, dt);
    if (rolling) pose.spin += dt * direction * 13;
    else pose.spin = smooth(atan2(sin(pose.spin), cos(pose.spin)), 0, 15, dt);
    pose.tilt = clamp(turn * .019, -.24, .24) + .05 * sin(pose.time * 2);
    pose.gazeX = cos(pose.facing) * (.65 + pose.travel * .35);
    pose.gazeY = sin(pose.facing) * .35;
    pose.blink = max(0, 1 - abs(pose.time - nextBlink) / .09);
    if (pose.time > nextBlink + .09) nextBlink += 3.6 + sin(pose.time * .82);
  }

  let carry = 0;
  function tick(seconds: number) {
    carry += 120 * clamp(seconds, 0, .12);
    while (carry >= 1) {
      step(1 / 120);
      carry--;
    }
  }

  return { pose, feet, ball, tick, move, press, up, scroll, grab, pull, release, cancel, bounds, home };
}
