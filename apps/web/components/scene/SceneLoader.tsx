"use client";

import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";
import { sceneState } from "../../lib/scene-state";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

/** Loads the canvas on the client only, and hides it once the page moves past the flow section. */
export function SceneLoader({ endTrigger }: { endTrigger: string }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: endTrigger,
        start: "top 85%",
        // Measured last, after the pinned section has added its scroll space.
        refreshPriority: -1,
        onEnter: () => (sceneState.visible = 0),
        onLeaveBack: () => {
          sceneState.visible = 1;
          sceneState.wake?.();
        },
      });
    });
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(frame);
      ctx.revert();
    };
  }, [endTrigger]);

  return <Scene />;
}
