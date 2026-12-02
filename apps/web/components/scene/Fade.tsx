"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { sceneState } from "../../lib/scene-state";

/** Eases the canvas in and out, and stops rendering while it is invisible. */
export function Fade() {
  const setFrameloop = useThree((state) => state.setFrameloop);

  useEffect(() => {
    sceneState.wake = () => setFrameloop("always");
    return () => {
      sceneState.wake = undefined;
    };
  }, [setFrameloop]);

  useFrame((state, delta) => {
    const element = state.gl.domElement;
    const current = Number(element.style.opacity || "1");
    const next = current + (sceneState.visible - current) * (1 - Math.exp(-delta * 6));
    element.style.opacity = String(next);
    if (next < 0.01 && sceneState.visible === 0) state.setFrameloop("never");
  });
  return null;
}
