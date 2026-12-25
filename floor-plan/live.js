const stage = document.querySelector(".iso-stage"), readout = document.querySelector("[data-readout]");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const plans = Object.fromEntries(CUTS.map((c) => [c, planOf(c)]));
const slots = {};
for (const el of stage.querySelectorAll("[data-slot]")) slots[el.dataset.slot] = { inner: el.firstElementChild, was: {} };
let plan = plans[12], t = calm.matches ? plan.home : 0, goal = null, wanted = 12, resumeAt = 0, clock = 0;
let ui = { knob: ANGLES[0], press: 0 }, pressing = 0, inks = [], poche = null, inkWas = [];

function wire() {
  inks = [...slots.ink.inner.querySelectorAll("[data-ink]")]; poche = slots.ink.inner.querySelector("[data-poche]"); inkWas = [];
}
function swap(cut) {
  plan = plans[cut];
  const v = variant(plan);
  for (const id in v) slots[id].inner.innerHTML = v[id];
  wire();
}
function draw() {
  const s = stateAt(plan, t), put = pose(plan, s, ui);
  for (const id in put) {
    const { inner, was } = slots[id], p = put[id];
    if (p.html !== undefined && p.html !== was.html) { inner.innerHTML = p.html; was.html = p.html; }
    if (p.t !== undefined && p.t !== was.t) { inner.setAttribute("transform", p.t); was.t = p.t; }
  }
  inks.forEach((el, i) => { const a = shown(plan, s, i); if (inkWas[i] !== a) { el.style.display = a ? "" : "none"; el.style.opacity = a; inkWas[i] = a; } });
  poche.style.opacity = pocheAt(plan, s);
  slots.ink.inner.style.opacity = s.ink;
  const text = say(plan, s);
  if (readout.textContent !== text) readout.textContent = text;
}

let frame = 0, last = 0, visible = false;
let advance = function (dt) {
  clock += dt;
  if (goal === null) { if (clock >= resumeAt) t += dt; }
  else { t += dt * Math.max(1, Math.min(9, 1.5 + (goal - t) * 2.2)); if (t >= goal) { t = goal; goal = null; resumeAt = clock + 4; } }
  if (t >= plan.end) { t = 0; if (plan.cut !== wanted) swap(wanted); if (goal !== null || resumeAt > clock) { goal = null; resumeAt = 0; } }
  ui.knob += (ANGLES[CUTS.indexOf(wanted)] - ui.knob) * (1 - Math.exp(-dt / 0.09));
  pressing = Math.max(0, pressing - dt);
  ui.press += ((pressing > 0 ? 1 : 0) - ui.press) * (1 - Math.exp(-dt / 0.04));
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
  last = now;
  advance(dt); draw();
  frame = visible && !calm.matches ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible && !calm.matches) { last = 0; frame = requestAnimationFrame(tick); } };

// Each step stops where that step is finished: roof off, walls, openings, fixtures, whole plan.
const marks = () => [0, ...plan.ends.slice(0, 4), plan.home];
function go(by) {
  pressing = 0.14;
  const list = marks(), from = goal ?? t;
  if (by > 0) {
    const next = list.find((m) => m > from + 0.05);
    if (next === undefined) { if (calm.matches) t = 0; else if (t < plan.close) t = plan.close; } else if (calm.matches) t = next; else goal = next;
  } else { const back = [...list].reverse().find((m) => m < from - 0.05); t = back ?? 0; goal = null; resumeAt = clock + 4; }
  if (calm.matches) draw();
}
function turn(cut) {
  if (cut === wanted) return;
  wanted = cut;
  if (calm.matches) { ui.knob = ANGLES[CUTS.indexOf(cut)]; const share = t >= plan.home; swap(cut); t = share ? plan.home : Math.min(t, plan.home); draw(); return; }
  goal = null; resumeAt = 0;
  if (plan.cut === cut) return;
  if (t < 0.3) { swap(cut); t = 0; } else if (t < plan.close) { quick = true; }
}
// A new cut height needs a new plan: close the house, then cut again.
let quick = false;
const plain = advance;
advance = function (dt) {
  if (quick) {
    if (t < plan.ends[0]) { t -= dt * 1.4; if (t <= 0) { t = 0; swap(wanted); quick = false; } clock += dt; ui.knob += (ANGLES[CUTS.indexOf(wanted)] - ui.knob) * (1 - Math.exp(-dt / 0.09)); return; }
    if (t < plan.home) { t = Math.min(plan.home, t + dt * 14); } else if (t < plan.close) t = plan.close; else quick = false;
  }
  plain(dt);
};
stage.addEventListener("click", (event) => { if (event.target.closest('[data-slot="knob"]')) turn(wanted === 12 ? 6 : 12); else go(1); });
stage.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "arrowright" || key === " " || key === "enter") go(1);
  else if (key === "arrowleft") go(-1);
  else if (key === "c") turn(wanted === 12 ? 6 : 12);
  else return;
  event.preventDefault();
});
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; run(); }, { rootMargin: "80px 0px" }).observe(stage);
calm.addEventListener("change", () => { if (calm.matches) { t = plan.home; draw(); } else run(); });
wire();
draw();
