import { test } from "node:test";
import assert from "node:assert/strict";
import { playground } from "../src/components/cat/play.ts";

function run(scene, seconds, fps = 60) {
  for (let t = 0; t < seconds * fps; t++) scene.tick(1 / fps);
}

test("cat looks at the pointer, runs, sits back down and wakes on contact", () => {
  const scene = playground(540, 350);
  const home = scene.cat.x;
  scene.look({ x: -140, y: 40 });
  run(scene, .3);
  assert.ok(scene.pose.gazeX < 0 && scene.pose.travel > .85);
  assert.ok(scene.cat.x < home && scene.cat.x > 70);
  run(scene, 13);
  assert.ok(Math.abs(scene.cat.x - home) < .2);
  assert.equal(scene.pose.sleep, 1);
  scene.bat();
  run(scene, .25);
  assert.equal(scene.pose.sleep, 0);
  assert.ok(scene.pose.paw > .99);
});

test("a thrown ball rolls, bounces, gets batted once and stays in reach", () => {
  const scene = playground(540, 350);
  scene.release();
  let bounce = false, bat = false;
  for (let i = 0; i < 360; i++) {
    scene.tick(1 / 60);
    assert.ok(scene.ball.x >= scene.radius && scene.ball.x <= 540 - scene.radius);
    assert.ok(scene.ball.lift >= 0);
    bounce ||= scene.ball.lift > 10;
    bat ||= scene.pose.paw > .1;
  }
  assert.ok(bounce && bat);
  const { x, y, roll } = scene.ball;
  run(scene, 1);
  assert.deepEqual(scene.ball, { x, y, lift: 0, roll });
});

test("a curious kitten nudges untouched yarn only once", () => {
  const scene = playground(480, 330);
  const start = scene.ball.x;
  run(scene, 10);
  assert.ok(scene.ball.x < start);
  const resting = { ...scene.ball };
  run(scene, 10);
  assert.deepEqual(scene.ball, resting);
});

test("drag cancel and extreme throws are bounded across refresh rates", () => {
  const positions = [30, 60, 120].map(fps => {
    const scene = playground(310, 260);
    scene.drag(-100, 999);
    scene.stopBall();
    const start = { ...scene.ball };
    run(scene, .2, fps);
    assert.deepEqual(scene.ball, start);
    scene.release(7000, -1200);
    run(scene, 1, fps);
    assert.ok(scene.ball.y >= 80 && scene.ball.y <= 245);
    return scene.ball.x;
  });
  assert.ok(Math.max(...positions) - Math.min(...positions) < 1);
});
