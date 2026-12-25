import { test } from "node:test";
import assert from "node:assert/strict";
import { createMotion } from "../src/components/cat/motion.ts";

const create = (cue = () => {}) => createMotion(980, 670, { x: 150, y: 400 }, cue);
function advance(scene, seconds, fps = 60) {
  for (let frame = 0; frame < Math.round(seconds * fps); frame++) scene.tick(1 / fps);
}

test("the companion runs across the full section and settles beside the real pointer", () => {
  const s = create();
  s.move(835, 175, .1);
  advance(s, .2);
  assert.ok(s.feet.x > 150 && s.feet.x < 835 && s.pose.sprint > .7);
  advance(s, 1.8);
  assert.ok(Math.hypot(s.feet.x - 835, s.feet.y - 175) < 18);
  assert.ok(s.pose.travel < .01);
  s.move(50, 100, 2.1);
  advance(s, 1.2);
  assert.ok(s.feet.x < 70);
});

test("paw sides match mouse buttons, stay down when held and release into a drag", () => {
  const s = create();
  for (const [button, side] of [[0, 1], [2, -1], [1, 0]]) {
    s.press(button);
    advance(s, .6);
    assert.equal(s.pose.side, side);
    assert.ok(s.pose.paw > .9);
    s.up();
    advance(s, .5);
    assert.equal(s.pose.paw, 0);
  }
  s.press(0);
  s.move(300, 210, 1);
  advance(s, .3);
  assert.ok(s.pose.drag > .9);
  s.up();
});

test("the pet can leave a label and sit at the new dock without breaking a drag", () => {
  const s = create();
  s.move(810, 211, .2);
  s.press(0);
  assert.equal(s.home(240, 320), false);
  advance(s, 1);
  assert.ok(s.feet.x > 780);
  s.up();
  assert.equal(s.home(240, 320), true);
  advance(s, 2);
  assert.ok(Math.hypot(s.feet.x - 240, s.feet.y - 320) < .1 && s.pose.sit > .99);
  s.bounds(350, 740);
  s.home(178, 260);
  advance(s, 2);
  assert.ok(Math.hypot(s.feet.x - 178, s.feet.y - 260) < .1);
});

test("scroll rolls, idle leads to a nap, movement wakes it", () => {
  const s = create();
  s.scroll(-130);
  advance(s, .2);
  assert.ok(s.pose.curl > .8 && s.pose.spin < 0);
  advance(s, 41);
  assert.ok(s.pose.sleep > .98 && s.pose.sit > .98);
  s.move(360, 220, 41);
  advance(s, 1);
  assert.ok(s.pose.sleep < .01);
});

test("slow and fast shakes lead to different reactions", () => {
  for (const [interval, result] of [[.15, "purr"], [.025, "roll"]]) {
    const cues = [];
    const s = create(cue => cues.push(cue));
    for (let i = 1; i <= 8; i++) {
      s.move(i % 2 ? 200 : 150, 400, i * interval);
      advance(s, interval);
    }
    assert.deepEqual(cues, [result]);
  }
});

test("drag, release and resize keep yarn in reach across refresh rates", () => {
  const x = [30, 60, 120].map(fps => {
    const s = create();
    s.grab(150, 400);
    s.pull(880, 560, .1);
    s.release();
    advance(s, 2.5, fps);
    s.bounds(350, 500);
    assert.ok(s.ball.x >= 20 && s.ball.x <= 330 && s.ball.y <= 480);
    s.cancel();
    return s.ball.x;
  });
  assert.ok(Math.max(...x) - Math.min(...x) < .1);
});
