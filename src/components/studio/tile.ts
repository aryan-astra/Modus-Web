import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export type Pose = {
  progress: number;
  centerWidth: number;
  tilt: number;
  dive: number;
};

const centerStrokeWidth = 0.215;
const centerStrokeFront = 0.225;
const faceFront = 0.16;
const lockAt = 0.65;
const exitAt = 0.79;

function roundedPath(path: T.Path, size: number, radius: number) {
  const edge = size / 2;
  path.moveTo(-edge + radius, -edge);
  path.absarc(edge - radius, -edge + radius, radius, -Math.PI / 2, 0, false);
  path.absarc(edge - radius, edge - radius, radius, 0, Math.PI / 2, false);
  path.absarc(
    -edge + radius,
    edge - radius,
    radius,
    Math.PI / 2,
    Math.PI,
    false,
  );
  path.absarc(
    -edge + radius,
    -edge + radius,
    radius,
    Math.PI,
    Math.PI * 1.5,
    false,
  );
  path.closePath();
}

function brushedTexture() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  let seed = 41;
  const noise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let y = 0; y < size; y++) {
    const grain = 104 + 46 * noise();
    for (let x = 0; x < size; x++) {
      const index = (y * size + x) * 4;
      const shade = grain + 19 * noise();
      data[index] = data[index + 1] = data[index + 2] = shade;
      data[index + 3] = 255;
    }
  }
  const texture = new T.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

// The last part of the travel accelerates toward contact. The rebound drops
// back to zero on the same side of the mating surface.
function magneticGap(progress: number, from: number, to: number) {
  if (progress < to) {
    const travel = T.MathUtils.clamp((progress - from) / (to - from), 0, 1);
    return 1 - travel * travel * (0.5 + travel * 0.5);
  }
  const rebound = T.MathUtils.clamp((progress - to) / 0.03, 0, 1);
  return 0.095 * (1 - rebound) * Math.sin(Math.PI * rebound) ** 2;
}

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
  const env = pmrem.fromScene(studio, 0.04);
  pmrem.dispose();
  studio.dispose();
  scene.environment = env.texture;
  scene.environmentRotation.set(0.65, 1.2, 0.25);

  const assembly = new T.Group();
  const chassis = new T.Group();
  const lid = new T.Group();
  const brackets = new T.Group();
  assembly.add(chassis, lid, brackets);
  scene.add(assembly);

  const grain = brushedTexture();
  const alloy = new T.MeshStandardMaterial({
    color: 0x96a5be,
    metalness: 0.92,
    roughness: 0.29,
    bumpMap: grain,
    bumpScale: 0.021,
  });
  const graphite = new T.MeshStandardMaterial({
    color: 0x0d1421,
    metalness: 0.64,
    roughness: 0.42,
    envMapIntensity: 0.6,
  });
  const face = new T.MeshStandardMaterial({
    color: 0x0d0f15,
    metalness: 0.2,
    roughness: 0.41,
    envMapIntensity: 0.16,
    bumpMap: grain,
    bumpScale: 0.01,
  });
  const ceramic = new T.MeshStandardMaterial({
    color: 0xfcfdff,
    metalness: 0.05,
    roughness: 0.27,
    envMapIntensity: 0.6,
  });
  const seam = new T.MeshStandardMaterial({
    color: 0x203c78,
    metalness: 0.7,
    roughness: 0.31,
    emissive: 0x163fa2,
    emissiveIntensity: 0.2,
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
  light(-3, 5, 4, 0xfff5ed, 2.35);
  light(3, -2, 2, 0xb1ceff, 1.25);
  light(-3, 2, -3, 0x81aaff, 2.7);

  // The perimeter bands and dark recess are permanently attached to the chassis.
  function slab(
    parent: T.Group,
    size: number,
    depth: number,
    radius: number,
    material: T.Material,
    z: number,
    bevel: number,
    opening = 0,
  ) {
    const outline = new T.Shape();
    roundedPath(outline, size, radius);
    if (opening) {
      const hole = new T.Path();
      roundedPath(hole, opening, radius - (size - opening) / 2);
      outline.holes.push(hole);
    }
    const part = new T.Mesh(
      new T.ExtrudeGeometry(outline, {
        depth,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelSegments: 4,
        curveSegments: 10,
      }),
      material,
    );
    part.position.z = z;
    parent.add(part);
  }
  slab(chassis, 1.916, 0.109, 0.274, graphite, -0.196, 0.034);
  slab(chassis, 1.972, 0.015, 0.301, seam, -0.063, 0.009, 1.744);
  slab(chassis, 1.932, 0.084, 0.281, alloy, -0.045, 0.026, 1.746);
  slab(lid, 1.89, 0.049, 0.265, face, 0.087, 0.024);

  const shape = new T.Shape();
  shape.moveTo(-0.66, 0.65);
  shape.lineTo(-0.125, 0.65);
  shape.lineTo(-0.125, 0.282);
  shape.lineTo(-0.327, 0.282);
  shape.lineTo(-0.327, -0.282);
  shape.lineTo(-0.125, -0.282);
  shape.lineTo(-0.125, -0.65);
  shape.lineTo(-0.66, -0.65);
  shape.closePath();
  const bracketGeometry = new T.ExtrudeGeometry(shape, {
    depth: 0.047,
    bevelSegments: 4,
    bevelSize: 0.009,
    bevelThickness: 0.009,
  });
  const glyphs = [-1, 1].map((side) => {
    const part = new T.Mesh(bracketGeometry, ceramic);
    part.position.z = faceFront + 0.009;
    part.rotation.z = side === 1 ? Math.PI : 0;
    brackets.add(part);
    return part;
  });
  const enamel = ceramic.clone();
  const centerGeometry = new RoundedBoxGeometry(
    centerStrokeWidth,
    0.484,
    0.07,
    5,
    0.012,
  );
  const core = new T.Mesh(centerGeometry, enamel);
  assembly.add(core);

  const pulseGeometry = new T.PlaneGeometry(2, 2);
  const pulse = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      frameRatio: { value: new T.Vector2(1, 1) },
      expansion: { value: 0 },
      energy: { value: 0 },
    },
    vertexShader: `
      varying vec2 frameUv;

      void main() {
        frameUv = uv;
        gl_Position = vec4(position.xy, 1.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec2 frameRatio;
      uniform float expansion;
      uniform float energy;
      varying vec2 frameUv;

      void main() {
        float distanceFromCenter = length((frameUv - 0.5) * frameRatio);
        float radius = mix(0.22, 0.86, expansion);
        float halo = 1.0 - smoothstep(0.1, 0.59, distanceFromCenter);
        float wave = 1.0 - smoothstep(0.014, 0.09, abs(distanceFromCenter - radius));
        float alpha = halo * 0.30 + wave * 0.25 * (1.0 - expansion);
        gl_FragColor = vec4(0.21, 0.39, 0.88, alpha * energy);
      }
    `,
  });
  const backdrop = new T.Mesh(pulseGeometry, pulse);
  backdrop.frustumCulled = false;
  scene.add(backdrop);

  let w = 0;
  let h = 0;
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
      const span = Math.min(w, h);
      pulse.uniforms.frameRatio.value.set(w / span, h / span);
    }
    // Match the white stroke to the receding HTML until the directory ink fades.
    const focal = h / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const distance =
      centerStrokeFront + (focal * centerStrokeWidth) / p.centerWidth;
    camera.position.z =
      0.161 + (distance - 0.161) * Math.pow(0.22 / (distance - 0.161), p.dive);

    const t = p.progress;
    const step = (from: number, to: number) => T.MathUtils.smoothstep(t, from, to);
    const orbit = step(0.26, 0.45) * (1 - step(0.53, 0.69));
    const settle = step(lockAt, 0.661) - step(0.661, 0.697);
    assembly.rotation.set(
      0.23 * orbit + 0.018 * settle,
      -0.47 * orbit + p.tilt,
      -0.13 * orbit - 0.012 * settle,
      "YXZ",
    );

    const bodyTravel = 1 - step(0.255, 0.471);
    chassis.visible = t > 0.255;
    chassis.position.set(
      -2.18 * bodyTravel,
      -0.68 * bodyTravel,
      -1.22 * bodyTravel,
    );
    chassis.rotation.set(0.22 * bodyTravel, 0.84 * bodyTravel, 0.58 * bodyTravel);

    const lidTravel = 1 - step(0.387, 0.519);
    const lidGap = magneticGap(t, 0.489, 0.572);
    lid.visible = t > 0.387;
    lid.position.set(
      1.86 * lidTravel,
      0.8 * lidTravel,
      0.58 * lidGap - 0.58 * lidTravel,
    );
    lid.rotation.set(-0.54 * lidTravel, -0.65 * lidTravel, -0.42 * lidTravel);

    const markTravel = 1 - step(0.493, 0.601);
    brackets.visible = t > 0.493 && t < 0.93;
    brackets.position.set(
      -0.32 * markTravel,
      1.67 * markTravel,
      0.48 * magneticGap(t, 0.591, lockAt) - 0.55 * markTravel,
    );
    brackets.rotation.set(0.79 * markTravel, 0.34 * markTravel, 0.23 * markTravel);
    glyphs.forEach((mesh, index) => {
      const side = index === 0 ? -1 : 1;
      const depart = step(exitAt + index * 0.01, 0.898 + index * 0.014);
      mesh.position.set(
        side * 1.53 * depart,
        side * 0.18 * depart,
        faceFront + 0.009 + 0.27 * depart,
      );
      mesh.rotation.set(
        0,
        side * 0.51 * depart,
        (index === 0 ? 0 : Math.PI) + side * 0.25 * depart,
      );
    });

    const lift = step(exitAt + 0.01, 0.886);
    core.visible = t < 0.93;
    core.position.set(0, 1.25 * lift, 0.19 + 0.34 * lift);
    core.rotation.x = 0.93 * lift;
    enamel.emissive.setScalar(1 - step(0.16, 0.34));

    const energy = step(lockAt - 0.007, 0.685) * (1 - step(0.732, 0.82));
    backdrop.visible = energy > 0;
    pulse.uniforms.expansion.value = step(lockAt, 0.813);
    pulse.uniforms.energy.value = energy;
    seam.emissiveIntensity = 0.2 + 0.42 * energy;
    renderer.render(scene, camera);
  }
  return {
    draw,
    dispose() {
      for (const parent of [chassis, lid]) {
        parent.children.forEach((child) => (child as T.Mesh).geometry.dispose());
      }
      bracketGeometry.dispose();
      centerGeometry.dispose();
      pulseGeometry.dispose();
      [alloy, graphite, face, ceramic, seam, enamel, pulse].forEach((material) =>
        material.dispose(),
      );
      grain.dispose();
      env.dispose();
      renderer.dispose();
    },
  };
}
