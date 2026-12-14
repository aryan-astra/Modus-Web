import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export type Pose = {
  progress: number;
  centerWidth: number;
  tilt: number;
  dive: number;
};

export function buildTile(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(35, 1, 0.02, 45);
  const studio = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(studio, 0.03);
  pmrem.dispose();
  studio.dispose();
  scene.environment = env.texture;
  scene.environmentRotation.set(0.65, 1.2, 0.25);
  const group = new T.Group();
  scene.add(group);
  const silver = new T.MeshStandardMaterial({
    color: 0xc3cde4,
    metalness: 1,
    roughness: 0.16,
  });
  const ink = new T.MeshStandardMaterial({
    color: 0x080c16,
    metalness: 0.6,
    roughness: 0.23,
    envMapIntensity: 0.34,
  });
  const face = new T.MeshStandardMaterial({
    color: 0x08090d,
    metalness: 0.38,
    roughness: 0.32,
    envMapIntensity: 0.15,
  });
  const ceramic = new T.MeshStandardMaterial({
    color: 0xfcfcff,
    metalness: 0.25,
    roughness: 0.21,
  });
  const blue = new T.MeshStandardMaterial({
    color: 0x2359ff,
    metalness: 0.72,
    roughness: 0.22,
    emissive: 0x041771,
  });
  function light(
    x: number,
    y: number,
    z: number,
    color: number,
    power: number,
  ) {
    const lamp = new T.DirectionalLight(color, power);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
  light(-3, 5, 4, 0xffffff, 2.3);
  light(3, -2, 1, 0x649dff, 3);
  light(-3, 2, -3, 0x88b1ff, 4);
  function plate(
    size: number,
    thickness: number,
    radius: number,
    material: T.Material,
    z: number,
  ) {
    const geom = new RoundedBoxGeometry(size, size, thickness, 7, radius);
    const part = new T.Mesh(geom, material);
    part.position.z = z;
    group.add(part);
    return part;
  }
  // Keep a large corner radius independent of the thin, milled edge.
  function slab(
    size: number,
    depth: number,
    r: number,
    mat: T.Material,
    z: number,
    bevel: number,
  ) {
    const s = new T.Shape(),
      a = size / 2;
    s.moveTo(-a + r, -a);
    s.lineTo(a - r, -a);
    s.absarc(a - r, -a + r, r, -Math.PI / 2, 0, false);
    s.lineTo(a, a - r);
    s.absarc(a - r, a - r, r, 0, Math.PI / 2, false);
    s.lineTo(-a + r, a);
    s.absarc(-a + r, a - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(-a, -a + r);
    s.absarc(-a + r, -a + r, r, Math.PI, Math.PI * 1.5, false);
    const part = new T.Mesh(
      new T.ExtrudeGeometry(s, {
        depth,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelSegments: 6,
        curveSegments: 20,
      }),
      mat,
    );
    part.position.z = z;
    group.add(part);
    return part;
  }
  const back = slab(1.9, 0.11, 0.272, ink, -0.18, 0.045);
  const line = slab(1.95, 0.012, 0.29, blue, -0.03, 0.013);
  const frame = slab(1.94, 0.07, 0.29, silver, 0.001, 0.03);
  const lid = slab(1.91, 0.042, 0.273, face, 0.09, 0.029);
  const glyph = [-1, 1].map((sign) => {
    const s = new T.Shape();
    const path = [
      [-0.66, 0.65],
      [-0.124, 0.65],
      [-0.124, 0.28],
      [-0.31, 0.28],
      [-0.31, -0.28],
      [-0.124, -0.28],
      [-0.124, -0.65],
      [-0.66, -0.65],
    ];
    path.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    const part = new T.Mesh(
      new T.ExtrudeGeometry(s, {
        depth: 0.04,
        bevelSegments: 5,
        bevelSize: 0.009,
        bevelThickness: 0.009,
      }),
      ceramic,
    );
    part.rotation.z = sign === 1 ? Math.PI : 0;
    group.add(part);
    return part;
  });
  const enamel = ceramic.clone();
  const core = plate(0.215, 0.07, 0.02, enamel, 0.19);
  // The contact rails sit inside the housing, visible only as it opens.
  const pins = new T.InstancedMesh(
    new RoundedBoxGeometry(0.023, 0.085, 0.046, 2, 0.008),
    silver,
    44,
  );
  const pin = new T.Matrix4();
  for (let n = 0; n < 44; n++) {
    const a = ((n % 11) - 5) * 0.098;
    const b = n % 22 < 11 ? -0.78 : 0.78;
    pin.makeRotationZ(n < 22 ? 0 : Math.PI / 2);
    pin.setPosition(n < 22 ? a : b, n < 22 ? b : a, 0);
    pins.setMatrixAt(n, pin);
  }
  group.add(pins);
  core.scale.y = 2.25;
  let w = 0,
    h = 0;
  function draw(p: Pose, width: number, height: number) {
    if (width !== w || height !== h) {
      w = width;
      h = height;
      renderer.setPixelRatio(
        Math.min(devicePixelRatio, 2, Math.sqrt(3700000 / (w * h))),
      );
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    // The front enamel surface is at z=.225. Project it to precisely the
    // same width as the receding HTML until its ink disappears.
    const focal = h / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const distance = 0.225 + (focal * 0.215) / p.centerWidth;
    camera.position.z =
      0.161 + (distance - 0.161) * Math.pow(0.22 / (distance - 0.161), p.dive);
    const t = p.progress;
    const step = (from: number, to: number) =>
      T.MathUtils.smoothstep(t, from, to);
    // Each part brakes near the socket and seats with a short rebound.
    const lock = (from: number, to: number) =>
      1 -
      step(from, to) -
      0.026 * (step(to - 0.035, to) - step(to, to + 0.032));
    const orbit = step(0.26, 0.52) * (1 - step(0.54, 0.739));
    const latch = step(0.59, 0.637) - step(0.637, 0.701);
    group.rotation.set(
      0.29 * orbit - 0.04 * latch,
      -0.88 * orbit + p.tilt,
      -0.29 * orbit + 0.04 * latch,
      "YXZ",
    );
    const cases = [back, pins, line, frame, lid];
    cases.forEach((part, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const entry = 1 - step(0.165 + i * 0.034, 0.44 + i * 0.036);
      const gap = lock(0.43 + i * 0.029, 0.583 + i * 0.02);
      const z = [-0.18, -0.05, -0.03, 0.001, 0.09][i];
      part.visible = entry < 0.999;
      part.position.set(
        side * entry * 3.15,
        entry * (i - 2) * 0.63,
        z - (1.46 - i * 0.28) * gap,
      );
      part.rotation.set(
        side * 0.48 * entry,
        side * 0.66 * entry,
        side * entry * 0.81,
      );
    });
    glyph.forEach((mesh, i) => {
      const side = i ? 1 : -1;
      const slide = lock(0.33 + i * 0.035, 0.675 + i * 0.021);
      const away = step(0.745, 0.922);
      mesh.visible = t > 0.28;
      mesh.position.set(
        side * (slide * 2.36 + away * 1.73),
        slide * side * 0.72,
        0.164 + 0.25 * (step(0.35, 0.53) - step(0.55, 0.68)) + 0.42 * away,
      );
      mesh.rotation.y = side * (slide * 0.9 + away * 0.78);
      mesh.rotation.z = (i ? Math.PI : 0) + side * (slide * 0.45 + away * 0.2);
    });
    const lift = step(0.74, 0.888);
    core.position.set(0, lift * 1.62, 0.19 + lift * 0.39);
    core.rotation.x = lift * 1.3;
    enamel.emissive.setScalar(1 - step(0.16, 0.34));
    blue.emissive.setRGB(0.012, 0.075, 0.48).multiplyScalar(1 + 3 * latch);
    renderer.render(scene, camera);
  }
  return {
    draw,
    dispose() {
      group.children.forEach((child) => (child as T.Mesh).geometry.dispose());
      pins.dispose();
      [ink, silver, blue, face, ceramic, enamel].forEach((m) => m.dispose());
      env.dispose();
      renderer.dispose();
    },
  };
}
