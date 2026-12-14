import * as T from "three";

// A white surface with progressively darker cuts. These values are heights,
// never colours painted over the metal. The same mask drives the cut finish.
function heightField(index: number, opening: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const pen = context;
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.translate(256, 256);
  pen.lineJoin = pen.lineCap = "round";
  const trace = "#646464";
  const signal = "#191919";
  const ink = "#090909";

  function path(points: number[], color: string, weight = 2) {
    pen.beginPath();
    pen.strokeStyle = color;
    pen.lineWidth = weight;
    pen.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2)
      pen.lineTo(points[i], points[i + 1]);
    pen.stroke();
  }
  function via(x: number, y: number, size = 6) {
    pen.beginPath();
    pen.arc(x, y, size, 0, 2 * Math.PI);
    pen.fillStyle = ink;
    pen.fill();
    pen.lineWidth = 2;
    pen.strokeStyle = "#898989";
    pen.stroke();
  }

  // The rings have through-holes. Route only within their narrow edge rails.
  const inner = Math.max(189, opening * 128 + 10);
  for (let arm = 0; arm < 4; arm++) {
    pen.rotate(Math.PI / 2);
    const shift = ((index + arm) % 4) * 20 - 30;
    const outer = 231;
    path(
      [
        -147,
        inner,
        shift - 44,
        inner,
        shift - 44 + (outer - inner),
        outer,
        150,
        outer,
      ],
      trace,
      3,
    );
    path(
      [shift + 10, inner, 117, inner, 129, inner + 9, 155, inner + 9],
      signal,
      2,
    );
    via(-147, inner, 4);
    via(150, outer, 4);
    via(155, inner + 9, 4);
    for (let i = 0; i < 7; i++) {
      pen.fillStyle = i === (arm + index) % 7 ? "#777777" : signal;
      pen.fillRect(-132 + i * 10, outer - 6, 6, 9);
    }
    if (opening) continue;

    for (let i = 0; i < 7; i++) {
      const start = -65 + i * 16;
      const end = start + ((index + arm) % 2 ? 31 : -31);
      const elbow = 115 + i * 5;
      const stop = 175 - ((arm + i + index) % 4) * 7;
      path(
        [start, 88, start, elbow, end, elbow + 20, end, stop],
        i === 2 ? signal : trace,
        i === 2 ? 3.4 : 2.25,
      );
      via(end, stop, 3.6);
    }
    path([104, 94, 151, 94, 174, 71, 174, -42], trace);
    path([104, 104, 155, 104, 184, 75, 184, 49], trace);
    via(174, -42);
    via(184, 49);
  }

  if (!opening) {
    // Four solid boards: incoming replies, reported usage, export and local
    // privacy. The top board's etch disappears under the final black finish.
    pen.strokeStyle = signal;
    pen.lineWidth = 10;
    if (index === 0) {
      path(
        [-64, 0, -34, 0, -17, -42, 7, 48, 27, -21, 40, 0, 64, 0],
        "#141414",
        8,
      );
    } else if (index === 2) {
      for (let i = 0; i < 3; i++) {
        pen.beginPath();
        pen.strokeStyle = [signal, "#363636", trace][i];
        pen.arc(0, 0, 56 - i * 17, -Math.PI / 2, Math.PI * (1.21 - i * 0.42));
        pen.stroke();
      }
    } else if (index === 4) {
      pen.beginPath();
      pen.roundRect(-39, -52, 78, 104, 9);
      pen.stroke();
      for (const y of [-23, 0, 23])
        path([-17, y, y === 23 ? 2 : 17, y], "#333333", 6);
    } else {
      pen.beginPath();
      pen.arc(0, -24, 26, Math.PI, 0);
      pen.lineTo(26, -9);
      pen.moveTo(-26, -24);
      pen.lineTo(-26, -9);
      pen.roundRect(-41, -9, 82, 60, 12);
      pen.stroke();
      path([0, 14, 0, 28], "#333333", 9);
    }
  }
  const map = new T.CanvasTexture(canvas);
  // The cap UVs from ExtrudeGeometry are in model space, centred at zero.
  map.repeat.set(0.5, 0.5);
  map.offset.set(0.5, 0.5);
  map.anisotropy = 2;
  return map;
}

export function engrave(
  finish: T.MeshStandardMaterial,
  index: number,
  opening: number,
) {
  const metal = finish.clone();
  metal.bumpMap = heightField(index, opening);
  metal.bumpScale = 1.12;
  const depth = { value: 1 };
  // A polished cut catches the environment along its bevel. Keep the floor
  // darker on silver, where bare metal would otherwise wash out the relief.
  const silver = index === 1 || index === 4 || index === 6;
  const inset = new T.Color(silver ? 0x1a2738 : 0x6686aa);
  if (metal.bumpMap) {
    metal.onBeforeCompile = (shader) => {
      shader.uniforms.cutDepth = depth;
      shader.uniforms.cutFinish = { value: inset };
      shader.fragmentShader =
        "uniform float cutDepth; uniform vec3 cutFinish;\n" +
        shader.fragmentShader.replace(
          "#include <metalnessmap_fragment>",
          `#include <metalnessmap_fragment>
          float cut = (1.0 - texture2D(bumpMap, vBumpMapUv).r) * cutDepth;
          diffuseColor.rgb = mix(diffuseColor.rgb, cutFinish, cut * 0.84);
          roughnessFactor = mix(roughnessFactor, 0.33, cut);
          metalnessFactor = mix(metalnessFactor, 0.74, cut);
          totalEmissiveRadiance *= 1.0 - cut;`,
        );
    };
    metal.customProgramCacheKey = () => "engraved-plate";
  }
  return {
    metal,
    setDepth(value: number) {
      depth.value = value;
      metal.bumpScale = value * 1.12;
    },
    dispose() {
      metal.bumpMap?.dispose();
      metal.dispose();
    },
  };
}
