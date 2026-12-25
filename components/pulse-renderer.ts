import {
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
  WebGLRenderTarget,
  Matrix4,
  Quaternion,
  Vector2,
  Vector3,
  type BufferGeometry,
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
import { frontAt } from "./pulse-outline";
import { sketch } from "./pulse-sketch";
import { clamp, gate, mix, pose, type CameraTake } from "./pulse-timeline";

/** Front position that leaves every piece finished. */
const SOLID = 9;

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
  const target = new WebGLRenderTarget(1, 1, { samples: small ? 2 : 4 });

  const time = { value: 0 },
    lightShift = { value: 0 },
    wire = { value: 0 },
    emission = { value: 0 },
    cut = { value: 0 },
    pulseWave = { value: 0 },
    pulseStrength = { value: 0 },
    front = { value: SOLID },
    draft = { value: 0 };

  const pen = {
    time,
    draft,
    pixel: { value: new Vector2(1, 1) },
    thick: { value: 1 },
    reach: { value: 1 },
  };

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
      dawn: { value: 1 },
      cut,
    },
    depthTest: false,
    depthWrite: false,
  });
  const quad = new FullScreenQuad(composite);

  const layers: {
    mesh: Mesh<BufferGeometry, ShaderMaterial>;
    lines: ReturnType<typeof sketch>;
    z: number;
    y: number;
    part: number;
    cluster: number;
  }[] = [];

  const pieces: Mesh[] = [];
  model.traverse((item) => {
    if (item instanceof Mesh) pieces.push(item);
  });
  for (const piece of pieces) {
    const mesh = piece as Mesh<BufferGeometry, ShaderMaterial>;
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
        front,
        draft,
        brightness: { value: 1 },
        highlight: { value: 0 },
        finish: { value: finish },
        guide: { value: Number(name.startsWith("LightA")) },
      },
    });
    layers.push({
      mesh,
      lines: sketch(mesh, finish === 0 ? 1 : finish === 2 ? 0.55 : 0.2, pen),
      z: mesh.position.z,
      y: mesh.position.y,
      part,
      cluster: Math.min(2, 3 - part),
    });
  }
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
    pen.pixel.value.set(2 / w, 2 / h);
    pen.thick.value = Math.max(0.9, ratio * 0.95);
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
    // Lets the driver compile in parallel while the loading outline keeps moving.
    async warm() {
      renderer.setRenderTarget(target);
      const metal = renderer.compileAsync(scene, camera);
      renderer.setRenderTarget(null);
      const screen = new Mesh(new PlaneGeometry(2, 2), composite);
      await Promise.all([metal, renderer.compileAsync(screen, camera)]);
      screen.geometry.dispose();
    },
    dispose() {
      for (const { mesh, lines } of layers)
        for (const item of [mesh, lines]) {
          item.geometry.dispose();
          item.material.dispose();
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
      born = 1,
      spin = 0,
      spark = 9,
      carry = 0,
    ) {
      const live = 1 - t.cut;
      // Subtle Steadicam inertial banking proportional to scroll velocity (zeroed on match cut).
      const bankEase = 1 - Math.exp(-dt * 9);
      const clampedVel = Math.max(-1, Math.min(1, scrollVelocity / 2800));
      smoothBank = mix(smoothBank, clampedVel * live, bankEase);

      // Opening cinematic reveal: brushed metal softbox sweep followed by Ion Core ignition.
      const view = pose(t, clock, live, px, py, smoothBank);
      // Turned by hand, and the small recoil of a tap or of an order coming in.
      const recoil = Math.exp(-spark * 3.4) * Math.sin(spark * 11) * live;
      view.yaw += spin + 0.12 * carry * recoil;
      if (!carry) view.pitch -= 0.09 * recoil;
      const { open, dolly } = view;
      const size = t.size / view.zoom;

      // Behind the loading outline, a light front turns the drawing into metal.
      front.value = born < 1 ? frontAt(born) : SOLID;
      composite.uniforms.dawn.value = gate(born, 0.05, 0.9);

      // Core ignition surge on arrival + rhythmic breathing + scroll-cued signature pulses.
      const coreWake = gate(clock, 0.22, 1.48);
      const igniteSurge =
        Math.exp(-Math.pow((clock - 1.05) / 0.44, 2)) * 0.42 * t.room;
      const openingWave = gate(clock, 0.35, 2.15);
      const openingWaveMask =
        Math.sin(openingWave * Math.PI) * t.room * (1 - gate(clock, 2.0, 2.5));

      // A tap sends its own wave of light through the metal. An order does the
      // same from the side it came from, and the layers open to let it through.
      const tapWave = gate(spark, 0, 1.25);
      const tapWaveMask = Math.sin(tapWave * Math.PI) * 1.15;
      const spread = t.spread + (carry ? tapWaveMask * 0.24 : 0);

      const scrollPulseCycle = (clock * 0.42) % 1;
      const activePulseStrength = Math.max(
        openingWaveMask,
        t.pulse,
        tapWaveMask,
      );
      pulseWave.value =
        tapWaveMask > Math.max(openingWaveMask, t.pulse)
          ? carry < 0
            ? 1 - tapWave
            : tapWave
          : openingWaveMask > t.pulse
            ? openingWave
            : scrollPulseCycle;
      pulseStrength.value = activePulseStrength * live;

      time.value = clock;
      wire.value = t.wire;
      draft.value = t.draft;
      pen.reach.value = dolly;
      lightShift.value =
        0.072 * Math.sin(clock * 0.66) +
        (0.58 * (1 - open) + px * 0.28 - py * 0.1) * t.room +
        t.wire * 0.16 +
        t.pulse * 0.12 * Math.sin(clock * 1.15);

      emission.value =
        (0.14 + 0.86 * coreWake + igniteSurge + 0.7 * Math.exp(-spark * 2.6)) *
        (1 + 0.11 * Math.sin(clock * 1.42) + t.pulse * 0.52);

      composite.uniforms.room.value = t.room;
      cut.value = gate(t.cut, 0.24, 1);

      model.rotation.set(view.pitch, view.yaw, view.roll, "ZXY");
      if (t.cut > 0) model.quaternion.slerp(alignment, t.cut);

      focus.set(t.fx, t.fy, t.fz).applyQuaternion(model.quaternion);
      camera.position.set(focus.x, focus.y, focus.z + dolly);
      camera.fov =
        (2 * Math.atan((3.312 * height) / (size * dolly)) * 180) / Math.PI;
      const y = t.y + view.lift * t.size;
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
      for (const { mesh, lines, z, y: baseY, part, cluster } of layers) {
        mesh.material.visible = t.draft < 0.999;
        lines.visible = t.draft > 0.001;
        const loose = 1 - gate(t.join, part, part + 1);
        const lit = 1 - gate(Math.abs(cluster - t.select), 0, 1.08);
        const popZ = lit * solo * 0.15;
        const spreadZ = (z * 3.2 + (part - 1.5) * 0.28) * spread * loose;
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
      return view;
    },
  };
}
