const stage = document.querySelector(".iso-stage");
const readout = document.querySelector("[data-readout]");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const slots = {};
for (const el of stage.querySelectorAll("[data-slot]")) slots[el.dataset.slot] = { el, inner: el.firstElementChild, was: {} };

function draw() {
  const put = pose(view(m));
  for (const id in put) {
    const slot = slots[id], p = put[id], was = slot.was, on = p.on !== false;
    if (on !== was.on) { slot.el.style.display = on ? "" : "none"; was.on = on; }
    if (!on) continue;
    if (p.html !== undefined && p.html !== was.html) { slot.inner.innerHTML = p.html; was.html = p.html; }
    if (p.t !== undefined && p.t !== was.t) { slot.inner.setAttribute("transform", p.t); was.t = p.t; }
    const clip = !!p.clip;
    if (id in CLIPS && clip !== was.clip) { if (clip) slot.el.setAttribute("clip-path", `url(#${CLIPS[id]})`); else slot.el.removeAttribute("clip-path"); was.clip = clip; }
  }
  const text = say(m);
  if (readout.textContent !== text) readout.textContent = text;
}

let m = newMachine();
let frame = 0, last = 0, visible = false, holding = false, held = 0, touring = !calm.matches, tour = 0, idle = 0;

// Idle tour: a full bucket, two lone requests, then a burst of 20, then rest until it is full again.
const TOUR = [[1.6, 1], [3.4, 1], [6, 20]];
const TOUR_END = 25;

function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
  last = now;
  if (touring) {
    const was = tour;
    tour += dt;
    for (const [t, n] of TOUR) if (was < t && tour >= t) request(m, n);
    if (tour >= TOUR_END) { tour = 0; m.bucket.allowed = m.bucket.rejected = m.bucket.spilled = 0; }
  }
  if (holding) { held += dt; if (held > 0.35 && m.queue < 1) request(m); if (held > 0.35) m.pressing = 0.14; }
  for (let i = 0; i < 6; i++) step(m, dt / 6);
  draw();
  frame = visible && !calm.matches ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible && !calm.matches) { last = 0; frame = requestAnimationFrame(tick); } };

// Reduced motion: the same model, shown as a new still after each event.
function settle(seconds) { for (let i = 0; i < seconds * 240; i++) step(m, 1 / 240); }
let calmTimer = 0;
function calmLoop() {
  clearInterval(calmTimer);
  if (calm.matches) calmTimer = setInterval(() => { if (visible && (m.bucket.tokens < 8)) { settle(1); draw(); } }, 1000);
  else run();
}

function takeOver() {
  if (touring) { touring = false; m.queue = 0; m.bucket.allowed = m.bucket.rejected = m.bucket.spilled = 0; }
  clearTimeout(idle);
  idle = setTimeout(() => { if (!calm.matches && !holding) { touring = true; tour = 0; } }, 15000);
}
function press() {
  takeOver();
  if (m.queue < 40) request(m);
  if (calm.matches) { settle(1.9); draw(); }
}
function setRate(by, wrap) {
  takeOver();
  const i = RATES.indexOf(m.rate) + by;
  m.rate = RATES[wrap ? i % RATES.length : Math.max(0, Math.min(RATES.length - 1, i))];
  if (calm.matches) { m.knob = ANGLES[RATES.indexOf(m.rate)]; draw(); }
}

stage.addEventListener("pointerdown", (event) => {
  if (event.button) return;
  if (event.target.closest('[data-slot="knob"]')) { setRate(1, true); return; }
  holding = true; held = 0; press();
});
for (const name of ["pointerup", "pointercancel", "blur"]) addEventListener(name, () => { holding = false; });
stage.addEventListener("contextmenu", (event) => { if (holding) event.preventDefault(); });
stage.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key === "Enter") { event.preventDefault(); if (!event.repeat) press(); else if (m.queue < 1) press(); }
  else if (event.key === "b" || event.key === "B") { takeOver(); if (m.queue < 40) request(m, 20); if (calm.matches) { settle(9.5); draw(); } }
  else if (event.key === "ArrowUp" || event.key === "ArrowRight") { event.preventDefault(); setRate(1); }
  else if (event.key === "ArrowDown" || event.key === "ArrowLeft") { event.preventDefault(); setRate(-1); }
});
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; run(); }, { rootMargin: "80px 0px" }).observe(stage);
calm.addEventListener("change", () => { touring = !calm.matches; calmLoop(); });
calmLoop();
draw();
