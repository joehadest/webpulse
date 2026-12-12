import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { weld, dedup, meshopt } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(
  process.argv[2] ?? join(tmpdir(), "pulse-master.glb"),
);
await doc.transform(
  weld(),
  dedup(),
  meshopt({
    encoder: MeshoptEncoder,
    level: "medium",
    quantizePosition: 14,
    quantizeNormal: 12,
  }),
);
await io.write("public/3d/pulse.glb", doc);
