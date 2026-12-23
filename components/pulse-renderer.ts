import {
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
  WebGLRenderTarget,
  Matrix4,
  Quaternion,
  Vector2,
  Vector3,
} from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "meshoptimizer/decoder";
import {
  vertexShader,
  fragmentShader,
  compositeVertex,
  compositeFragment,
} from "./pulse-material";
import { clamp, gate, mix, type CameraTake } from "./pulse-timeline";

export async function createPulse(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  small: boolean,
) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: model } = await loader.loadAsync("/3d/pulse.glb");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(39, 1, 0.04, 65);
  const target = new WebGLRenderTarget(1, 1, { samples: 2 });

  const time = { value: 0 },
    lightShift = { value: 0 },
    wire = { value: 0 },
    emission = { value: 0 },
    cut = { value: 0 },
    pulseWave = { value: 0 },
    pulseStrength = { value: 0 };

  const travel = new Vector2(),
    center = new Vector2(),
    span = new Vector2(),
    focus = new Vector3();

  const composite = new ShaderMaterial({
    vertexShader: compositeVertex,
    fragmentShader: compositeFragment,
    uniforms: {
      frame: { value: target.texture },
      travel: { value: travel },
      center: { value: center },
      span: { value: span },
      energy: emission,
      room: { value: 0 },
      streak: { value: 0 },
      cut,
    },
    depthTest: false,
    depthWrite: false,
  });
  const quad = new FullScreenQuad(composite);

  const layers: {
    mesh: Mesh<import("three").BufferGeometry, ShaderMaterial>;
    z: number;
    y: number;
    part: number;
    cluster: number;
  }[] = [];

  model.traverse((mesh) => {
    if (!(mesh instanceof Mesh)) return;
    const name = mesh.name;
    const finish = name.startsWith("Face")
      ? 0
      : /Seal|Chassis/.test(name)
        ? 1
        : name.startsWith("Light")
          ? 2
          : name.startsWith("Optic")
            ? 3
            : 4;
    const part = /Face|Seal/.test(name)
      ? 3
      : /LightA|Optic/.test(name)
        ? 2
        : /Foil|Fin|Chassis/.test(name)
          ? 1
          : 0;
    mesh.material.dispose();
    mesh.material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        time,
        lightShift,
        wire,
        emission,
        cut,
        pulseWave,
        pulseStrength,
        brightness: { value: 1 },
        highlight: { value: 0 },
        finish: { value: finish },
        guide: { value: Number(name.startsWith("LightA")) },
      },
    });
    layers.push({
      mesh,
      z: mesh.position.z,
      y: mesh.position.y,
      part,
      cluster: Math.min(2, 3 - part),
    });
  });
  scene.add(model);

  // The outer diagonal runs 52 by 114 source units. Its tangent becomes screen X,
  // its normal points at the camera, and depth becomes screen Y for the match cut.
  const len = Math.hypot(52, 114),
    s = 52 / len,
    c = 114 / len;
  const alignment = new Quaternion().setFromRotationMatrix(
    new Matrix4().set(s, c, 0, 0, 0, 0, 1, 0, c, -s, 0, 0, 0, 0, 0, 1),
  );

  let width = 1,
    height = 1,
    bufferW = 0,
    bufferH = 0,
    prevSize = 0,
    smoothVx = 0,
    smoothVy = 0,
    smoothBank = 0;

  function resize(scale = 1) {
    const nextWidth = canvas.clientWidth || 1;
    const nextHeight = canvas.clientHeight || 1;
    const ratio =
      Math.min(
        devicePixelRatio,
        small ? 1.45 : 1.75,
        Math.sqrt((small ? 650000 : 2300000) / (nextWidth * nextHeight)),
      ) * scale;
    const w = Math.max(1, Math.round(nextWidth * ratio)),
      h = Math.max(1, Math.round(nextHeight * ratio));

    if (
      nextWidth === width &&
      nextHeight === height &&
      w === bufferW &&
      h === bufferH
    ) {
      return false;
    }

    width = nextWidth;
    height = nextHeight;
    bufferW = w;
    bufferH = h;
    renderer.setSize(w, h, false);
    target.setSize(w, h);
    resetMotion();
    return true;
  }

  function resetMotion() {
    prevSize = 0;
    smoothVx = 0;
    smoothVy = 0;
    smoothBank = 0;
  }

  return {
    resize,
    resetMotion,
    dispose() {
      for (const { mesh } of layers) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      quad.dispose();
      composite.dispose();
      target.dispose();
      renderer.dispose();
    },
    render(
      t: CameraTake,
      clock: number,
      dt: number,
      px: number,
      py: number,
      scrollVelocity: number,
    ) {
      const live = 1 - t.cut;
      // Opening cinematic reveal: brushed metal softbox sweep followed by Ion Core ignition.
      const sweepOpen = gate(clock, 0, 2.25);
      const open = sweepOpen * live;
      const zoom = 1 + 0.068 * (1 - open) * t.room;
      const dolly = t.distance * zoom;
      const size = t.size / zoom;
      const angle = 0.044 * Math.sin(clock * 0.52);

      // Core ignition surge on arrival + rhythmic breathing + scroll-cued signature pulses.
      const coreWake = gate(clock, 0.22, 1.48);
      const igniteSurge =
        Math.exp(-Math.pow((clock - 1.05) / 0.44, 2)) * 0.42 * t.room;
      const openingWave = gate(clock, 0.35, 2.15);
      const openingWaveMask =
        Math.sin(openingWave * Math.PI) * t.room * (1 - gate(clock, 2.0, 2.5));

      const scrollPulseCycle = (clock * 0.42) % 1;
      const activePulseStrength = Math.max(openingWaveMask, t.pulse);
      pulseWave.value =
        openingWaveMask > t.pulse ? openingWave : scrollPulseCycle;
      pulseStrength.value = activePulseStrength * live;

      time.value = clock;
      wire.value = t.wire;
      lightShift.value =
        0.072 * Math.sin(clock * 0.66) +
        (0.58 * (1 - open) + px * 0.28 - py * 0.1) * t.room +
        t.wire * 0.16 +
        t.pulse * 0.12 * Math.sin(clock * 1.15);

      emission.value =
        (0.14 + 0.86 * coreWake + igniteSurge) *
        (1 + 0.11 * Math.sin(clock * 1.42) + t.pulse * 0.52);

      composite.uniforms.room.value = t.room;
      cut.value = gate(t.cut, 0.24, 1);

      // Subtle Steadicam inertial banking proportional to scroll velocity (zeroed on match cut).
      const bankEase = 1 - Math.exp(-dt * 9);
      const clampedVel = Math.max(-1, Math.min(1, scrollVelocity / 2800));
      smoothBank = mix(smoothBank, clampedVel * live, bankEase);

      model.rotation.set(
        t.pitch +
          (py * 0.052 + angle * 0.42 + smoothBank * 0.036) * live,
        t.yaw +
          (px * 0.1 + angle - 0.15 * (1 - open) * t.room) * live,
        t.roll + smoothBank * 0.016 * live,
        "ZXY",
      );
      if (t.cut > 0) model.quaternion.slerp(alignment, t.cut);

      focus.set(t.fx, t.fy, t.fz).applyQuaternion(model.quaternion);
      camera.position.set(focus.x, focus.y, focus.z + dolly);
      camera.fov =
        (2 * Math.atan((3.312 * height) / (size * dolly)) * 180) / Math.PI;
      const y = t.y + Math.sin(clock * 0.8) * size * 0.0085 * live;
      camera.setViewOffset(
        width,
        height,
        width * 0.5 - t.x,
        height * 0.5 - y,
        width,
        height,
      );
      camera.updateProjectionMatrix();

      // Exploded engineering layers (Services) & precision snap-lock assembly (Process).
      const solo = gate(t.select, -1, 0);
      const assembling = t.join > 0.001 && t.spread > 0.05;
      for (const { mesh, z, y: baseY, part, cluster } of layers) {
        const loose = 1 - gate(t.join, part, part + 1);
        const lit = 1 - gate(Math.abs(cluster - t.select), 0, 1.08);
        const popZ = lit * solo * 0.15;
        const spreadZ = (z * 3.2 + (part - 1.5) * 0.28) * t.spread * loose;
        mesh.position.z = z + spreadZ + popZ;
        // Subtle vertical alignment settle during assembly (returns to exact GLB baseY at seat).
        mesh.position.y =
          baseY + (assembling ? (part - 1.5) * 0.068 * loose * t.spread : 0);

        // Energy lock flash right as each part seats home (bidirectional!).
        const lockFlash = assembling
          ? Math.exp(-Math.pow((t.join - (part + 0.92)) * 4.2, 2))
          : 0;

        mesh.material.uniforms.brightness.value = mix(
          1 - 0.2 * t.room,
          0.28 + lit * 0.88,
          solo,
        );
        mesh.material.uniforms.highlight.value = Math.min(
          1,
          lit * solo * 0.68 + lockFlash * 0.92,
        );
      }

      // Exponentially smoothed velocity motion blur + subtle optical streak during speed ramps.
      const nx = t.x / width,
        nv = 1 - y / height;
      const zoomSpeed = prevSize
        ? clamp(Math.abs(size - prevSize) / Math.max(size, 1)) * 0.095
        : 0;
      const rawVx = prevSize ? (nx - center.x) * 0.2 + zoomSpeed : 0;
      const rawVy = prevSize
        ? (nv - center.y) * 0.2 - zoomSpeed * 0.34 - clampedVel * 0.009
        : 0;
      const blurCut = 1 - gate(t.cut, 0.72, 0.96);
      const velAttack = Math.abs(rawVx) + Math.abs(rawVy) > Math.abs(smoothVx) + Math.abs(smoothVy)
        ? 1 - Math.exp(-dt * 24)
        : 1 - Math.exp(-dt * 11);

      smoothVx = mix(smoothVx, rawVx * blurCut, velAttack);
      smoothVy = mix(smoothVy, rawVy * blurCut, velAttack);

      travel.set(smoothVx, smoothVy).clampLength(0, 0.032);
      if (travel.lengthSq() < 0.0000015 || t.cut > 0.96) travel.set(0, 0);

      composite.uniforms.streak.value =
        clamp((travel.length() - 0.006) / 0.022) * blurCut;

      center.set(nx, nv);
      span.set(size / width, size / height);
      prevSize = size;

      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      quad.render(renderer);
    },
  };
}
