"use client";

import { Canvas } from "@react-three/fiber";
import { Coins } from "./Coins";
import { Fade } from "./Fade";
import { PayMark } from "./PayMark";

/** One fixed canvas behind the landing page. One WebGL context for the whole page. */
export default function Scene() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 8], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 4, 5]} intensity={2.4} />
        <pointLight position={[-5, -2, 3]} intensity={30} color="#fcff52" distance={14} />
        <PayMark />
        <Coins />
        <Fade />
      </Canvas>
    </div>
  );
}
