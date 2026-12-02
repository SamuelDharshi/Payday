"use client";

import { ArrowLeftRight, Send, SlidersHorizontal } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { sceneState } from "../lib/scene-state";

const STEPS = [
  { icon: SlidersHorizontal, title: "Set the limits", text: "Pick who gets paid and how much. The wallet enforces it, not the agent." },
  { icon: ArrowLeftRight, title: "The agent swaps", text: "It asks for a live USD₮ to cNGN quote and swaps at that rate." },
  { icon: Send, title: "They get naira", text: "cNGN lands in each wallet. Every step has a receipt." },
];

/** Pinned for a few screens. Scroll drives the coins across the 3D scene. */
export function HowItWorks() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sceneState.reducedMotion = reduced;
    if (reduced) {
      setStill(true);
      sceneState.mix = 0;
      return;
    }
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: "+=240%",
        pin: true,
        scrub: true,
        onToggle: (self) => {
          sceneState.mix = self.isActive ? 1 : 0;
        },
        onUpdate: (self) => {
          sceneState.flow = self.progress;
          setActive(Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length)));
        },
      });
    }, section);
    return () => {
      ctx.revert();
      sceneState.mix = 0;
      sceneState.flow = 0;
    };
  }, []);

  return (
    <section id="how" ref={section} className="relative z-10 flex min-h-svh items-center">
      <div className="mx-auto w-full max-w-[1100px] px-4 py-20">
        <h2 className="font-display text-[clamp(1.8rem,4vw,2.8rem)] leading-tight">From dollars to naira</h2>
        <ol className="mt-10 grid max-w-md gap-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const on = still || index === active;
            return (
              <li
                key={step.title}
                className={`flex gap-4 rounded-2xl border p-4 transition-all duration-300 ease-out ${
                  on ? "border-line-strong bg-surface/80 backdrop-blur-sm" : "border-transparent opacity-40"
                }`}
              >
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${
                    on ? "bg-accent text-accent-ink" : "bg-surface-2 text-muted"
                  }`}
                >
                  <Icon size={20} />
                </span>
                <div>
                  <h3 className="font-sub text-lg font-medium">{step.title}</h3>
                  <p className="mt-1 text-sm text-muted">{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
