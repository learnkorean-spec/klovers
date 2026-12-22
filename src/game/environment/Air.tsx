import { useMemo } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, NormalBlending, ShaderMaterial, Vector2 } from "three";
import type { RoomId } from "../config/rooms";
import { FOLIAGE_TIME } from "../config/materials";
import { REDUCED_MOTION } from "../systems/motion";
import { isTouchFirst } from "../systems/webgl";

/**
 * What hangs in the air: dust that lights up against the low sun, and what
 * the room's own trees let go — cherry petals in the courtyard, the village
 * and the garden, ginkgo leaves on the Seoul street. Each kind is one draw of
 * a few dozen points that live in a box carried along with the camera, moved
 * entirely on the graphics card. Nothing is shown to anyone who asks their
 * device for less motion.
 */
type Kind = "dust" | "petal" | "ginkgo";

const FALLING: Partial<Record<RoomId, Kind>> = {
  courtyard: "petal",
  "hangul-village": "petal",
  "memory-garden": "petal",
  "seoul-journey": "ginkgo",
};

const PHONE = typeof window !== "undefined" && isTouchFirst();
const COUNT: Record<Kind, number> = PHONE ? { dust: 60, petal: 34, ginkgo: 26 } : { dust: 170, petal: 80, ginkgo: 60 };

const SEEDS = (() => {
  const g = new BufferGeometry();
  const n = 200;
  const p = new Float32Array(n * 3);
  let s = 7;
  for (let i = 0; i < p.length; i++) {
    s = (s * 16807) % 2147483647;
    p[i] = s / 2147483647;
  }
  g.setAttribute("position", new Float32BufferAttribute(p, 3));
  return g;
})();

const geometryFor = (n: number) => {
  const g = new BufferGeometry();
  g.setAttribute("position", SEEDS.getAttribute("position"));
  g.setDrawRange(0, n);
  return g;
};

const HEIGHT = { value: new Vector2(800, 1) };

function airMaterial(kind: Kind): ShaderMaterial {
  const dust = kind === "dust";
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    blending: dust ? AdditiveBlending : NormalBlending,
    uniforms: {
      time: FOLIAGE_TIME,
      screen: HEIGHT,
      tint: { value: new Color(dust ? "#FFE0A8" : kind === "petal" ? "#FBC9D8" : "#F2C230") },
    },
    vertexShader: `
      uniform float time;
      uniform vec2 screen;
      varying float vFade;
      varying vec3 vTurn;
      const vec3 BOX = ${dust ? "vec3(11.0, 5.0, 11.0)" : "vec3(17.0, 7.0, 17.0)"};
      void main() {
        vec3 s = position;
        float ph = s.x * 41.0 + s.z * 17.0;
        vec3 at = s * BOX;
        ${
          dust
            ? "at += vec3(sin(time * 0.11 + ph), 0.6 * sin(time * 0.07 + ph * 1.7), cos(time * 0.09 + ph)) * 0.9;"
            : "float fall = 0.32 + 0.3 * s.y; at.y -= time * fall; at.x -= time * 0.28; at.xz += vec2(sin(time * 0.9 + ph), cos(time * 0.7 + ph * 1.3)) * 0.35;"
        }
        // The box follows the eye; whatever leaves one side comes in at the other.
        vec3 mid = vec3(cameraPosition.x, 0.0, cameraPosition.z);
        at.xz = mod(at.xz - mid.xz, BOX.xz) - BOX.xz * 0.5 + mid.xz;
        at.y = mod(at.y, BOX.y) + 0.03;
        vec4 mv = viewMatrix * vec4(at, 1.0);
        gl_Position = projectionMatrix * mv;
        float z = -mv.z;
        float size = ${dust ? "0.006 + 0.01 * s.y" : kind === "petal" ? "0.045 + 0.02 * s.y" : "0.06 + 0.03 * s.y"};
        gl_PointSize = clamp(size * projectionMatrix[1][1] * screen.x * 0.5 / max(z, 0.1), ${dust ? "1.4" : "1.0"} * screen.y, 40.0 * screen.y);
        float edge = length(at.xz - mid.xz) / (BOX.x * 0.5);
        vFade = smoothstep(0.7, 1.6, z) * (1.0 - smoothstep(0.7, 1.0, edge)) * (1.0 - smoothstep(BOX.y * 0.8, BOX.y, at.y));
        ${
          dust
            ? `float sunward = max(dot(normalize(at - cameraPosition), vec3(0.8458, 0.4591, 0.2719)), 0.0);
        vFade *= 0.1 + 0.9 * pow(sunward, 2.0);
        vFade *= 0.55 + 0.45 * sin(time * (0.5 + s.y) + ph * 3.0);`
            : ""
        }
        float spin = time * (0.8 + s.x) + ph;
        vTurn = vec3(cos(spin), sin(spin), 0.35 + 0.65 * abs(cos(time * (1.1 + s.z) + ph * 2.0)));
      }`,
    fragmentShader: `
      uniform vec3 tint;
      varying float vFade;
      varying vec3 vTurn;
      void main() {
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        ${
          dust
            ? "float a = smoothstep(1.0, 0.1, length(p)) * 0.75;"
            : `p = mat2(vTurn.x, vTurn.y, -vTurn.y, vTurn.x) * p;
        // Tumbling: seen now flat, now nearly edge-on.
        p.x /= vTurn.z;
        ${
          kind === "petal"
            ? "float r = length(p * vec2(1.25 - 0.35 * p.y, 1.0)); float notch = smoothstep(0.0, 0.22, length(p - vec2(0.0, 0.98))); float a = smoothstep(0.92, 0.8, r) * notch;"
            : "float ang = atan(p.x, p.y + 0.75); float r = length(vec2(p.x, p.y + 0.75)); float a = smoothstep(1.55, 1.45, r + 0.06 * sin(ang * 14.0)) * smoothstep(0.95, 0.85, abs(ang)); a = max(a, smoothstep(0.08, 0.04, abs(p.x)) * step(p.y, -0.5) * step(-1.0, p.y));"
        }`
        }
        a *= vFade;
        if (a < 0.01) discard;
        vec3 c = tint${dust ? "" : " * (0.72 + 0.34 * vTurn.z)"};
        gl_FragColor = vec4(c, a${dust ? " * 0.8" : ""});
        #include <colorspace_fragment>
      }`,
  });
}

const made = new Map<Kind, { geo: BufferGeometry; mat: ShaderMaterial }>();
function air(kind: Kind) {
  let m = made.get(kind);
  if (!m) made.set(kind, (m = { geo: geometryFor(COUNT[kind]), mat: airMaterial(kind) }));
  return m;
}

export default function Air({ room }: { room: RoomId }) {
  const kinds = useMemo<Kind[]>(() => (REDUCED_MOTION ? [] : FALLING[room] ? ["dust", FALLING[room] as Kind] : ["dust"]), [room]);
  const gl = useThree((s) => s.gl);
  useFrame(() => {
    HEIGHT.value.set(gl.domElement.height, gl.getPixelRatio());
  });
  return (
    <>
      {kinds.map((k) => {
        const { geo, mat } = air(k);
        return <points key={k} geometry={geo} material={mat} frustumCulled={false} renderOrder={6} dispose={null} />;
      })}
    </>
  );
}
