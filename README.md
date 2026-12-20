# Motion Lab

A CSS animation playground. Pick an animation, change the timing and easing, watch it play, and copy the CSS into your own project.

![Motion Lab](docs/screenshot.png)

## What's inside

1. **Keyframe playground.** Twelve ready-made animations (bounce, slide in, pop, shake, jelly, flip and more) on a ball, card, button, emoji or text. Change the duration, delay, easing, repeats, direction and fill mode. The `@keyframes` rule and `animation` line update as you go.
2. **Easing curves.** Drag two handles to shape your own `cubic-bezier()`, then race it against `linear`, `ease-in`, `ease-out` and `ease-in-out`. Every ball takes 1.5 seconds; only the speed along the way changes. Send your curve back to the playground with one tap.
3. **Hover effects.** Six `transition` effects (lift, grow, shine, underline, glow, tilt). The CSS shown is the exact CSS running on the page.

It respects `prefers-reduced-motion`: if your device asks for less motion, nothing plays until you press Play. Your last animation, element and curve are saved with `localStorage`.

## Run it yourself

```bash
npm install
npm run dev
npm run build    # static site in ./dist
```

Plain HTML, CSS and TypeScript built with [Vite](https://vite.dev), no libraries. Deployed to GitHub Pages by `.github/workflows/pages.yml`.

Made with AI (Claude) for [Tinkerbin](https://tinkerbin.co.uk).

## Licence

MIT
