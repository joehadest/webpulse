import {
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
  MathUtils,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "meshoptimizer/decoder";
import { vertexShader, fragmentShader } from "./pulse-material";

// Pitch, yaw, roll, camera distance, layer separation, blue / violet lighting.
const poses = {
  hero: [-0.235, -0.52, 0.11, 11.55, 1, 0],
  services: [-0.32, 0.84, -0.22, 12, 2.45, 0.35],
  work: [0.4, 2.2, 0.24, 14, 1.4, 1],
  studio: [0.26, 5.85, -0.14, 12.35, 1, 0.15],
  tech: [0.69, 7.42, 0.76, 15, 3.9, 0.9],
  process: [-0.35, 5.68, -0.15, 13.3, 1.7, 0.3],
  shop: [0.55, 6.82, 0.2, 12, 1, 0.05],
  faq: [-0.6, 7.35, -0.36, 12.5, 2.4, 0.8],
  quote: [0.26, 6, 0.05, 12, 1, 0],
  end: [0.08, 6.28, 0, 11, 1, 0.2],
};
export type Pose = keyof typeof poses;

export async function createPulse(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  small: boolean,
) {
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new Scene();
  const camera = new PerspectiveCamera(39, 1, 0.1, 40);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const time = { value: 0 },
    lightShift = { value: 0 };
  const layers: {
    mesh: Mesh<import("three").BufferGeometry, ShaderMaterial>;
    z: number;
  }[] = [];
  function dispose() {
    layers.forEach(({ mesh }) => {
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    renderer.dispose();
  }
  try {
    const { scene: model } = await loader.loadAsync("/3d/pulse.glb");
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
      mesh.material.dispose();
      mesh.material = new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { time, lightShift, finish: { value: finish } },
      });
      layers.push({ mesh, z: mesh.position.z });
    });
    scene.add(model);
    const angles = new Array<number>(6);
    return {
      dispose,
      resize() {
        const size = Math.min(
          small ? 540 : 1250,
          Math.round(canvas.clientWidth * Math.min(1.65, devicePixelRatio)),
        );
        renderer.setSize(size, size, false);
      },
      render(
        a: Pose,
        b: Pose,
        t: number,
        clock: number,
        px: number,
        py: number,
        spin: number,
      ) {
        for (let i = 0; i < 6; i++)
          angles[i] = MathUtils.lerp(poses[a][i], poses[b][i], t);
        const [pitch, yaw, roll, distance, gap, light] = angles;
        time.value = clock;
        lightShift.value = light;
        camera.position.set(
          px * 0.52,
          py * 0.38 + Math.sin(clock * 0.36) * 0.25,
          distance,
        );
        camera.lookAt(0, 0, 0);
        model.rotation.set(
          pitch + py * 0.095,
          yaw + Math.sin(clock * 0.47) * 0.065 + px * 0.14 + spin,
          roll,
          "ZXY",
        );
        model.position.y = Math.sin(clock * 0.85) * 0.072 - 0.27;
        for (const { mesh, z } of layers) mesh.position.z = z * gap;
        renderer.render(scene, camera);
      },
    };
  } catch (err) {
    dispose();
    throw err;
  }
}
