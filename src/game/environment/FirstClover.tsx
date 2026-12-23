import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ExtrudeGeometry, Shape, type Group } from "three";
import { REDUCED_MOTION } from "../systems/motion";
import { std } from "../config/materials";

/** One heart-shaped leaflet, its point at the origin, lying flat. */
const LEAF = (() => {
  const s = new Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(-0.09, 0.05, -0.12, 0.17, -0.055, 0.2);
  s.bezierCurveTo(-0.02, 0.215, 0, 0.19, 0, 0.17);
  s.bezierCurveTo(0, 0.19, 0.02, 0.215, 0.055, 0.2);
  s.bezierCurveTo(0.12, 0.17, 0.09, 0.05, 0, 0);
  const g = new ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 10 });
  g.rotateX(-Math.PI / 2 + 0.28);
  return g;
})();
const GREEN = std("#5E9C3F", 0.6);
const PALE = std("#7DB45A", 0.65);
const STEMS: [number, number, number, number][] = [
  // x, z, height, size
  [0, 0, 0.34, 1.15], [0.17, 0.09, 0.22, 0.8], [-0.15, 0.12, 0.25, 0.85], [0.06, -0.17, 0.19, 0.7], [-0.13, -0.1, 0.16, 0.6],
];

/** What the gathering leaves behind: a first four-leaf clover, up between the stones beside the shell. */
export default function FirstClover() {
  const root = useRef<Group>(null);
  const turns = useMemo(() => STEMS.map((_, i) => i * 1.3), []);
  useFrame(({ clock }) => {
    if (REDUCED_MOTION || !root.current) return;
    root.current.rotation.z = Math.sin(clock.elapsedTime * 1.1) * 0.03;
  });
  return (
    <group ref={root} position={[1.25, 0, -2.05]}>
      {STEMS.map(([x, z, h, size], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, turns[i], 0]}>
          <mesh position={[0, h / 2, 0]} material={PALE}>
            <cylinderGeometry args={[0.007, 0.01, h, 6]} />
          </mesh>
          {/* The tall one has the four leaves; the rest are ordinary. */}
          {Array.from({ length: i === 0 ? 4 : 3 }, (_, k, n = i === 0 ? 4 : 3) => (
            <mesh key={k} castShadow geometry={LEAF} material={k % 2 ? PALE : GREEN} position={[0, h, 0]} rotation={[0, (k / n) * Math.PI * 2, 0]} scale={size} />
          ))}
        </group>
      ))}
    </group>
  );
}
