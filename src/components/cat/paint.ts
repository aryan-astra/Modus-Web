import { drawCat } from "./midnight";
import { drawDuck } from "./duck";
import type { CursorPose } from "./motion";

export type Pet = "cat" | "duck";
const width = 88, height = 80, feet = 61;
const { PI, sin, cos } = Math;

// Build the rim from the whole silhouette. Outlining individual limbs
// separately would leave seams when the cat turns or folds its paws.
export function createPainter(canvas: HTMLCanvasElement) {
  const stamp = document.createElement("canvas");
  const scale = Math.min(3, Math.max(2, Math.ceil(devicePixelRatio)));
  canvas.width = stamp.width = width * scale;
  canvas.height = stamp.height = height * scale;
  const c = canvas.getContext("2d")!;
  const sprite = stamp.getContext("2d")!;
  sprite.scale(scale, scale);
  c.scale(scale, scale);

  return (pet: Pet, p: CursorPose, size: number) => {
    c.clearRect(0, 0, width, height);
    sprite.clearRect(0, 0, width, height);
    sprite.save();
    sprite.translate(width / 2, feet);
    sprite.scale(size, size);
    const tumble = p.dizzy ? Math.min(1, (2.6 - p.dizzy) / .72) : 0;
    const fall = tumble && p.dizzy > .36 ? tumble * PI : 0;
    sprite.translate(0, -12);
    sprite.rotate(p.spin + fall);
    sprite.translate(0, 12);
    const spin = PI * 2 * (tumble + (p.purr ? Math.sin(p.purr * PI) * .12 : 0));
    if (pet === "duck") {
      const tuck = 1 - .22 * p.curl;
      sprite.scale(tuck, tuck);
      drawDuck(sprite, p);
    } else {
      drawCat(sprite, spin ? { ...p, facing: p.facing + spin } : p);
    }
    sprite.restore();

    c.save();
    const border = size * 1.05;
    for (let i = 0; i < 8; i++) {
      c.drawImage(stamp, cos(i * PI / 4) * border, sin(i * PI / 4) * border, width, height);
    }
    c.globalCompositeOperation = "source-in";
    c.fillStyle = "#fffcf6";
    c.fillRect(0, 0, width, height);
    c.restore();
    c.drawImage(stamp, 0, 0, width, height);
    c.save();
    c.globalCompositeOperation = "destination-over";
    c.translate(width / 2, feet + 1);
    c.scale(17 * size, 4 * size);
    const shade = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, "#0006");
    shade.addColorStop(1, "#0000");
    c.fillStyle = shade;
    c.fillRect(-1, -1, 2, 2);
    c.restore();

    if (p.sleep > .8 || p.purr || p.dizzy > .3) {
      c.save();
      c.translate(width / 2, feet);
      c.scale(size, size);
      c.textAlign = "center";
      if (p.sleep > .8) {
        for (let i = 0; i < 2; i++) {
          const age = (p.time * .46 + i / 2) % 1;
          c.globalAlpha = sin(PI * age);
          c.fillStyle = "#badaff";
          c.font = `bold ${8 + age * 4}px sans-serif`;
          c.fillText("z", 11 + 6 * age, -22 - 17 * age);
        }
      } else {
        c.fillStyle = p.purr ? "#ff94b9" : "#ffda78";
        c.font = "bold 10px sans-serif";
        for (let i = -1; i <= 1; i++) {
          const t = p.time * 6 + i * 2 * PI / 3;
          c.fillText(p.purr ? "♥" : "✦", 14 * cos(t), -39 + sin(t) * 3);
        }
      }
      c.restore();
    }
  };
}
