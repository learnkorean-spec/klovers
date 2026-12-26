// Shrinks one or more real-model props (public/assets/world/props/*.glb,
// Sketchfab downloads — one 512px texture per material, often dozens of
// them on a single gate) for a lighter cold load.
//
// These are architectural/background pieces seen from a few metres away,
// never held up close like a person's face, so 256px textures read the
// same on screen while roughly halving the file. Re-run against the live
// game and compare a close-up screenshot (tools/world-harness) before
// trusting the result on anything new.
//
// Needs (not regular deps — installed ad hoc, same as scripts/world-people):
//   npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions sharp
//
// Usage: node scripts/world-props/compress.mjs gate-main gate-small
import fs from "fs";
import path from "path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTMeshoptCompression } from "@gltf-transform/extensions";
import { dedup, prune, reorder, quantize, textureCompress } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";

const DIR = "public/assets/world/props";
const TEXTURE_SIZE = 256;

async function compress(name) {
  await MeshoptDecoder.ready;
  await MeshoptEncoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "meshopt.decoder": MeshoptDecoder,
    "meshopt.encoder": MeshoptEncoder,
  });
  const file = path.join(DIR, `${name}.glb`);
  const before = fs.statSync(file).size;
  const doc = await io.read(file);
  await doc.transform(
    dedup(),
    textureCompress({ encoder: sharp, targetFormat: "webp", resize: [TEXTURE_SIZE, TEXTURE_SIZE], quality: 82 }),
    prune({ keepAttributes: true, keepLeaves: true, keepExtras: true }),
    reorder({ encoder: MeshoptEncoder }),
    quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 13, quantizeWeight: 8, quantizationVolume: "mesh" }),
  );
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  await io.write(file, doc);
  const after = fs.statSync(file).size;
  console.log(`${name}: ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB (${(100 - (after / before) * 100).toFixed(0)}% smaller)`);
}

for (const name of process.argv.slice(2)) await compress(name);
