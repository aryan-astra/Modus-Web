import * as T from "three";

// A shallow printed overlay on each machined surface. One texture upload per
// layer keeps all the routing, vias and symbols out of the frame loop.
export function printCircuit(index: number, opening: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const pen = context;
  pen.translate(256, 256);
  pen.lineJoin = pen.lineCap = "round";
  const bright = index === 1 || index === 4 || index === 6;
  const trace = bright ? "#192e55" : "#87baff";
  const signal = bright ? "#1443d1" : "#eef8ff";
  const ink = "#0f1c35";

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
    pen.strokeStyle = "#bddeff";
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
      pen.fillStyle = i === (arm + index) % 7 ? "#77ddff" : signal;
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
        i === 2 ? 3 : 1.8,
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
    pen.beginPath();
    pen.roundRect(-89, -89, 178, 178, 22);
    pen.fillStyle = ink;
    pen.fill();
    pen.strokeStyle = "#8ec4ff";
    pen.lineWidth = 3;
    pen.stroke();
    pen.strokeStyle = "#ecf6ff";
    pen.lineWidth = 9;
    if (index === 0) {
      path(
        [-64, 0, -34, 0, -17, -42, 7, 48, 27, -21, 40, 0, 64, 0],
        "#ceefff",
        8,
      );
    } else if (index === 2) {
      for (let i = 0; i < 3; i++) {
        pen.beginPath();
        pen.strokeStyle = ["#f5fcff", "#8bd9ff", "#5080ff"][i];
        pen.arc(0, 0, 56 - i * 17, -Math.PI / 2, Math.PI * (1.21 - i * 0.42));
        pen.stroke();
      }
    } else if (index === 4) {
      pen.beginPath();
      pen.roundRect(-39, -52, 78, 104, 9);
      pen.stroke();
      for (const y of [-23, 0, 23])
        path([-17, y, y === 23 ? 2 : 17, y], "#aaddff", 6);
    } else {
      pen.beginPath();
      pen.arc(0, -24, 26, Math.PI, 0);
      pen.lineTo(26, -9);
      pen.moveTo(-26, -24);
      pen.lineTo(-26, -9);
      pen.roundRect(-41, -9, 82, 60, 12);
      pen.stroke();
      path([0, 14, 0, 28], "#aaddff", 9);
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
