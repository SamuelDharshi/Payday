"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { sceneState } from "../../lib/scene-state";

/** The Payday mark, extruded: a bar and a half-disc with a slit between them. Same geometry as logo.svg. */
function buildGeometry() {
  const bar = new THREE.Shape();
  bar.moveTo(-1.6, -1.2);
  bar.lineTo(-0.4, -1.2);
  bar.lineTo(-0.4, 1.2);
  bar.lineTo(-1.6, 1.2);
  bar.closePath();

  const bowl = new THREE.Shape();
  bowl.moveTo(0.4, 1.2);
  bowl.lineTo(0.8, 1.2);
  bowl.absarc(0.8, 0.4, 0.8, Math.PI / 2, -Math.PI / 2, true);
  bowl.lineTo(0.4, -0.4);
  bowl.closePath();

  const options = { depth: 0.55, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 40 };
  const geometry = new THREE.ExtrudeGeometry([bar, bowl], options);
  geometry.center();
  return geometry;
}

export function PayMark() {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(buildGeometry, []);
  const { viewport, pointer } = useThree();
  const spin = useRef(0);
  const placed = useRef(false);

  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;
    const wide = viewport.width > 7;
    const heroX = wide ? viewport.width * 0.25 : 0;
    const flowX = wide ? viewport.width * 0.22 : 0;
    const heroY = wide ? 0 : viewport.height * 0.27;
    const flowY = wide ? 0 : viewport.height * 0.1;
    const away = sceneState.mix;
    const t = placed.current ? 1 - Math.exp(-delta * 3) : 1; // first frame lands on target, no visible shrink
    placed.current = true;
    node.position.x += (heroX + (flowX - heroX) * away - node.position.x) * t;
    node.position.y += (heroY + (flowY - heroY) * away + Math.sin(performance.now() / 1600) * 0.08 - node.position.y) * t;
    const scale = (1 - away * 0.78) * (wide ? 0.58 : 0.4);
    node.scale.setScalar(node.scale.x + (scale - node.scale.x) * t);
    if (!sceneState.reducedMotion) spin.current += delta * 0.35;
    node.rotation.y += (spin.current + pointer.x * 0.5 - node.rotation.y) * t;
    node.rotation.x += (-pointer.y * 0.25 - node.rotation.x) * t;
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#fcff52" metalness={0.35} roughness={0.32} />
      </mesh>
    </group>
  );
}
