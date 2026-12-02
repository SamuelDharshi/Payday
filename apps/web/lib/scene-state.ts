/** Shared between the scroll driver (DOM side) and the 3D scene (render loop). Plain numbers, no React state. */
export const sceneState = {
  /** 1 while the pinned flow section is on screen, else 0. The scene eases toward it. */
  mix: 0,
  /** Scroll progress inside the pinned flow section, 0 to 1. */
  flow: 0,
  /** Whole-page scroll progress, 0 to 1. */
  page: 0,
  /** Canvas opacity target: 1 on the hero and flow section, 0 after. */
  visible: 1,
  reducedMotion: false,
  /** Set by the canvas so the page can restart rendering after it paused. */
  wake: undefined as (() => void) | undefined,
};
