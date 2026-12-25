// The house, in decimetres (90 = 9.00 m), and the drawing made from it. No drawing code here.
export const W = 90, D = 70, WALL = 27, SILL = 9, HEAD = 21;
export const CUTS = [12, 6];

const walls = [
  [0, 0, 90, 3], [0, 67, 90, 70], [0, 0, 3, 70], [87, 0, 90, 70], // outside, 300 mm
  [3, 32, 87, 34], [35, 3, 37, 32], [55, 3, 57, 32], [55, 34, 57, 67], // inside, 200 mm
];
// Openings: u0, v0, u1, v1. Doors reach the floor, windows sit on a 0.90 m sill, both stop at 2.10 m.
export const doors = [
  { at: [40, 67, 49, 70], hinge: [40, 67], leaf: [40, 58], shut: [49, 67] },
  { at: [24, 32, 32, 34], hinge: [32, 32], leaf: [32, 24], shut: [24, 32] },
  { at: [42, 32, 49, 34], hinge: [49, 32], leaf: [49, 25], shut: [42, 32] },
  { at: [60, 32, 68, 34], hinge: [60, 32], leaf: [60, 24], shut: [68, 32] },
];
const passage = [55, 44, 57, 54];
export const windows = [
  [10, 67, 30, 70], [64, 67, 80, 70], [10, 0, 26, 3], [43, 0, 49, 3], [64, 0, 80, 3],
  [87, 44, 90, 58], [87, 10, 90, 24], [0, 44, 3, 60],
];
export const rooms = [["BED 1", 8.5, 28.6], ["BATH", 39.6, 24], ["BED 2", 69, 28.6], ["LIVING", 17, 63.4], ["KITCHEN", 61, 50]];

// Furniture: plan rectangles with a height; `on` marks a detail drawn on top of the one before it.
export const fixtures = [
  { r: [10, 3.4, 26, 23], h: 4.5 }, { r: [11, 4, 17.5, 8.4], h: 1.2, on: 4.5 }, { r: [18.5, 4, 25, 8.4], h: 1.2, on: 4.5 },
  { r: [29, 3.4, 34.6, 18], h: 20 },
  { r: [37.4, 3.4, 54.6, 10.4], h: 5.5, basin: 1.4 }, { r: [47.4, 13.6, 54.6, 17.6], h: 4 }, { r: [37.4, 13.6, 41.6, 20], h: 8.5, basin: 1 },
  { r: [68, 3.4, 84, 23], h: 4.5 }, { r: [69, 4, 75.5, 8.4], h: 1.2, on: 4.5 }, { r: [76.5, 4, 83, 8.4], h: 1.2, on: 4.5 },
  { r: [57.4, 4, 62.4, 19], h: 20 },
  { r: [3.6, 41, 11.6, 62], h: 4.2 }, { r: [3.6, 41, 5.8, 62], h: 3, on: 4.2 }, { r: [16.5, 46, 22, 57], h: 3.6 },
  { r: [29, 44, 38, 55], h: 7.4 }, { r: [25.4, 46.8, 28.4, 52.2], h: 4.6 }, { r: [38.6, 46.8, 41.6, 52.2], h: 4.6 },
  { r: [81, 34.4, 86.6, 66.6], h: 8.9, }, { r: [58, 61, 80.6, 66.6], h: 8.9 }, { r: [82, 47, 85.8, 55], h: 0, on: 8.9 }, { r: [68, 62, 75, 65.8], h: 0, on: 8.9 },
];

const inside = ([a, b, c, d], u, v) => u > a && u < c && v > b && v < d;
const steps = (list) => [...new Set(list)].sort((a, b) => a - b);

// The walls as a grid of cells, each with the height that is left standing below the cut.
export function gridOf(cut) {
  const holes = [...doors.map((d) => d.at), passage];
  const all = [...walls, ...holes, ...windows];
  const us = steps(all.flatMap((r) => [r[0], r[2]])), vs = steps(all.flatMap((r) => [r[1], r[3]]));
  const at = (i, j) => {
    if (i < 0 || j < 0 || i >= us.length - 1 || j >= vs.length - 1) return 0;
    const u = (us[i] + us[i + 1]) / 2, v = (vs[j] + vs[j + 1]) / 2;
    if (!walls.some((r) => inside(r, u, v))) return 0;
    if (cut < HEAD && holes.some((r) => inside(r, u, v))) return 0;
    if (cut < HEAD && windows.some((r) => inside(r, u, v))) return Math.min(cut, SILL);
    return cut;
  };
  return { us, vs, at };
}

// Outlines of everything the cut passes through: this is what a plan draws heaviest.
export function cutLoops(cut) {
  const { us, vs, at } = gridOf(cut), next = new Map(), key = (i, j) => `${i},${j}`;
  const add = (a, b) => { const k = key(...a); next.set(k, [...(next.get(k) ?? []), b]); };
  for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) {
    if (at(i, j) !== cut) continue;
    if (at(i, j - 1) !== cut) add([i, j], [i + 1, j]);
    if (at(i + 1, j) !== cut) add([i + 1, j], [i + 1, j + 1]);
    if (at(i, j + 1) !== cut) add([i + 1, j + 1], [i, j + 1]);
    if (at(i - 1, j) !== cut) add([i, j + 1], [i, j]);
  }
  const loops = [];
  for (const start of next.keys()) while (next.get(start)?.length) {
    let here = start.split(",").map(Number); const pts = [];
    do { pts.push([us[here[0]], vs[here[1]]]); here = next.get(key(...here)).pop(); } while (key(...here) !== start);
    loops.push(pts.filter((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]); }));
  }
  return loops;
}

const rect = ([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d], [a, b]];
const lengthOf = (pts) => pts.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const PARK = [6, -7];
export const STAGES = ["cut", "walls", "openings", "fixtures", "dimensions"];

// The sheet, stroke by stroke, in the order it is drawn.
function strokesOf(cut) {
  const out = [];
  const add = (stage, tone, pts, more) => out.push({ stage, tone, pts, ...more });
  for (const loop of cutLoops(cut)) add(1, "wall", [...loop, loop[0]]);
  for (const d of doors) {
    add(2, "mid", [d.hinge, d.leaf]);
    const [cx, cy] = d.hinge, a = Math.atan2(d.leaf[1] - cy, d.leaf[0] - cx), r = lengthOf([d.hinge, d.leaf]);
    let b = Math.atan2(d.shut[1] - cy, d.shut[0] - cx); if (b - a > Math.PI) b -= 2 * Math.PI; if (a - b > Math.PI) b += 2 * Math.PI;
    add(2, "thin", Array.from({ length: 13 }, (_, i) => { const t = a + ((b - a) * i) / 12; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }));
  }
  if (cut > SILL) for (const [a, b, c, d] of windows) for (const s of [0, 0.5, 1]) {
    add(2, s === 0.5 ? "mid" : "thin", c - a > d - b ? [[a, b + (d - b) * s], [c, b + (d - b) * s]] : [[a + (c - a) * s, b], [a + (c - a) * s, d]]);
  }
  for (const f of fixtures) {
    add(3, "thin", rect(f.r));
    if (f.basin) { const [a, b, c, d] = f.r, g = f.basin; add(3, "thin", rect([a + g, b + g, c - g, d - g])); }
  }
  const tick = (u, v) => [[u - 1.1, v + 1.1], [u + 1.1, v - 1.1]];
  for (const [text, u, v] of rooms) add(4, "text", [[u, v], [u + text.length * 2.5, v]], { text, size: 3.9 });
  add(4, "thin", [[0, 70], [0, 76.5]]); add(4, "thin", [[90, 70], [90, 76.5]]); add(4, "mid", [[90, 76.5], [0, 76.5]]);
  add(4, "mid", tick(0, 76.5)); add(4, "mid", tick(90, 76.5));
  add(4, "text", [[39, 75.4], [51, 75.4]], { text: "9.00 m", size: 3.9 });
  add(4, "thin", [[90, 70], [96.5, 70]]); add(4, "mid", [[96.5, 70], [96.5, 0]]); add(4, "thin", [[90, 0], [96.5, 0]]);
  add(4, "mid", tick(96.5, 0)); add(4, "mid", tick(96.5, 70));
  add(4, "text", [[95.4, 41], [95.4, 29]], { text: "7.00 m", size: 3.9, up: true });
  return out;
}

// Lay the strokes on a clock. Everything the machine shows is a function of this one time.
export const LIFT = 2.6;
const HOLD = 5;
export function planOf(cut) {
  let list = strokesOf(cut), t = LIFT + 0.3, here = PARK;
  const strokes = [], ends = [LIFT];
  for (let stage = 1; stage < STAGES.length; stage++) {
    let rest = list.filter((s) => s.stage === stage);
    while (rest.length) {
      if (stage < 4) rest.sort((a, b) => Math.hypot(a.pts[0][0] - here[0], a.pts[0][1] - here[1]) - Math.hypot(b.pts[0][0] - here[0], b.pts[0][1] - here[1]));
      const s = rest.shift(), hop = Math.hypot(s.pts[0][0] - here[0], s.pts[0][1] - here[1]);
      s.len = lengthOf(s.pts); s.leave = t; s.from = here; s.t0 = t + (hop < 0.01 ? 0 : 0.09 + hop / 300);
      s.t1 = s.t0 + s.len / (stage === 1 ? 130 : s.text ? 30 : 160);
      t = s.t1; here = s.pts[s.pts.length - 1]; strokes.push(s);
    }
    ends.push(t);
  }
  const home = t + 0.7, close = home + HOLD;
  return { cut, strokes, ends, last: here, drawn: t, home, close, end: close + LIFT, total: strokes.reduce((n, s) => n + s.len, 0) };
}

const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (6 * x - 15) + 10); };
export function along(pts, dist) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (dist >= d) { out.push(b); dist -= d; continue; }
    if (dist > 0) out.push([a[0] + ((b[0] - a[0]) * dist) / d, a[1] + ((b[1] - a[1]) * dist) / d]);
    break;
  }
  return out;
}

export function stateAt(plan, t) {
  const lift = t < plan.close ? ease((t - 0.3) / (LIFT - 0.3)) : 1 - ease((t - plan.close) / (LIFT - 0.3));
  const s = { t, cut: plan.cut, lift, ink: t < plan.close ? 1 : 1 - ease((t - plan.close) / 1.4), done: 0, part: null, tip: PARK, up: 1, length: 0 };
  s.stage = plan.ends.findIndex((e) => t < e); if (s.stage < 0) s.stage = 5;
  for (const k of plan.strokes) {
    if (t >= k.t1) { s.done += 1; s.length += k.len; s.tip = k.pts[k.pts.length - 1]; continue; }
    if (t >= k.t0) { const share = (t - k.t0) / (k.t1 - k.t0); s.part = along(k.pts, k.len * share); s.share = share; s.tip = s.part[s.part.length - 1]; s.up = 0; s.length += k.len * share; return s; }
    if (t >= k.leave) { const x = (t - k.leave) / (k.t0 - k.leave), e = ease(x); s.tip = [k.from[0] + (k.pts[0][0] - k.from[0]) * e, k.from[1] + (k.pts[0][1] - k.from[1]) * e]; s.up = k.leave < LIFT + 0.31 ? 1 - ease((x - 0.6) / 0.4) : Math.min(1, Math.sin(Math.PI * x) * 1.4); return s; }
    return s;
  }
  const e = ease((t - plan.drawn) / (plan.home - plan.drawn));
  s.tip = [plan.last[0] + (PARK[0] - plan.last[0]) * e, plan.last[1] + (PARK[1] - plan.last[1]) * e]; s.up = Math.min(1, e * 6);
  return s;
}

export const say = (plan, s) => {
  const cut = `cut at ${(plan.cut / 10).toFixed(2)} m`;
  if (s.t >= plan.close) return `closing the house · ${cut}`;
  if (s.stage === 5) return `finished · ${cut} · 1:50`;
  return `${s.stage + 1}/5 ${STAGES[s.stage]} · ${cut} · ${Math.round((100 * s.length) / plan.total)}% drawn`;
};
