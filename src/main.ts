import { EASINGS, HOVERS, PRESETS, type Preset } from "./presets";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

// ---------- Saved settings (localStorage can be blocked in some frames) ----------
const STORE = "motion-lab:v1";
type Saved = { preset: string; target: string; bez: [number, number, number, number] };
function load(): Partial<Saved> {
  try { return JSON.parse(localStorage.getItem(STORE) ?? "{}"); } catch { return {}; }
}
function save(s: Saved) {
  try { localStorage.setItem(STORE, JSON.stringify(s)); } catch { /* not saved, that's fine */ }
}
const saved = load();

if (matchMedia("(prefers-reduced-motion: reduce)").matches) $("reduced").hidden = false;

// ---------- 1. Keyframe playground ----------
const TARGETS: [string, string, string][] = [
  ["ball", "⚪", "Ball"],
  ["card", "🃏", "Card"],
  ["button", "🔘", "Button"],
  ["star", "⭐", "Emoji"],
  ["text", "Aa", "Text"],
];

const target = $("target");
const presetSel = $<HTMLSelectElement>("preset");
const easingSel = $<HTMLSelectElement>("easing");
const duration = $<HTMLInputElement>("duration");
const delay = $<HTMLInputElement>("delay");
const iterations = $<HTMLSelectElement>("iterations");
const direction = $<HTMLSelectElement>("direction");
const fill = $<HTMLSelectElement>("fill");
const cssOut = $("css-out");
const kfStyle = document.createElement("style");
document.head.appendChild(kfStyle);

let bez: [number, number, number, number] = saved.bez ?? [0.25, 0.1, 0.25, 1];
let currentTarget = saved.target ?? "ball";
let paused = false;

const bezString = () => `cubic-bezier(${bez.map((n) => +n.toFixed(2)).join(", ")})`;

for (const p of PRESETS) presetSel.add(new Option(p.name, p.id));
function fillEasings() {
  const keep = easingSel.value;
  easingSel.innerHTML = "";
  for (const [label, value] of EASINGS) easingSel.add(new Option(label, value));
  easingSel.add(new Option(`Your curve: ${bezString()}`, "custom"));
  if (keep) easingSel.value = keep;
}
fillEasings();

const targetsBox = $("targets");
for (const [id, icon, label] of TARGETS) {
  const b = document.createElement("button");
  b.type = "button";
  b.dataset.t = id;
  b.title = label;
  b.setAttribute("aria-label", label);
  b.textContent = icon;
  b.onclick = () => { currentTarget = id; renderTarget(); play(); persist(); };
  targetsBox.appendChild(b);
}

function renderTarget() {
  target.className = `target t-${currentTarget}`;
  target.textContent = currentTarget === "card" ? "" : currentTarget === "button" ? "Click me" : currentTarget === "star" ? "⭐" : currentTarget === "text" ? "Hello!" : "";
  if (currentTarget === "card") target.innerHTML = `<span class="card-top"></span><span class="card-line"></span><span class="card-line short"></span>`;
  for (const b of targetsBox.querySelectorAll<HTMLButtonElement>("button")) b.setAttribute("aria-pressed", String(b.dataset.t === currentTarget));
}

function currentPreset(): Preset {
  return PRESETS.find((p) => p.id === presetSel.value) ?? PRESETS[0];
}

function easingValue() {
  return easingSel.value === "custom" ? bezString() : easingSel.value;
}

function cssText() {
  const p = currentPreset();
  const shorthand = `${p.id} ${duration.value}ms ${easingValue()}${+delay.value ? ` ${delay.value}ms` : ""} ${iterations.value} ${direction.value} ${fill.value}`;
  return { keyframes: `@keyframes ${p.id} {\n  ${p.keyframes}\n}`, shorthand };
}

function highlightCss(src: string) {
  const esc = src.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return esc
    .replace(/(@keyframes)\s+([\w-]+)/g, '<span class="k">$1</span> <span class="n">$2</span>')
    .replace(/^(\s*)([\w%, .-]+)(\s*\{)/gm, '$1<span class="s">$2</span>$3')
    .replace(/([\w-]+)(:\s)/g, '<span class="p">$1</span>$2')
    .replace(/(?<![#\w.-])(-?\d+\.?\d*)(ms|px|deg|%)?/g, '<span class="v">$1$2</span>')
}

function updateOutputs() {
  $("o-duration").textContent = `${duration.value}ms`;
  $("o-delay").textContent = `${delay.value}ms`;
  const { keyframes, shorthand } = cssText();
  const full = `${keyframes}\n\n.thing {\n  animation: ${shorthand};\n}`;
  cssOut.innerHTML = highlightCss(full);
  cssOut.dataset.raw = full;
  $("tip").textContent = "💡 " + currentPreset().tip;
}

function play() {
  const { keyframes, shorthand } = cssText();
  kfStyle.textContent = keyframes;
  target.style.animation = "none";
  void target.offsetWidth; // restart the animation
  target.style.animation = shorthand;
  target.style.animationPlayState = "running";
  paused = false;
  $("btn-pause").textContent = "❚❚ Pause";
}

$("btn-play").onclick = play;
$("btn-pause").onclick = () => {
  paused = !paused;
  target.style.animationPlayState = paused ? "paused" : "running";
  $("btn-pause").textContent = paused ? "▶ Resume" : "❚❚ Pause";
};

function applyPreset() {
  const p = currentPreset();
  duration.value = String(p.duration);
  delay.value = "0";
  const known = EASINGS.some(([, v]) => v === p.easing);
  easingSel.value = known ? p.easing : "ease";
  iterations.value = p.iterations;
  direction.value = p.direction;
  fill.value = "both";
}

presetSel.onchange = () => { applyPreset(); updateOutputs(); play(); persist(); };
for (const el of [duration, delay]) el.oninput = () => { updateOutputs(); };
for (const el of [duration, delay]) el.onchange = () => { play(); };
for (const el of [easingSel, iterations, direction, fill]) el.onchange = () => { updateOutputs(); play(); };

function persist() { save({ preset: presetSel.value, target: currentTarget, bez }); }

// ---------- Copy (clipboard is often blocked in frames, so fall back to selecting) ----------
document.addEventListener("click", async (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-copy]");
  if (!btn) return;
  const el = $(btn.dataset.copy!);
  const text = el.dataset.raw ?? el.textContent ?? "";
  const msg = btn.parentElement!.querySelector<HTMLElement>("[role=status]")!;
  try {
    await navigator.clipboard.writeText(text);
    msg.textContent = "Copied!";
  } catch {
    const sel = getSelection();
    const r = document.createRange();
    r.selectNodeContents(el);
    sel?.removeAllRanges();
    sel?.addRange(r);
    msg.textContent = "Selected. Press Ctrl+C (⌘C on a Mac).";
  }
  setTimeout(() => (msg.textContent = ""), 3000);
});

// ---------- 2. Easing curve editor ----------
const svg = $("curve") as unknown as SVGSVGElement;
const NS = "http://www.w3.org/2000/svg";
const S = 200; // the unit square is drawn 200px wide, y flipped
const mk = (tag: string, attrs: Record<string, string | number>) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  svg.appendChild(el);
  return el;
};
mk("rect", { x: 0, y: 0, width: S, height: S, class: "c-box" });
for (let i = 1; i < 4; i++) {
  mk("line", { x1: (S * i) / 4, y1: 0, x2: (S * i) / 4, y2: S, class: "c-grid" });
  mk("line", { x1: 0, y1: (S * i) / 4, x2: S, y2: (S * i) / 4, class: "c-grid" });
}
mk("text", { x: 0, y: S + 18, class: "c-lab" }).textContent = "time →";
const progressLabel = mk("text", { x: -6, y: -6, class: "c-lab", transform: `rotate(-90 -6 -6)` });
progressLabel.textContent = "";
const arm1 = mk("line", { class: "c-arm" });
const arm2 = mk("line", { class: "c-arm" });
const path = mk("path", { class: "c-path" });
const h1 = mk("circle", { r: 11, class: "c-h c-h1", tabindex: 0 });
const h2 = mk("circle", { r: 11, class: "c-h c-h2", tabindex: 0 });
mk("circle", { cx: 0, cy: S, r: 4, class: "c-end" });
mk("circle", { cx: S, cy: 0, r: 4, class: "c-end" });

const px = (x: number) => x * S;
const py = (y: number) => S - y * S;

function drawCurve() {
  const [x1, y1, x2, y2] = bez;
  path.setAttribute("d", `M0 ${S} C ${px(x1)} ${py(y1)}, ${px(x2)} ${py(y2)}, ${S} 0`);
  arm1.setAttribute("x1", "0"); arm1.setAttribute("y1", String(S)); arm1.setAttribute("x2", String(px(x1))); arm1.setAttribute("y2", String(py(y1)));
  arm2.setAttribute("x1", String(S)); arm2.setAttribute("y1", "0"); arm2.setAttribute("x2", String(px(x2))); arm2.setAttribute("y2", String(py(y2)));
  h1.setAttribute("cx", String(px(x1))); h1.setAttribute("cy", String(py(y1)));
  h2.setAttribute("cx", String(px(x2))); h2.setAttribute("cy", String(py(y2)));
  $("bez-out").textContent = bezString();
  const opt = [...easingSel.options].find((o) => o.value === "custom");
  if (opt) opt.text = `Your curve: ${bezString()}`;
}

let dragging: 0 | 1 | 2 = 0;
function toUnit(e: PointerEvent) {
  const pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY;
  const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
  const x = Math.min(1, Math.max(0, p.x / S));
  const y = Math.min(1.6, Math.max(-0.6, (S - p.y) / S)); // y can overshoot, x can't
  return [x, y] as const;
}
for (const [h, i] of [[h1, 1], [h2, 2]] as const) {
  h.addEventListener("pointerdown", (e) => {
    dragging = i;
    (e.target as Element).setPointerCapture((e as PointerEvent).pointerId);
    e.preventDefault();
  });
  h.addEventListener("keydown", (e) => {
    const k = (e as KeyboardEvent).key;
    const d = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02] }[k];
    if (!d) return;
    e.preventDefault();
    const o = i === 1 ? 0 : 2;
    bez[o] = Math.min(1, Math.max(0, bez[o] + d[0]));
    bez[o + 1] = Math.min(1.6, Math.max(-0.6, bez[o + 1] + d[1]));
    drawCurve(); persist();
  });
}
svg.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const [x, y] = toUnit(e);
  if (dragging === 1) { bez[0] = x; bez[1] = y; } else { bez[2] = x; bez[3] = y; }
  drawCurve();
});
const endDrag = () => { if (dragging) { dragging = 0; persist(); } };
svg.addEventListener("pointerup", endDrag);
svg.addEventListener("pointercancel", endDrag);

const BEZ_PRESETS: [string, [number, number, number, number]][] = [
  ["ease", [0.25, 0.1, 0.25, 1]],
  ["ease-in", [0.42, 0, 1, 1]],
  ["ease-out", [0, 0, 0.58, 1]],
  ["ease-in-out", [0.42, 0, 0.58, 1]],
  ["back out", [0.34, 1.56, 0.64, 1]],
  ["back in", [0.36, 0, 0.66, -0.56]],
];
const chips = $("bez-presets");
for (const [name, v] of BEZ_PRESETS) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "chip";
  b.textContent = name;
  b.onclick = () => { bez = [...v]; drawCurve(); persist(); };
  chips.appendChild(b);
}

$("use-curve").onclick = () => {
  easingSel.value = "custom";
  updateOutputs();
  $("play").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  setTimeout(play, 350);
};

// Race lanes
const race = $("race");
const LANES: [string, () => string, string][] = [
  ["linear", () => "linear", "#a5b4fc"],
  ["ease-in", () => "ease-in", "#fda4af"],
  ["ease-out", () => "ease-out", "#86efac"],
  ["ease-in-out", () => "ease-in-out", "#fde047"],
  ["your curve", bezString, "#f0abfc"],
];
const balls: HTMLElement[] = [];
for (const [name, , colour] of LANES) {
  const lane = document.createElement("div");
  lane.className = "lane";
  lane.innerHTML = `<span class="lane-name">${name}</span><span class="track"><span class="runner" style="background:${colour}"></span></span>`;
  race.appendChild(lane);
  balls.push(lane.querySelector<HTMLElement>(".runner")!);
}
$("btn-race").onclick = () => {
  balls.forEach((b, i) => {
    const dist = b.parentElement!.clientWidth - b.offsetWidth;
    b.getAnimations().forEach((a) => a.cancel());
    b.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dist}px)` }], {
      duration: 1500, easing: LANES[i][1](), fill: "forwards",
    });
  });
};

// ---------- 3. Hover gallery ----------
const gallery = $("gallery");
const galleryCss = document.createElement("style");
galleryCss.textContent = HOVERS.map((h) => h.css.replace(/^\.([\w-]+)/gm, ".gallery .fx-$1")).join("\n");
document.head.appendChild(galleryCss);
for (const h of HOVERS) {
  const card = document.createElement("article");
  card.className = "fx-card";
  const demo = h.id === "underline"
    ? `<a href="#hover" class="fx-underline fx-link">${h.label}</a>`
    : `<div class="fx-demo fx-${h.id}" tabindex="0">${h.label}</div>`;
  card.innerHTML = `<div class="fx-stage">${demo}</div><div class="fx-meta"><h3>${h.name}</h3><button type="button" class="btn small" data-copy="fx-code-${h.id}">Copy</button><span role="status" class="fx-msg"></span></div><pre id="fx-code-${h.id}"></pre>`;
  const pre = card.querySelector("pre")!;
  pre.dataset.raw = h.css;
  pre.innerHTML = highlightCss(h.css);
  gallery.appendChild(card);
}
// Keep the underline demo link from jumping the page.
gallery.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest(".fx-link")) e.preventDefault(); });

// ---------- Start ----------
presetSel.value = saved.preset && PRESETS.some((p) => p.id === saved.preset) ? saved.preset : "bounce";
applyPreset();
renderTarget();
drawCurve();
updateOutputs();
// Play once on load unless the person asked for reduced motion.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) play();

// Exposed for automated checks.
(window as unknown as { __lab: object }).__lab = { play, get bez() { return bez; }, set bez(v: [number, number, number, number]) { bez = v; drawCurve(); } };
