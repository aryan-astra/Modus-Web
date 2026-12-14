import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export type Pose = {
  x: number;
  y: number;
  size: number;
  yaw: number;
  pitch: number;
  roll: number;
  open: number;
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
  slab(1.91, 0.042, 0.273, face, 0.09, 0.029);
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
    const distance = h / (Math.tan((camera.fov * Math.PI) / 360) * p.size);
    // Constant ratios of distance give a steady apparent speed near the lens.
    camera.position.z = distance * Math.pow(0.56 / distance, p.dive);
    // Shift the optical centre instead of skewing the model on wide screens.
    camera.setViewOffset(w, h, w / 2 - p.x, h / 2 - p.y, w, h);
    group.rotation.set(p.pitch, p.yaw, p.roll, "YXZ");
    back.position.z = -0.18 - p.open * 1.04;
    pins.position.z = -0.05 - p.open * 0.81;
    line.position.z = -0.03 - p.open * 0.63;
    frame.position.z = 0.001 - p.open * 0.31;
    glyph.forEach((mesh, i) => {
      mesh.position.set(
        (i ? 1 : -1) * (0.22 * p.open + 0.95 * p.dive),
        0,
        0.164 + 0.47 * p.open,
      );
    });
    core.position.set(0, p.dive * 1.7, 0.19 + 0.75 * p.open);
    enamel.color
      .copy(ceramic.color)
      .lerp(blue.color, T.MathUtils.smoothstep(p.open, 0, 0.65));
    enamel.emissive.copy(blue.emissive).multiplyScalar(p.open);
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
