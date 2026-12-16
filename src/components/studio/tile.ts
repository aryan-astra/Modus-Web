import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { engrave } from "./circuit";

export type Pose = {
  progress: number;
  centerWidth: number;
  tilt: number;
  dive: number;
};

const centerStrokeWidth = 0.215;
const centerStrokeFront = 0.23;
const faceFront = 0.16;
const lockAt = 0.714;
const exitAt = 0.824;

// Corner coordinates, signed bank, first appearance and contact. Each new
// launch waits for a slot in the three-layer procession, not the entire stack.
const routes = [
  { x: -1, y: 1, bank: 0.86, start: 0.163, land: 0.292 },
  { x: 1, y: -1, bank: -0.94, start: 0.176, land: 0.346 },
  { x: 1, y: 1, bank: 1.17, start: 0.201, land: 0.394 },
  { x: -1, y: -1, bank: -1.25, start: 0.292, land: 0.444 },
  { x: -1, y: 1, bank: 0.93, start: 0.346, land: 0.499 },
  { x: 1, y: -1, bank: 1.23, start: 0.394, land: 0.541 },
  { x: 1, y: 1, bank: -0.98, start: 0.444, land: 0.593 },
  { x: -1, y: -1, bank: 0.87, start: 0.499, land: 0.65 },
];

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


// The last part of the travel accelerates toward contact. The rebound drops
// back to zero on the same side of the mating surface.
function magneticGap(progress: number, from: number, to: number) {
  if (progress < to) {
    const travel = T.MathUtils.clamp((progress - from) / (to - from), 0, 1);
    return 1 - travel * travel * (0.5 + travel * 0.5);
  }
  const rebound = T.MathUtils.clamp((progress - to) / 0.016, 0, 1);
  return 0.095 * (1 - rebound) * Math.sin(Math.PI * rebound) ** 2;
}

// Give input and scroll painting a turn between the studio lighting and
// each pair of engraved plates, especially on slower phones.
const yieldFrame = () => new Promise<void>((done) => requestAnimationFrame(() => done()));
export async function buildTile(canvas: HTMLCanvasElement) {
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
  await yieldFrame();
  const studio = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  // Broad studio reflections need fewer samples than the sharp circuit mask.
  const compact = Math.min(canvas.clientWidth, canvas.clientHeight) < 600;
  const env = pmrem.fromScene(studio, 0.04, 0.1, 100, {
    size: compact ? 128 : 256,
  });
  pmrem.dispose();
  studio.dispose();
  scene.environment = env.texture;
  scene.environmentRotation.set(0.65, 1.2, 0.25);

  const assembly = new T.Group();
  const layers: T.Group[] = [];
  const circuits: ReturnType<typeof engrave>[] = [];
  const brackets = new T.Group();
  assembly.add(brackets);
  scene.add(assembly);

  const alloy = new T.MeshStandardMaterial({
    color: 0x96a5be,
    metalness: 0.92,
    roughness: 0.29,
  });
  const graphite = new T.MeshStandardMaterial({
    color: 0x0d1421,
    metalness: 0.64,
    roughness: 0.42,
    envMapIntensity: 0.6,
  });
  const face = new T.MeshStandardMaterial({
    color: 0x07080a,
    metalness: 0.48,
    roughness: 0.36,
    envMapIntensity: 0.085,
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

  // Layer centres are calculated from the finished front surface, including
  // both bevels. Neighbouring layers touch without intersecting.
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
        bevelSegments: compact ? 3 : 4,
        curveSegments: compact ? 7 : 10,
      }),
      material,
    );
    // Keep the sides, bevels and back flat and free of wraparound engraving.
    const { normal, uv } = part.geometry.attributes;
    for (let i = 0; i < uv.count; i++) {
      if (normal.getZ(i) < 0.999) uv.setXY(i, -1, -1);
    }
    part.position.z = z;
    parent.add(part);
  }
  const cobalt = seam.clone();
  cobalt.color.setHex(0x255be7);
  cobalt.emissiveIntensity = 0.54;
  const designs = [
    // Depth, width, finish and aperture.
    [0.11, 1.97, face, 0],
    [0.055, 1.99, alloy, 1.52],
    [0.074, 1.94, cobalt, 0],
    [0.067, 1.99, graphite, 1.45],
    [0.048, 1.93, alloy, 0],
    [0.041, 1.96, seam, 1.62],
    [0.072, 2, alloy, 1.68],
    [0.084, 1.95, face, 0],
  ] as const;
  let bottom = faceFront - designs.reduce((sum, [depth]) => sum + depth, 0);
  for (const [depth, width, material, opening] of designs) {
    if (layers.length % 2 === 0) await yieldFrame();
    const layer = new T.Group();
    const bevel = Math.min(depth * 0.265, 0.022);
    const circuit = engrave(material, layers.length, opening);
    circuits.push(circuit);
    slab(
      layer,
      width - 2 * bevel,
      depth - 2 * bevel,
      width * 0.158 - bevel,
      circuit.metal,
      bottom + bevel,
      bevel,
      opening,
    );
    assembly.add(layer);
    layers.push(layer);
    bottom += depth;
  }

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
      cells: { value: 72 },
      energy: { value: 0 },
      pitch: { value: 11 },
      seconds: { value: 0 },
      visibility: { value: 0 },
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
      uniform float cells;
      uniform float pitch;
      uniform float seconds;
      uniform float visibility;
      varying vec2 frameUv;

      // Keep each cell's timing stable as the viewport changes.
      vec3 seed(vec2 cell) {
        vec3 p = fract(cell.xyx * vec3(.1031, .1030, .0973));
        p += dot(p, p.yxz + 33.33);
        return fract((p.xxy + p.yzz) * p.zyx);
      }

      void main() {
        vec2 grid = (frameUv - 0.5) * frameRatio * cells;
        vec2 cell = floor(grid) + 0.5;
        vec3 random = seed(cell);
        float activated = 0.0;
        float wave = 0.0;
        if (expansion > 0.0) {
          float reach = length(frameRatio) * 0.5;
          float age = mix(0.10, reach + 0.36, expansion) - length(cell) / cells + 0.09 * random.z;
          activated = smoothstep(0., 0.075, age);
          wave = energy * activated * (1.0 - smoothstep(0.08, 0.36, age));
        }

        // The front consumes the idle square. Only blue light trails behind it.
        float phase = seconds / (8.0 + 5.0 * random.x) + random.y;
        float opacity = 0.058 + 0.013 * cos(6.2831853 * phase);
        vec2 edge = abs(grid - cell);
        float halfSize = mix(1.1 / pitch, 0.43, wave);
        float aa = 0.48 / pitch;
        float shape = 1.0 - smoothstep(halfSize-aa, halfSize+aa, max(edge.x, edge.y));
        vec3 blue = mix(vec3(0.12,0.32,0.95), vec3(0.63,0.85,1.), random.z * wave);
        vec3 ink = mix(vec3(1.), blue, smoothstep(0.,0.5,activated));
        float alpha = opacity * (1.0 - activated) + (0.21 + 0.54 * random.z) * wave;
        gl_FragColor = vec4(ink, shape * alpha * visibility);
      }
    `,
  });
  const backdrop = new T.Mesh(pulseGeometry, pulse);
  backdrop.frustumCulled = false;
  scene.add(backdrop);

  const lateral = new T.Vector3();
  const inverse = new T.Quaternion();
  const eye = new T.Vector3();
  const ray = new T.Vector3();
  let w = 0;
  let h = 0;
  // null until the plates lock. Keep the completed wave spent until they separate.
  let pulseStart: number | null = null;
  let frame = 0;
  let timer = 0;
  function stopClock() {
    window.clearTimeout(timer);
    cancelAnimationFrame(frame);
    timer = frame = 0;
  }
  function paint() {
    stopClock();
    if (document.hidden || !w) return;
    const now = performance.now();
    const expansion = pulseStart === null ? 0 : Math.min(1, (now - pulseStart) / 1640);
    backdrop.visible = pulse.uniforms.visibility.value > 0 && expansion < 1;
    pulse.uniforms.seconds.value = now / 1000;
    pulse.uniforms.expansion.value = expansion;
    pulse.uniforms.energy.value =
      T.MathUtils.smoothstep(expansion, 0, 0.1) *
      (1 - T.MathUtils.smoothstep(expansion, 0.87, 1));
    circuits[5].metal.emissiveIntensity = 0.2 + 0.42 * pulse.uniforms.energy.value;
    renderer.render(scene, camera);
    // Scroll drives its own frames. Only the lock wave needs full speed at rest.
    if (!backdrop.visible) return;
    if (pulseStart === null) timer = window.setTimeout(paint, 160);
    else frame = requestAnimationFrame(paint);
  }
  document.addEventListener("visibilitychange", paint);

  function draw(p: Pose, width: number, height: number) {
    if (width !== w || height !== h) {
      w = width;
      h = height;
      renderer.setPixelRatio(
        Math.min(devicePixelRatio, compact ? 1.75 : 2, Math.sqrt(2700000 / (w * h))),
      );
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const span = Math.min(w, h);
      pulse.uniforms.cells.value = Math.min(86, Math.max(38, span / 11));
      pulse.uniforms.pitch.value = span / pulse.uniforms.cells.value;
      pulse.uniforms.frameRatio.value.set(w / span, h / span);
    }
    const t = p.progress;
    const step = (from: number, to: number) =>
      T.MathUtils.smoothstep(t, from, to);
    // The white stroke rises above the entire flight path. Follow it with
    // the camera until the last ink of the directory has faded.
    const clearance = 0.58 * step(0.12, 0.208) * (1 - step(0.58, 0.71));
    const focal = h / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const distance =
      centerStrokeFront +
      (focal * centerStrokeWidth) / p.centerWidth +
      clearance * (1 - step(0.212, 0.296));
    camera.position.z =
      0.161 + (distance - 0.161) * Math.pow(0.22 / (distance - 0.161), p.dive);

    const orbit = step(0.18, 0.33) * (1 - step(0.626, lockAt));
    const pan = Math.cos((t - 0.31) * 18);
    const settle = step(lockAt, 0.725) - step(0.725, 0.755);
    assembly.rotation.set(
      (0.49 - 0.1 * pan) * orbit + 0.025 * settle,
      -0.42 * orbit * pan + p.tilt,
      -0.13 * orbit * Math.sin((t - 0.19) * 18) - 0.013 * settle,
      "YXZ",
    );

    // Project the corner paths onto the rotating stack. A phone and a wide
    // monitor see the same arc even though their frustums differ.
    inverse.copy(assembly.quaternion).invert();
    eye.copy(camera.position).applyQuaternion(inverse);
    lateral.set(1, 0, 0).applyQuaternion(assembly.quaternion);
    const halfWidth = w / (2 * focal);
    const halfHeight = h / (2 * focal);
    function sideOffset(side: number, travel: number) {
      const edge =
        halfWidth * camera.position.z + 1.75 * Math.hypot(1, halfWidth);
      const perspective = lateral.x + side * halfWidth * lateral.z * travel;
      return (side * travel * edge) / Math.max(0.22, perspective);
    }
    let air = 0;
    layers.forEach((layer, index) => {
      const { x, y, bank, start, land } = routes[index];
      // The face has no following plate. Clear its lock symbol as it slips
      // under the white stroke, before the brackets close around it.
      const cover = routes[index + 1]?.land ?? land;
      circuits[index].setDepth(1 - step(cover - 0.043, cover - 0.014));
      layer.visible = t > start;
      if (!layer.visible) return;

      // Each banked corner needs up to 0.08 units on either side. Accumulate
      // the clearances so the last few degrees unwind before magnetic contact.
      const gap =
        0.7 * (1 - step(land - 0.082, land)) +
        0.3 * magneticGap(t, land - 0.023, land);
      air += 0.193 * gap;
      const travel = T.MathUtils.clamp(
        (t - start) / (land - start - 0.012),
        0,
        1,
      );
      const entry = 1 - Math.sin((Math.min(1, travel / 0.47) * Math.PI) / 2);
      const glide = 1 - T.MathUtils.smoothstep(travel, 0.34, 1);
      const curve = Math.sin(Math.PI * travel) * bank;
      const overscan = 1.62 / (camera.position.z - air);
      const sx =
        x * (0.64 + entry * (0.44 + overscan / halfWidth)) + y * curve * 0.16;
      const sy =
        y * (0.45 + entry * (0.61 + overscan / halfHeight)) - x * curve * 0.21;
      ray.set(sx * halfWidth, sy * halfHeight, -1).applyQuaternion(inverse);
      const distance = (eye.z - air) / Math.max(0.22, -ray.z);
      layer.position.set(
        (eye.x + distance * ray.x) * glide,
        (eye.y + distance * ray.y) * glide,
        air,
      );
      const bankAngle = gap * 0.08 * Math.sin(2 * Math.PI * travel);
      layer.rotation.set(
        index % 2 ? bankAngle : 0,
        index % 2 ? 0 : bankAngle,
        bank * glide * (0.91 - travel + 0.16 * Math.cos(2 * Math.PI * travel)),
        "ZXY",
      );
    });

    const markTravel = 1 - step(0.637, 0.697);
    brackets.visible = t > 0.637 && t < 0.94;
    brackets.position.z = 0.26 * magneticGap(t, 0.695, lockAt);
    glyphs.forEach((mesh, index) => {
      const side = index === 0 ? -1 : 1;
      const depart = step(exitAt + index * 0.01, 0.898 + index * 0.014);
      mesh.position.set(
        sideOffset(side, markTravel) + side * 1.53 * depart,
        side * (0.38 * markTravel + 0.18 * depart),
        faceFront + 0.009 + 0.27 * depart,
      );
      mesh.rotation.set(
        0,
        side * 0.51 * depart,
        (index === 0 ? 0 : Math.PI) + side * (0.5 * markTravel + 0.25 * depart),
      );
    });

    const lift = step(exitAt + 0.01, 0.886);
    core.visible = t < 0.93;
    core.position.set(0, 1.25 * lift, 0.195 + 0.34 * lift + clearance);
    core.rotation.x = 0.93 * lift;
    enamel.emissive.setScalar(1 - step(0.16, 0.34));

    pulse.uniforms.visibility.value = step(0.085, 0.22) * (1 - step(0.84, 0.93));
    if (t < lockAt - 0.025) pulseStart = null;
    if (pulseStart === null && t >= lockAt) {
      pulseStart = t < exitAt ? performance.now() : -Infinity;
    }
    paint();
  }
  return {
    draw,
    suspend() {
      pulse.uniforms.visibility.value = 0;
      backdrop.visible = false;
      stopClock();
    },
    dispose() {
      document.removeEventListener("visibilitychange", paint);
      stopClock();
      for (const parent of layers) {
        (parent.children[0] as T.Mesh).geometry.dispose();
      }
      for (const circuit of circuits) circuit.dispose();
      bracketGeometry.dispose();
      centerGeometry.dispose();
      pulseGeometry.dispose();
      [alloy, graphite, face, ceramic, seam, cobalt, enamel, pulse].forEach(
        (material) => material.dispose(),
      );
      env.dispose();
      renderer.dispose();
    },
  };
}
