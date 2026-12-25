import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Mesh,
  ShaderMaterial,
  type IUniform,
} from "three";
import { contour, face, LEAN } from "./pulse-outline";

/** The model stores every piece centred and scaled to the width of the W. */
const local = ([x, y]: readonly [number, number]) =>
  [(x - 0.048) / 3.312, (y - 0.128) / 3.312] as const;
const outer = contour.map(local),
  inner = face.map(local);

const vertexShader = /* glsl */ `
attribute vec3 other;
attribute vec2 corner;
attribute float along;
uniform vec2 pixel;
uniform float thick;
varying float vSide, vAlong, vDepth;
varying vec2 vPlan;

// Both ends stay in front of the lens, or the line would flip across the screen.
vec4 ahead(vec4 p, vec4 q) {
  return p.w > .06 ? p : mix(p, q, clamp((.06 - p.w) / max(q.w - p.w, .0001), 0., 1.));
}

void main() {
  vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  vec4 b = projectionMatrix * modelViewMatrix * vec4(other, 1.);
  vec4 p = ahead(a, b), q = ahead(b, a);
  vec2 way = (q.xy / q.w - p.xy / p.w) / pixel;
  way = way / max(length(way), .0001) * corner.x;
  p.xy += (vec2(-way.y, way.x) * corner.y - way * corner.x * .5) * thick * pixel * p.w;
  gl_Position = p;
  vSide = corner.y;
  vAlong = along;
  vDepth = p.w;
  vPlan = position.xy;
}`;

const fragmentShader = /* glsl */ `
uniform float time, draft, weight, reach;
varying float vSide, vAlong, vDepth;
varying vec2 vPlan;

float strip(float d, float width) {
  return exp2(-d * d / (width * width));
}

void main() {
  float ahead = vPlan.x - ${LEAN.toFixed(2)} * vPlan.y - mix(-1.25, 1.3, draft);
  float shown = 1. - smoothstep(-.02, .02, ahead);
  float body = 1. - smoothstep(.2, 1., abs(vSide));
  float pulse = strip(fract(vAlong - time * .1 + weight * .37) - .5, .045);
  float near = clamp(1.1 - (vDepth - reach + 2.6) / 7.5, .22, 1.);
  vec3 ink = mix(vec3(.08, .52, 1.), vec3(.70, .92, 1.), weight);
  ink = mix(ink, vec3(.86, .98, 1.), pulse);
  float light = (.24 + .7 * weight * weight) * near + pulse * (.3 + .6 * weight) + strip(ahead, .07);
  gl_FragColor = vec4(ink, body * shown * light);
}`;

/** Draws one piece of the model as light lines, attached to the piece. */
export function sketch(
  piece: Mesh,
  weight: number,
  shared: Record<"time" | "draft" | "pixel" | "thick" | "reach", IUniform>,
) {
  piece.geometry.computeBoundingBox();
  const { min, max } = piece.geometry.boundingBox!;
  const position: number[] = [],
    other: number[] = [],
    corner: number[] = [],
    along: number[] = [],
    index: number[] = [];

  type Vertex = readonly [number, number, number];
  function segment(a: Vertex, b: Vertex, from: number, to: number) {
    const start = position.length / 3;
    for (const [here, there, way, at] of [
      [a, b, 1, from],
      [b, a, -1, to],
    ] as const)
      for (const side of [1, -1]) {
        position.push(...here);
        other.push(...there);
        corner.push(way, side);
        along.push(at);
      }
    index.push(start, start + 1, start + 2, start + 2, start + 1, start + 3);
  }
  function loop(points: readonly (readonly [number, number])[], z: number) {
    points.forEach(([x, y], i) => {
      const [nx, ny] = points[(i + 1) % points.length];
      segment(
        [x, y, z],
        [nx, ny, z],
        i / points.length,
        (i + 1) / points.length,
      );
    });
  }

  const deep = max.z - min.z > 0.03;
  if (piece.name.startsWith("Face")) {
    loop(inner, max.z);
    loop(outer, max.z - 0.035);
  } else loop(outer, deep ? max.z : (max.z + min.z) / 2);
  if (deep) {
    loop(outer, min.z);
    outer.forEach(([x, y], i) => {
      const at = i / outer.length;
      segment([x, y, max.z], [x, y, min.z], at, at);
    });
  }

  const geometry = new BufferGeometry();
  const add = (name: string, data: number[], size: number) =>
    geometry.setAttribute(
      name,
      new BufferAttribute(new Float32Array(data), size),
    );
  add("position", position, 3);
  add("other", other, 3);
  add("corner", corner, 2);
  add("along", along, 1);
  geometry.setIndex(index);

  const lines = new Mesh(
    geometry,
    new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { ...shared, weight: { value: weight } },
      side: DoubleSide,
      blending: AdditiveBlending,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  lines.frustumCulled = false;
  lines.visible = false;
  piece.add(lines);
  return lines;
}
