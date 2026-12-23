import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { NPCS } from "../../config/npcs";
import { LEARNERS, lookIn, MEN, MEN_FITS, TONES, WOMEN, WOMEN_FITS } from "../../npc/looks";

describe("the world's people", () => {
  const all = NPCS.map((n) => ({ n, look: lookIn(n, NPCS) }));

  it("are never repeated: no two share a face, an outfit and its colour", () => {
    const seen = new Map<string, string>();
    for (const { n, look } of all) {
      const key = `${look.face}|${look.fit}|${look.top}`;
      expect(seen.get(key), `${n.id} (${n.room}) looks like ${seen.get(key)}`).toBeUndefined();
      seen.set(key, n.id);
    }
  });

  it("have a face of their own: the same head never comes with the same features", () => {
    const seen = new Set<string>();
    for (const { n, look } of all) {
      for (const v of look.shape) expect(Math.abs(v)).toBeLessThanOrEqual(1.6);
      const key = `${look.face}|${look.shape.join(",")}`;
      expect(seen.has(key), n.id).toBe(false);
      seen.add(key);
    }
  });

  it("in one place, everyone has a different head", () => {
    for (const room of new Set(NPCS.map((n) => n.room))) {
      const faces = all.filter((p) => p.n.room === room).map((p) => p.look.face);
      expect(new Set(faces).size, `${room}: ${faces.join(" ")}`).toBe(faces.length);
    }
  });

  it("only Minsu has Minsu's face, in the shirt and trousers of the Book 1 artwork", () => {
    const his = all.filter((p) => p.look.face === "ho");
    expect(his.map((p) => p.n.cast)).toEqual(["minsu"]);
    expect(his[0].look).toMatchObject({ fit: "shirt", top: "#BCC6F2", low: "#26272B" });
  });

  it("have a Korean skin tone, and the learners' faces are the learners' alone", () => {
    for (const { look } of all) {
      expect(TONES).toContain(look.tone);
      expect(["adam", "lina"]).not.toContain(look.face);
      expect(look.scale).toBeGreaterThan(0.85);
      expect(look.scale).toBeLessThan(1.02);
    }
  });
});

const DIR = join(__dirname, "../../../../public/assets/world/people/v2");
interface Gltf {
  meshes: { name?: string; extras?: { targetNames?: string[] }; primitives: { indices?: number; targets?: unknown[] }[] }[];
  nodes: { name?: string }[];
  accessors: { count: number }[];
}
function readGltf(file: string): Gltf {
  const buf = readFileSync(join(DIR, file));
  const len = buf.readUInt32LE(12);
  return JSON.parse(buf.subarray(20, 20 + len).toString("utf8")) as Gltf;
}
const bones = (g: Gltf) => g.nodes.map((n) => n.name ?? "").filter((n) => n.startsWith("mixamorig:"));

describe("the people's files", () => {
  const files = new Set(readdirSync(DIR));
  const heads = [...MEN, ...WOMEN, LEARNERS.adam.face, LEARNERS.lina.face];
  const fits = [...MEN_FITS, ...WOMEN_FITS, LEARNERS.adam.fit, LEARNERS.lina.fit];

  it("ships the notice the people's licence asks for", () => {
    const notice = readFileSync(join(DIR, "..", "ROCKETBOX-LICENSE.txt"), "utf8");
    expect(notice).toContain("Copyright (c) 2020 Microsoft");
    expect(notice).toContain("Permission is hereby granted");
  });

  it("every face and outfit is there: light copies for phones and computers, finer pictures for close up", () => {
    const kinds = [".s.glb", ".m.glb", ".m.webp", ".l.webp"];
    for (const f of [...heads.map((h) => `head-${h}`), ...fits.map((h) => `fit-${h}`)]) for (const k of kinds) expect(files.has(f + k), f + k).toBe(true);
    expect(files.size).toBe((heads.length + fits.length) * kinds.length);
  });

  it("every head and outfit has the same bones, so any goes with any", () => {
    const want = bones(readGltf("fit-shirt.m.glb")).sort();
    expect(want).toContain("mixamorig:LeftEye");
    for (const f of files) if (f.endsWith(".glb")) expect(bones(readGltf(f)).sort(), f).toEqual(want);
  });

  it("every head can blink, speak, smile and be someone of its own", () => {
    for (const h of heads) {
      const head = readGltf(`head-${h}.s.glb`).meshes.find((m) => m.name === "KR_Head");
      expect(head?.extras?.targetNames, h).toEqual(["blink", "aa", "ee", "oo", "smile", "brow", "face1", "face2", "face3", "face4"]);
    }
  });

  it("a person stays light: under 11 000 triangles, a phone's files under 250 KB", () => {
    const tris = (f: string) => readGltf(f).meshes.reduce((a, m) => a + m.primitives.reduce((b, p) => b + readGltf(f).accessors[p.indices!].count / 3, 0), 0);
    const most = (list: string[]) => Math.max(...list.map(tris));
    expect(most(heads.map((h) => `head-${h}.s.glb`)) + most(fits.map((h) => `fit-${h}.s.glb`))).toBeLessThan(11_000);
    for (const f of files) if (f.endsWith(".s.glb")) expect(readFileSync(join(DIR, f)).length, f).toBeLessThan(250 * 1024);
  });
});
