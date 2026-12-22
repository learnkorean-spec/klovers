import { ShaderChunk } from "three";
import { describe, expect, it } from "vitest";
import { installCinema } from "../cinema";

/** The film look rewrites three's own shader pieces: a three.js update must not silently drop it. */
describe("cinema", () => {
  it("finds every piece it changes in this version of three", () => {
    expect(installCinema(false)).toEqual({ shadow: true, grade: true });
    expect(ShaderChunk.shadowmap_pars_fragment).toContain("klvGrow");
    expect(ShaderChunk.tonemapping_pars_fragment).toContain("klvL");
    expect(ShaderChunk.fog_pars_fragment).toContain("vFogRay");
    expect(ShaderChunk.fog_vertex).toContain("mvPosition");
  });
});
