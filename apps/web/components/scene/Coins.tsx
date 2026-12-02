"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { sceneState } from "../../lib/scene-state";

const COUNT = 22;
const FROM = new THREE.Color("#26a17b"); // USD₮ green
const TO = new THREE.Color("#f3f1ea"); // local currency, warm white
const dummy = new THREE.Object3D();
const color = new THREE.Color();

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/**
 * Coins orbit the mark on the hero. In the pinned flow section they line up in a stack
 * on the left (USD₮) and travel across an arc to a stack on the right (cNGN).
 */
export function Coins() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const { viewport } = useThree();
  const seeds = useMemo(
    () => Array.from({ length: COUNT }, (_, i) => ({ phase: (i / COUNT) * Math.PI * 2, lift: (i % 6) - 2.5, tilt: i * 0.37 })),
    [],
  );
  const mix = useRef(0);

  useLayoutEffect(() => {
    const instanced = mesh.current;
    if (!instanced) return;
    for (let i = 0; i < COUNT; i++) instanced.setColorAt(i, FROM);
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  }, []);

  useFrame((state, delta) => {
    const instanced = mesh.current;
    if (!instanced) return;
    mix.current += (sceneState.mix - mix.current) * (1 - Math.exp(-delta * 3));
    const time = sceneState.reducedMotion ? 0 : state.clock.elapsedTime;
    const wideFlow = viewport.width > 7;
    const span = wideFlow ? viewport.width * 0.19 : viewport.width * 0.3;
    const flowX = wideFlow ? viewport.width * 0.22 : 0;
    const wide = viewport.width > 7;
    const orbitCenterX = wide ? viewport.width * 0.25 : 0;
    const orbitCenterY = wide ? 0 : viewport.height * 0.27;

    for (let i = 0; i < COUNT; i++) {
      const seed = seeds[i]!;
      // Hero layout: a tilted ring around the mark.
      const angle = seed.phase + time * 0.22;
      const radius = wide ? 1.95 : Math.min(1.15, viewport.width * 0.34);
      const ox = orbitCenterX + Math.cos(angle) * radius;
      const oy = orbitCenterY + Math.sin(angle * 1.0) * radius * 0.42 + Math.sin(angle * 2 + seed.tilt) * 0.12;
      const oz = Math.sin(angle) * radius * 0.7 - 0.6;

      // Flow layout: left stack to right stack along an arc, staggered per coin.
      const travel = smooth(sceneState.flow * 1.5 - (i / COUNT) * 0.5);
      const stack = (i % 8) * 0.17 - 0.6;
      const fx = flowX - span + travel * span * 2;
      const fy = stack + Math.sin(travel * Math.PI) * 1.1;
      const fz = Math.sin(travel * Math.PI) * 0.8;

      const m = smooth(mix.current);
      dummy.position.set(ox + (fx - ox) * m, oy + (fy - oy) * m, oz + (fz - oz) * m);
      dummy.rotation.set(Math.PI / 2 + Math.sin(time * 0.6 + seed.tilt) * 0.35 * (1 - m), time * 0.8 + seed.tilt, travel * Math.PI * 2 * m);
      dummy.scale.setScalar(wide ? 0.27 : 0.17);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
      color.copy(FROM).lerp(TO, m * travel);
      instanced.setColorAt(i, color);
    }
    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]}>
      <cylinderGeometry args={[1, 1, 0.16, 48]} />
      <meshStandardMaterial metalness={0.15} roughness={0.4} />
    </instancedMesh>
  );
}
