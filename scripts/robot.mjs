// Original placeholder mascot. Regenerate only before replacing robot.glb.
import { Document, NodeIO } from "@gltf-transform/core";
import { KHRDracoMeshCompression } from "@gltf-transform/extensions";
import { draco, weld, dedup } from "@gltf-transform/functions";
import draco3d from "draco3dgltf";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SphereGeometry, Color } from "three";
import { copyFile, mkdir } from "node:fs/promises";
const d = new Document(),
  buf = d.createBuffer(),
  scene = d.createScene();
const gold = 0xffc400,
  ink = 0x131623,
  eye = 0x20ecff,
  metal = 0x474e60,
  white = 0xfff7dc;
function group(parent, name, x, y, z) {
  const node = d.createNode(name).setTranslation([x, y, z]);
  parent.addChild(node);
  return node;
}
function box(parent, name, pos, size, col, r = 0.06, lit = false) {
  const geo =
    size.length === 1
      ? new SphereGeometry(size[0], 14, 10).toNonIndexed()
      : new RoundedBoxGeometry(...size, 1, r);
  const color = new Color(col).toArray();
  const mat = d
    .createMaterial()
    .setBaseColorFactor([...color, 1])
    .setRoughnessFactor(0.46)
    .setMetallicFactor(0.17);
  if (lit) mat.setEmissiveFactor(color);
  const attr = (k) =>
    d
      .createAccessor()
      .setType("VEC3")
      .setArray(geo.attributes[k].array)
      .setBuffer(buf);
  const primitive = d
    .createPrimitive()
    .setAttribute("POSITION", attr("position"))
    .setAttribute("NORMAL", attr("normal"))
    .setMaterial(mat);
  return group(parent, name, ...pos).setMesh(
    d.createMesh().addPrimitive(primitive),
  );
}
const head = group(scene, "Head", 0, 0.59, 0);
box(head, "Shell", [0, 0, 0], [2.18, 1.54, 1.39], gold, 0.32);
box(head, "Rim", [0, 0, 0.46], [2.04, 1.34, 0.57], metal, 0.28);
box(head, "Visor", [0, 0, 0.54], [1.96, 1.26, 0.56], ink, 0.27);
box(head, "Antenna", [0, 0.93, 0], [0.09, 0.46, 0.09], metal);
box(head, "Beacon", [0, 1.21, 0], [0.16], 0xff3260, 0.1, true);
box(head, "Mouth", [0, -0.24, 0.836], [0.34, 0.08, 0.05], eye, 0.04, true);
box(scene, "Neck", [0, -0.23, 0], [0.64, 0.3, 0.59], metal);
box(scene, "Torso", [0, -0.77, 0], [1.31, 0.99, 0.9], gold, 0.24);
box(scene, "Core", [0, -0.74, 0.43], [0.63, 0.43, 0.13], ink, 0.08);
box(scene, "Light", [0, -0.74, 0.5], [0.36, 0.15, 0.06], eye, 0.05, true);
for (const s of [-1, 1]) {
  box(
    head,
    "Eye" + s,
    [s * 0.44, 0.1, 0.84],
    [0.205, 0.37, 0.09],
    eye,
    0.095,
    true,
  );
  box(head, "Ear" + s, [s * 1.1, 0, 0], [0.3, 0.75, 0.77], ink, 0.14);
  box(head, "Pad" + s, [s * 1.24, 0, 0], [0.16, 0.57, 0.6], gold, 0.08);
  box(
    head,
    "Cheek" + s,
    [s * 0.67, -0.22, 0.82],
    [0.16, 0.06, 0.045],
    0xff6787,
  );
  const arm = group(scene, s === 1 ? "WaveArm" : "Arm", s * 0.85, -0.52, 0);
  box(arm, "Shoulder", [0, 0, 0], [0.48, 0.48, 0.7], white, 0.13);
  box(arm, "Joint", [0, -0.36, 0], [0.32, 0.43, 0.35], metal);
  box(arm, "Glove", [0, -0.66, 0], [0.5, 0.48, 0.6], gold, 0.13);
  box(arm, "Finger", [-s * 0.22, -0.61, 0.17], [0.2, 0.24, 0.22], metal);
  box(scene, "Boot", [s * 0.39, -1.46, 0.08], [0.6, 0.42, 0.79], ink, 0.1);
}
const io = new NodeIO()
  .registerExtensions([KHRDracoMeshCompression])
  .registerDependencies({
    "draco3d.encoder": await draco3d.createEncoderModule(),
  });
await d.transform(weld(), dedup(), draco());
await io.write("public/models/robot.glb", d);
await mkdir("public/draco", { recursive: true });
for (const f of [
  "draco_decoder.wasm",
  "draco_wasm_wrapper.js",
  "draco_decoder.js",
])
  await copyFile(
    "node_modules/three/examples/jsm/libs/draco/gltf/" + f,
    "public/draco/" + f,
  );
