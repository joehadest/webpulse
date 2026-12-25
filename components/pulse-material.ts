import { LEAN } from "./pulse-outline";

// Analytical softboxes in view space. Cap coordinates stay attached to the metal.
export const vertexShader = /* glsl */ `
varying vec3 vNormal, vEye, vLocal, vAxis;
void main(){
  vec4 p = modelViewMatrix * vec4(position, 1.);
  vEye = -p.xyz;
  vNormal = normalMatrix * normal;
  vLocal = position;
  vAxis = normalMatrix * vec3(0.,0.,1.);
  gl_Position = projectionMatrix * p;
}`;

export const fragmentShader = /* glsl */ `
varying vec3 vNormal, vEye, vLocal, vAxis;
uniform float time, finish, lightShift, brightness, highlight, emission, wire, cut, guide, pulseWave, pulseStrength, front, draft;

float strip(float d, float width) {
  return exp2(-d * d / (width * width));
}

float grain(vec2 p) {
  return fract(52.982 * fract(dot(p, vec2(.06711056, .00583715)))) - .5;
}

void main(){
  vec3 N = normalize(vNormal), V = normalize(vEye);
  vec3 R = reflect(-V, N);
  float ndv = abs(dot(N, V));
  float edge = pow(max(0., 1. - ndv), 2.8);
  float fineRim = pow(max(0., 1. - ndv), 5.2);

  vec3 ice = vec3(.81, .92, 1.);
  vec3 blue = vec3(.04, .46, .95);
  vec3 cyan = vec3(.09, .82, 1.);

  float x = vLocal.x, y = vLocal.y;
  vec3 axis = normalize(vAxis);
  float u = x - .52 * y + .16 * x * x + lightShift + .46 * axis.x;
  float v = y - .23 * x + .23 * axis.y;
  float h = R.y + .26 * R.x + .14 * y;

  // Base architectural studio softboxes across beveled flanks.
  vec3 c = vec3(.032, .048, .082) + .115 * ice * (R.y * .5 + .5);
  c += ice * (.9 * strip(h - .65, .23) + .62 * strip(h + .68, .062));
  c += blue * (.62 * strip(h + .32, .11) + .6 * strip(R.x - .74, .098));
  c += vec3(1.) * 1.15 * (strip(h - .82, .045) + strip(R.x + .92, .034));
  c += cyan * (.54 * edge + .76 * strip(R.y + .94, .082));

  // Travelling WebPulse signature energy wave across the horizontal W silhouette.
  float wavePos = mix(-3.6, 3.8, pulseWave);
  float waveBand = strip((x - wavePos) * .45 - y * .12, .42) * pulseStrength;

  if (finish < .5) {
    // Liquid brushed titanium frontplate.
    vec3 plate = vec3(.052, .074, .106)
      + ice * (.07 + .83 * strip(u + .62, .24) + .92 * strip(u - .44, .155));
    plate += blue * .22 * strip(u - .85, .44) + ice * .56 * strip(u + 1.13, .048);
    plate += ice * (.27 * strip(v - .25, .25) + .34 * strip(u + .87, .041) + .18 * strip(u - .67, .012));
    plate *= 1. - .56 * strip(v + .14, .15);
    plate += cyan * .38 * strip(v + .62, .12);
    plate += ice * .34 * strip(u - .18, .36) * strip(v - .49, .15);
    plate += mix(cyan, ice, .65) * waveBand * .48;
    float faceMix = smoothstep(.956, .9998, abs(dot(N, axis)));
    c = mix(c, plate, faceMix);
    c += ice * .03 * grain(vec2(x * 32., y * 3200.));
  } else if (finish < 1.5) {
    // Black chrome obsidian gasket and internal ridged chassis.
    c = c * .22 + blue * .085 + cyan * fineRim * .16;
  } else if (finish < 2.5) {
    // Pure incandescent Ion Core — clean glass-conduit glow without circuit lines.
    float trail = strip(fract(x * .42 - time * .24) - .5, .11);
    float corePulse = 1. + waveBand * .95;
    c = (cyan + vec3(.34, .34, .27) + trail * .58) * emission * corePulse;
    c += vec3(.55, .92, 1.) * fineRim * .35 * emission;
  } else if (finish < 3.5) {
    // Polar crystal glass optic — internal refraction rim and clean sheen.
    float caustic = strip(vLocal.z - .025, .0055) + .45 * strip(vLocal.z + .04, .012);
    c = c * .48 + blue * .42
      + cyan * (.18 + .42 * edge + .48 * caustic + waveBand * .42) * emission;
  } else {
    // Internal brushed titanium foil, cooling fins and rear casing.
    c = c * .74 + blue * .19 + mix(cyan, ice, .5) * waveBand * .34;
    // The back of the W, seen when a visitor turns it around: brushed like the front.
    float rear = smoothstep(.956, .9998, -dot(N, axis));
    if (rear > .001) {
      vec3 plate = vec3(.04, .058, .086)
        + ice * (.05 + .52 * strip(u + .5, .27) + .6 * strip(u - .56, .17));
      plate += blue * (.34 * strip(u - 1.02, .42) + .2 * strip(v + .4, .3));
      plate *= 1. - .5 * strip(v + .1, .16);
      plate += ice * .03 * grain(vec2(x * 32., y * 3200.));
      c = mix(c, plate, rear);
    }
  }

  // Precision 45-degree conductive traces and glowing nodes ONLY on obsidian & internal metal.
  if (wire > .001 && (finish > .5 && finish < 1.5 || finish > 3.5)) {
    float track = y + abs(x - .22) * .48 + vLocal.z * 1.35;
    float lane = floor(track * 27.);
    float contact = abs(fract(track * 27.) - .5);
    float wave = fract(x * .56 + vLocal.z * 1.4 - time * .32 + lane * .13);
    float packet = strip(wave - .5, .058);
    float head = strip(wave - .53, .018);

    // Secondary orthogonal cross-bus creates precision vias at intersections.
    float crossPos = abs(fract((x * .85 - y * .42 + vLocal.z * .9) * 11.) - .5);
    float via = strip(contact, .048) * strip(crossPos, .052);
    float viaPulse = .3 + .7 * strip(fract(lane * .21 - time * .24) - .5, .14);

    float path = strip(contact, .034) * (.15 + 1.55 * packet);
    vec3 signal = cyan * path + ice * (strip(contact, .026) * head * 1.15 + via * viaPulse * .85);
    float chassisGain = finish < 1.5 ? 1.12 : .72;
    c += signal * wire * chassisGain;
  }

  // Per-layer spotlight & assembly snap-lock rim illumination.
  c *= brightness;
  if (highlight > .001) {
    c += mix(cyan, ice, .58) * highlight * (.24 + .95 * edge + .45 * strip(h - .55, .28));
  }

  // Match-cut dissolve: collapses LightA into a razor-sharp luminous bezel matching [data-screen].
  if (cut > .001) {
    float rim = strip(vLocal.z, mix(.009, .0012, cut));
    float halo = strip(vLocal.z, .0072) * .34;
    // Soft horizontal taper matching .desktop::before's luminous gradient.
    float along = abs((x - 2.528) * .415 - (y - .256) * .91);
    float taper = smoothstep(2.05, .45, along);
    vec3 bezel = mix(vec3(.45, .85, 1.), vec3(.86, .98, 1.), rim * .68);
    vec3 line = bezel * (rim * 1.2 + halo) * mix(.2, 1.15, taper) * guide;
    c = mix(c, vec3(.02353, .03529, .06667) + line, cut);
  }

  float solid = 1.;

  // Behind the front, only the light lines of pulse-sketch.ts remain.
  if (draft > .001) {
    float ahead = x - ${LEAN.toFixed(2)} * y - mix(-1.25, 1.3, draft);
    solid = smoothstep(-.012, .012, ahead);
    c += mix(cyan, vec3(1.), .5) * (1.2 * strip(ahead, .03) + .3 * strip(ahead, .14));
    c *= solid;
  }

  // The loading outline becomes metal behind a travelling light front.
  if (front < 2.) {
    float ahead = x - ${LEAN.toFixed(2)} * y - front;
    solid = 1. - smoothstep(-.012, .012, ahead);
    c *= 1. - smoothstep(-.3, .02, ahead);
    c += mix(cyan, vec3(1.), .55) * (1.5 * strip(ahead, .035) + .5 * strip(ahead, .16));
    c *= solid;
  }

  c += .012 * grain(gl_FragCoord.xy) * (1. - cut) * solid;
  gl_FragColor = vec4(c, solid);
}`;

// One full-screen resolve handles reflection, local bloom, velocity streaks and subtle lens optics.
export const compositeVertex = /* glsl */ `
varying vec2 coord;
void main() { coord = uv; gl_Position = vec4(position.xy, 0., 1.); }
`;

export const compositeFragment = /* glsl */ `
uniform sampler2D frame;
uniform vec2 center, travel, span;
uniform float room, energy, streak, cut, dawn;
varying vec2 coord;

float noise(vec2 p) {
  return fract(52.982 * fract(dot(p, vec2(.06711056, .00583715))));
}

vec3 highlight(vec2 p) {
  vec3 v = texture2D(frame, p).rgb;
  return v * max(0., v.b - v.r * .85) * v.g;
}

void main(){
  vec2 uv = coord;
  vec2 local = (uv - center) / span;
  vec4 col = texture2D(frame, uv);
  float grain = noise(gl_FragCoord.xy);

  // Two-ring dithered optical bloom around cyan/ice highlights.
  vec2 d1 = span * (.0035 + .015 * grain);
  vec2 d2 = span * (.011 + .024 * (1. - grain));
  vec3 glow = highlight(uv + d1) + highlight(uv - d1)
    + highlight(uv + vec2(d1.x, -d1.y)) + highlight(uv + vec2(-d1.x, d1.y))
    + .45 * (highlight(uv + d2) + highlight(uv - d2));

  // Selective directional + zoom motion blur with subtle optical split at peak speed-ramp velocity.
  float velLen = dot(travel, travel);
  if (velLen > .000001) {
    vec4 acc = col;
    for (int i = 1; i <= 6; i++) {
      vec2 off = travel * ((float(i) + grain) / 7. - .5);
      acc += texture2D(frame, uv + off);
    }
    col = acc / 7.;
    if (streak > .02) {
      vec2 split = travel * (.24 * streak);
      float rCh = texture2D(frame, uv + split).r;
      float bCh = texture2D(frame, uv - split).b;
      col.r = mix(col.r, rCh, .42 * streak);
      col.b = mix(col.b, bCh, .42 * streak);
    }
  }

  vec3 tint = vec3(.063, .33, .58);
  float atmosphere = .24 * exp2(-dot(local, local) * 5.8) * (1. - cut) * dawn;
  vec3 bg = atmosphere * tint;

  float stage = room * dawn;
  if (stage > .001) {
    // Low brushed obsidian floor below the W with grazing specular horizon and fine striations.
    float y = local.y + .412;
    float dx = local.x + .015;
    float striation = noise(vec2(floor(gl_FragCoord.y), 0.));
    float falloff = exp2(-dx * dx * 7.6);
    float key = exp2(-abs(y) * 12.5) * falloff;
    float horizon = exp2(-abs(y) * 135.) * exp2(-dx * dx * 2.2);
    bg += tint * stage * (.56 * key + .09 * horizon);
    if (y < 0.) {
      vec2 mirror = uv - vec2(
        (grain - .5) * .031 + (striation - .5) * .024,
        1.86 * y + (striation - .5) * .038
      ) * span;
      vec3 reflection = texture2D(frame, mirror).rgb;
      float sheen = key * (.15 + striation * .19 + grain * .1);
      bg += stage * (reflection * vec3(.33, .60, .89) * exp2(y * 10.5) * .58 + tint * sheen);
    }
  }

  vec3 light = glow * energy * .108;
  float alpha = max(col.a, min(1., max(max(bg.r, bg.g), bg.b) + light.b));
  gl_FragColor = vec4(col.rgb + (1. - col.a) * bg + light, alpha);
}
`;
