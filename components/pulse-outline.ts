// The W of scripts/pulse-studio.py as plain lines. The loading screen draws it
// through the same camera as the 3D scene, so the metal lands exactly on top.
import { mix, opening, pose, type Pose } from "./pulse-timeline";

type Point = readonly [number, number];

/** Side of the square viewBox, which covers the .intro-poster box. */
export const OUTLINE = 600;
/** Width of the W in the model. The camera fits it to the poster box. */
const SPAN = 6.624;
/** Depth of the visible silhouette, the front face and the rear casing. */
const RIM = 0.654,
  FACE = 0.77,
  REAR = -0.623;
const BEVEL = 0.116;

export const contour: Point[] = (
  [
    [0, 42],
    [31, 42],
    [54, 91],
    [78, 42],
    [109, 42],
    [133, 91],
    [174, 8],
    [207, 8],
    [155, 122],
    [149, 130],
    [118, 130],
    [94, 83],
    [70, 130],
    [39, 130],
    [33, 122],
  ] as const
).map(([x, y]) => [(x - 102) * 0.032, (73 - y) * 0.032]);

/** Tip of the right arm: both pens leave the left corner and meet here. */
const TIP = 7;

/** Moves every edge inwards, like the bevel of the front plate. */
function inset(points: Point[], amount: number): Point[] {
  const edges = points.map(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    const length = Math.hypot(nx - x, ny - y);
    const dx = (nx - x) / length,
      dy = (ny - y) / length;
    return { x: x + dy * amount, y: y - dx * amount, dx, dy };
  });
  return edges.map((b, i) => {
    const a = edges.at(i - 1)!;
    const cross = a.dx * b.dy - a.dy * b.dx;
    const t = ((b.x - a.x) * b.dy - (b.y - a.y) * b.dx) / cross;
    return [a.x + a.dx * t, a.y + a.dy * t];
  });
}

export const face = inset(contour, BEVEL);

export function projector(p: Pose) {
  const a = Math.cos(p.pitch),
    b = Math.sin(p.pitch),
    c = Math.cos(p.yaw),
    d = Math.sin(p.yaw),
    e = Math.cos(p.roll),
    f = Math.sin(p.roll);
  // Euler order ZXY, as in the renderer.
  const turn = (x: number, y: number, z: number) =>
    [
      (c * e - d * f * b) * x - a * f * y + (d * e + c * f * b) * z,
      (c * f + d * e * b) * x + a * e * y + (d * f - c * e * b) * z,
      b * y + a * c * z - a * d * x,
    ] as const;
  const focus = turn(p.fx, p.fy, p.fz);
  const scale = (OUTLINE / SPAN / p.zoom) * p.dolly;
  return (x: number, y: number, z: number): Point => {
    const v = turn(x, y, z);
    const k = scale / (p.dolly - v[2] + focus[2]);
    return [
      OUTLINE / 2 + (v[0] - focus[0]) * k,
      OUTLINE / 2 - (v[1] - focus[1]) * k + p.lift * OUTLINE,
    ];
  };
}

const line = (points: Point[]) =>
  "M" + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");

export function outline(at: Pose) {
  const project = projector(at);
  const place = (points: Point[], z: number) =>
    points.map(([x, y]) => project(x, y, z));
  const rim = place(contour, RIM),
    plate = place(face, FACE),
    rear = place(contour, REAR);
  const upper = (points: Point[]) => line(points.slice(0, TIP + 1));
  const lower = (points: Point[]) =>
    line([points[0], ...points.slice(TIP).reverse()]);
  return {
    "rim-a": upper(rim),
    "rim-b": lower(rim),
    "face-a": upper(plate),
    "face-b": lower(plate),
    rear: line(rear) + "Z",
    ribs: rim.map((point, i) => line([point, rear[i]])).join(""),
    tip: rim[TIP],
  };
}

/** First frame of the scene, before the opening starts to move. */
export const openingOutline = () => outline(pose(opening, 0));

/**
 * The light front that turns the drawing into metal: x - LEAN * y = front, in
 * the normalised coordinates of the pieces. The shader uses the same line.
 */
export const LEAN = 0.3;
export const frontAt = (born: number) => mix(-1.2, 1.02, born);
export function frontLine(at: Pose, born: number) {
  const project = projector(at);
  const front = frontAt(born);
  const on = (y: number) =>
    project(0.048 + 3.312 * (front + LEAN * y), 0.128 + 3.312 * y, RIM);
  const [x, y] = on(0),
    [tx, ty] = on(0.4);
  const length = Math.hypot(tx - x, ty - y) || 1;
  // Unit normal, pointing to the part that is still only a drawing.
  return { x, y, nx: (y - ty) / length, ny: (tx - x) / length };
}
