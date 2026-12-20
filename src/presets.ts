export type Preset = {
  id: string;
  name: string;
  keyframes: string; // the inside of @keyframes { ... }
  duration: number;
  easing: string;
  iterations: string;
  direction: string;
  tip: string;
};

export const PRESETS: Preset[] = [
  {
    id: "bounce", name: "Bounce", duration: 900, easing: "ease-in-out", iterations: "infinite", direction: "normal",
    keyframes: `0%, 100% { transform: translateY(0) scale(1, 1); }
  10% { transform: translateY(0) scale(1.15, 0.85); }
  45% { transform: translateY(-80px) scale(0.95, 1.05); }
  80% { transform: translateY(0) scale(1.1, 0.9); }`,
    tip: "Squashing it at the bottom and stretching it at the top makes the bounce feel springy. Animators call this squash and stretch.",
  },
  {
    id: "slide-in", name: "Slide in", duration: 700, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", iterations: "1", direction: "normal",
    keyframes: `from { transform: translateX(-160px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }`,
    tip: "The 'back out' easing overshoots a little and settles, which feels lively. Try it with plain ease-out to compare.",
  },
  {
    id: "fade", name: "Fade in", duration: 800, easing: "ease-out", iterations: "1", direction: "normal",
    keyframes: `from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }`,
    tip: "A tiny upward move with the fade makes it feel like the element is arriving, not just appearing.",
  },
  {
    id: "pop", name: "Pop", duration: 500, easing: "ease-out", iterations: "1", direction: "normal",
    keyframes: `0% { transform: scale(0); }
  70% { transform: scale(1.15); }
  100% { transform: scale(1); }`,
    tip: "Going past full size at 70% and coming back gives a satisfying pop. Great for badges and likes.",
  },
  {
    id: "spin", name: "Spin", duration: 1200, easing: "linear", iterations: "infinite", direction: "normal",
    keyframes: `from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }`,
    tip: "Spinners use linear easing, so they never seem to speed up or slow down.",
  },
  {
    id: "shake", name: "Shake", duration: 500, easing: "ease-in-out", iterations: "1", direction: "normal",
    keyframes: `0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-12px); }
  40%, 80% { transform: translateX(12px); }`,
    tip: "A quick shake is the classic 'wrong password' signal. Keep it short.",
  },
  {
    id: "pulse", name: "Pulse", duration: 1400, easing: "ease-in-out", iterations: "infinite", direction: "normal",
    keyframes: `0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(240, 171, 252, 0.7); }
  50% { transform: scale(1.06); box-shadow: 0 0 0 18px rgba(240, 171, 252, 0); }`,
    tip: "Animating the shadow as well as the size gives a soft ring that spreads out, like a heartbeat.",
  },
  {
    id: "wiggle", name: "Wiggle", duration: 800, easing: "ease-in-out", iterations: "infinite", direction: "normal",
    keyframes: `0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-12deg); }
  75% { transform: rotate(12deg); }`,
    tip: "Good for a notification bell. Try 2 or 3 repeats instead of forever, so it doesn't get annoying.",
  },
  {
    id: "float", name: "Float", duration: 1800, easing: "ease-in-out", iterations: "infinite", direction: "alternate",
    keyframes: `from { transform: translateY(0); }
  to { transform: translateY(-18px); }`,
    tip: "alternate plays it forwards then backwards, so a simple two-step animation becomes a smooth loop.",
  },
  {
    id: "flip", name: "Flip", duration: 1200, easing: "ease-in-out", iterations: "infinite", direction: "normal",
    keyframes: `from { transform: perspective(400px) rotateY(0deg); }
  to { transform: perspective(400px) rotateY(360deg); }`,
    tip: "perspective() adds depth, so the flip looks 3D instead of just squashing flat.",
  },
  {
    id: "jelly", name: "Jelly", duration: 900, easing: "ease-out", iterations: "1", direction: "normal",
    keyframes: `0%, 100% { transform: scale(1, 1); }
  30% { transform: scale(1.25, 0.75); }
  40% { transform: scale(0.75, 1.25); }
  50% { transform: scale(1.15, 0.85); }
  65% { transform: scale(0.95, 1.05); }
  75% { transform: scale(1.05, 0.95); }`,
    tip: "Each wobble is smaller than the last, like real jelly settling down.",
  },
  {
    id: "typing", name: "Colour cycle", duration: 3000, easing: "linear", iterations: "infinite", direction: "normal",
    keyframes: `0%, 100% { filter: hue-rotate(0deg); }
  50% { filter: hue-rotate(180deg); }`,
    tip: "You can animate filters too. hue-rotate shifts every colour around the colour wheel.",
  },
];

export const EASINGS: [string, string][] = [
  ["linear", "linear"],
  ["ease", "ease"],
  ["ease-in", "ease-in"],
  ["ease-out", "ease-out"],
  ["ease-in-out", "ease-in-out"],
  ["Back out (overshoot)", "cubic-bezier(0.34, 1.56, 0.64, 1)"],
  ["Back in (wind up)", "cubic-bezier(0.36, 0, 0.66, -0.56)"],
  ["Snappy", "cubic-bezier(0.2, 0.9, 0.1, 1)"],
  ["Steps (5)", "steps(5)"],
];

/** Hover effects for the transitions gallery. The CSS is both shown and injected, so it's always accurate. */
export const HOVERS: { id: string; name: string; css: string; label: string }[] = [
  {
    id: "lift", name: "Lift", label: "Hover me",
    css: `.lift {
  transition: transform 200ms ease-out, box-shadow 200ms ease-out;
}
.lift:hover {
  transform: translateY(-6px);
  box-shadow: 0 14px 28px rgba(0, 0, 0, 0.35);
}`,
  },
  {
    id: "grow", name: "Grow", label: "Hover me",
    css: `.grow {
  transition: transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.grow:hover {
  transform: scale(1.08);
}`,
  },
  {
    id: "shine", name: "Shine", label: "Hover me",
    css: `.shine {
  background: linear-gradient(110deg, #6d28d9 40%, #c4b5fd 50%, #6d28d9 60%);
  background-size: 250% 100%;
  background-position: 100% 0;
  transition: background-position 700ms ease;
}
.shine:hover {
  background-position: 0 0;
}`,
  },
  {
    id: "underline", name: "Underline", label: "Hover this link",
    css: `.underline {
  background: linear-gradient(currentColor, currentColor) no-repeat left bottom / 0% 2px;
  transition: background-size 300ms ease;
}
.underline:hover {
  background-size: 100% 2px;
}`,
  },
  {
    id: "glow", name: "Glow", label: "Hover me",
    css: `.glow {
  transition: box-shadow 300ms ease, border-color 300ms ease;
  border: 2px solid transparent;
}
.glow:hover {
  border-color: #67e8f9;
  box-shadow: 0 0 24px rgba(103, 232, 249, 0.6);
}`,
  },
  {
    id: "tilt", name: "Tilt", label: "Hover me",
    css: `.tilt {
  transition: transform 400ms ease;
}
.tilt:hover {
  transform: perspective(500px) rotateX(10deg) rotateY(-12deg);
}`,
  },
];
