import * as k from "../.claude/skills/anatomy/kit/iso-kit.mjs";
import { W, D, WALL, SILL, HEAD, CUTS, doors, windows, fixtures, gridOf, cutLoops } from "./house.mjs";

export const WIDTH = 600, HEIGHT = 480;
const PLATE = { x: -130, y: -74, w: 268, d: 146, r: 9 }, PLATE_H = 11, FOOT_H = 5;
const HX = -106, HY = -35, FLOOR = 5;       // the house stands here
const SHIFT = 116;                          // the pen sits this far along the beam from the probe
const SHEET_Z = 5.5;
const RISE = 72;
const RAIL = [-121, 127], BEAM_Z = 22, BEAM_H = 6;
const MASTS = [[-84, -64], [-38, -64]], SCREW = [-61, -64];
const ROOF = FLOOR + WALL + 3, MAST_TOP = ROOF + RISE + 7;
const KNOB = [38, 61.5], BUTTON = [62, 61.5];

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), [-90, -70, MAST_TOP + 14], [-30, -70, MAST_TOP + 14]],
  WIDTH, HEIGHT, { pad: 20, azimuth: 52, elevation: 32 },
);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D3 = (points, style) => k.dotsSvg(points.map(at), style);
const depth = (x, y) => k.depthOf([x, y, 0], P);
const box = (x, y, z, w, d, h, tone = "mid", r = 0.6, bevel = 0.4, inner = "", lit = false) => S(k.slabOf({ x, y, w, d, r }, z, h, P, 3, bevel), { tone, inner, lit });
const tube = (x, y, z, r, h, tone = "mid", bevel = 0, inner = "") => S(k.cylinder(x, y, r, z, h, P, r > 5 ? 40 : 20, bevel), { tone, inner });
const poly = (points) => k.pathOf(points.map(at), true);
const line3 = (points) => k.pathOf(points.map(at));
const fillOf = (d, cls = "fp-dark") => `<path class="${cls}" d="${d}"/>`;
const shade = (n, d) => `<path class="iso-shade" data-shade="${n}" d="${d}"/>`;
function slot(face, c, u0, u1, z0, z1, r = 0.8) {
  return poly(k.roundedPlan({ x: u0, y: z0, w: u1 - u0, d: z1 - z0, r }, 3).map(([u, z]) => (face === "y" ? [u, c, z] : [c, u, z])));
}
const topScrews = (list, z) => D3(list.map(([x, y]) => [x, y, z]), { size: 0.45 });
const faceScrews = (face, c, list) => D3(list.map(([u, z]) => (face === "y" ? [u, c, z] : [c, u, z])), { size: 0.45 });

/* ---------- bench ---------- */

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of k.corners(PLATE, 20).sort((a, b) => depth(...a) - depth(...b))) {
    out.push(tube(x, y, -PLATE_H - FOOT_H, 7, 1.6, "lo"), tube(x, y, -PLATE_H - FOOT_H + 1.6, 5.4, FOOT_H - 1.6));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(PLATE, -PLATE_H + 3, P, 8), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 3.6), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 8.5);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 16)).join(""), { tone: "lo" }), topScrews(screws, 0));
  return out.join("");
}

function rail(x) {
  const out = [box(x - 4, -60, 0, 8, 120, 1.6, "mid", 1, 0.3), box(x - 1.8, -58, 1.6, 3.6, 116, 2.6, "mid", 0.4, 0.3)];
  out.push(topScrews([-52, -26, 0, 26, 52].flatMap((y) => [[x - 2.9, y], [x + 2.9, y]]), 1.6));
  for (const y of [-63, 60]) out.push(box(x - 5, y, 0, 10, 3, 6, "mid", 0.6), topScrews([[x - 3, y + 1.5], [x + 3, y + 1.5]], 6));
  return out.join("");
}

function store() {
  const out = [];
  // flat-file drawers, where the sheets live
  const F = { x: 14, y: -72, w: 52, d: 16, r: 1 }, f = F.y + F.d;
  out.push(S(k.slabOf(F, 0, 17, P, 3, 0.6), { tone: "mid" }), L(k.planOutline(k.insetPlan(F, 1.6), 17, P, 3), { tone: "faint" }));
  for (let i = 0; i < 4; i++) {
    const z = 1.2 + i * 3.9;
    out.push(L(slot("y", f, F.x + 1.4, F.x + F.w - 1.4, z, z + 3.2, 0.4), { tone: "mid" }));
    for (const x of [F.x + 12, F.x + 36]) out.push(fillOf(slot("y", f, x, x + 5, z + 1, z + 2.2, 0.5)), L(slot("y", f, x, x + 5, z + 1, z + 2.2, 0.5), { tone: "lo" }));
  }
  // rolled drawings standing in a bin
  const B = { x: 78, y: -72, w: 34, d: 15, r: 1.4 };
  out.push(S(k.slabOf(B, 0, 13, P, 4, 0), { tone: "mid", inner: L(k.sideSeam(B, 10.6, P, 4) + k.sideSeam(B, 2, P, 4), { tone: "lo" }) }), fillOf(k.planOutline(k.insetPlan(B, 1.3), 13, P, 4)), L(k.planOutline(k.insetPlan(B, 1.3), 13, P, 4), { tone: "mid" }));
  const mouth = k.extrude(k.ringOf(k.insetPlan(B, 1.3), 4), 13, 60, P).fill;
  const rolls = [[84, -67.6, 3, 34], [93, -67.8, 3.2, 40], [102, -67.4, 2.8, 30], [88.6, -61.8, 3, 27], [98, -61.6, 3.3, 35], [106.4, -62, 2.6, 24]].sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1]));
  out.push(`<clipPath id="fp-bin"><path d="${mouth}"/></clipPath><g clip-path="url(#fp-bin)">${rolls.map(([x, y, r, h]) => tube(x, y, 5, r, h - 5, "mid") + L(k.ring(x, y, r - 0.8, h, P, 18) + k.sideArc(x, y, r, h * 0.72, P, 16), { tone: "lo" }) + fillOf(k.ring(x, y, r - 1.7, h, P, 14)) + L(k.ring(x, y, r - 1.7, h, P, 14), { tone: "lo" })).join("")}</g>`);
  return out.join("");
}

const threads = (x, y, r, z0, z1) => { let d = ""; for (let z = Math.ceil(z0 / 2.4) * 2.4; z < z1; z += 2.4) d += k.sideArc(x, y, r, z, P, 8); return L(d, { tone: "lo" }); };
function mastFeet() {
  const out = [box(-94, -71, 0, 66, 14, 3.4, "mid", 1.4)];
  out.push(topScrews([[-91, -68], [-91, -60], [-31, -68], [-31, -60]], 3.4));
  for (const [x, y] of MASTS) out.push(tube(x, y, 3.4, 5, 3.2, "mid", 0.3));
  out.push(tube(...SCREW, 3.4, 4, 4, "mid", 0.3));
  return out.join("");
}
const mastRun = (z0, z1) => (z1 - z0 < 0.5 ? "" : [...MASTS.map(([x, y]) => tube(x, y, z0, 2.8, z1 - z0)), S(k.cylinder(...SCREW, 1.5, z0, z1 - z0, P, 14), { tone: "mid", inner: threads(...SCREW, 1.5, z0, z1) })].sort().join(""));
function crosshead() {
  const out = [box(-94, -70, MAST_TOP, 66, 12, 4, "mid", 1.4, 0.5)];
  const [x, y] = SCREW;
  out.push(topScrews([[-91, -67], [-91, -61], [-31, -67], [-31, -61], [-70, -64], [-52, -64]], MAST_TOP + 4));
  out.push(box(x - 5.5, y - 4.6, MAST_TOP + 4, 11, 9.2, 2, "mid", 0.6), tube(x, y, MAST_TOP + 6, 4.2, 8, "mid", 0.4, L([1.5, 6.5].map((d) => k.sideArc(x, y, 4.2, MAST_TOP + 6 + d, P, 24)).join(""), { tone: "lo" }) + L(k.knurl(x, y, 4.2, MAST_TOP + 7.5, MAST_TOP + 12.5, 24, P, 0.1), { tone: "faint" })));
  for (const [mx, my] of MASTS) out.push(tube(mx, my, MAST_TOP + 4, 3.4, 1.8, "mid", 0.3));
  return out.join("");
}
// the lift's crossbar, built with the roof closed
const YOKE_H = 5;
const yoke = () => box(-92, -69, ROOF, 62, 10.5, YOKE_H, "mid", 1.2, 0.5) + topScrews([[-89, -66], [-89, -62], [-33, -66], [-33, -62], [-72, -64], [-50, -64]], ROOF + YOKE_H);
const arms = () => MASTS.map(([x]) => box(x - 2.6, -58.5, ROOF, 5.2, 48, 3.6, "mid", 0.8, 0.4) + topScrews([-52, -30, -22].map((y) => [x, y]), ROOF + 3.6)
  + tube(x, -14.5, ROOF + 3.6, 2.1, 2.6, "mid", 0.3) + L(k.knurl(x, -14.5, 2.1, ROOF + 3.6, ROOF + 6.2, 14, P, 0.2), { tone: "lo" })).join("");

/* ---------- the house below the cut ---------- */

const plinth = () => box(HX - 5, HY - 5, 0, W + 10, D + 10, FLOOR, "mid", 2, 0.8, L(k.sideSeam({ x: HX - 5, y: HY - 5, w: W + 10, d: D + 10, r: 2 }, 1.6, P, 3), { tone: "faint" })) + topScrews(k.corners({ x: HX - 5, y: HY - 5, w: W + 10, d: D + 10 }, 2.4), FLOOR);

function lower(cut) {
  const { us, vs, at: h } = gridOf(cut), items = [];
  const X = (u) => HX + u, Y = (v) => HY + v, z = FLOOR;
  for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) {
    const t = h(i, j); if (!t) continue;
    const [a, b, c, d] = [X(us[i]), Y(vs[j]), X(us[i + 1]), Y(vs[j + 1])], out = [];
    let lines = "";
    const s = h(i, j + 1), e = h(i + 1, j);
    if (s < t) {
      out.push(shade(3, poly([[a, d, z + s], [c, d, z + s], [c, d, z + t], [a, d, z + t]])));
      lines += line3([[a, d, z + s], [c, d, z + s]]);
      if (h(i - 1, j) !== t || h(i - 1, j + 1) >= t) lines += line3([[a, d, z + s], [a, d, z + t]]);
      if (h(i + 1, j) !== t || h(i + 1, j + 1) >= t) lines += line3([[c, d, z + s], [c, d, z + t]]);
    }
    if (e < t) {
      out.push(shade(0, poly([[c, b, z + e], [c, d, z + e], [c, d, z + t], [c, b, z + t]])));
      lines += line3([[c, b, z + e], [c, d, z + e]]);
      if (h(i, j - 1) !== t || h(i + 1, j - 1) >= t) lines += line3([[c, b, z + e], [c, b, z + t]]);
      if (h(i, j + 1) !== t || h(i + 1, j + 1) >= t) lines += line3([[c, d, z + e], [c, d, z + t]]);
    }
    out.push(`<path class="iso-top" d="${poly([[a, b, z + t], [c, b, z + t], [c, d, z + t], [a, d, z + t]])}"/>`);
    if (t < cut) {
      lines += poly([[a, b, z + t], [c, b, z + t], [c, d, z + t], [a, d, z + t]]);
      // the pane, cut through like the wall
      const long = c - a > d - b;
      out.push(L(lines, { tone: "mid" })); lines = "";
      out.push(long ? box(a, (b + d) / 2 - 0.35, z + t, c - a, 0.7, cut - t, "hi", 0, 0) : box((a + c) / 2 - 0.35, b, z + t, 0.7, d - b, cut - t, "hi", 0, 0));
    }
    items.push({ r: [a, b, c, d], svg: out.join("") + L(lines, { tone: "mid" }) });
  }
  for (const f of fixtures) {
    if (f.on !== undefined) {
      const host = items[items.length - 1];
      const [a, b, c, d] = f.r, zt = z + Math.min(cut, f.on);
      const owner = f.h === 0 ? items.find((it) => it.fix && X(a) >= it.r[0] && X(c) <= it.r[2] && Y(b) >= it.r[1] && Y(d) <= it.r[3]) : host;
      owner.svg += f.h === 0 ? fillOf(k.planOutline({ x: X(a), y: Y(b), w: c - a, d: d - b, r: 0.8 }, zt, P, 3)) + L(k.planOutline({ x: X(a), y: Y(b), w: c - a, d: d - b, r: 0.8 }, zt, P, 3), { tone: "lo" })
        : box(X(a), Y(b), zt, c - a, d - b, f.h, "mid", 0.7, 0.2);
      continue;
    }
    const [a, b, c, d] = f.r, t = Math.min(cut, f.h);
    let svg = box(X(a), Y(b), z, c - a, d - b, t, "mid", 0.6, t > 3 ? 0.3 : 0);
    if (f.basin) { const g = f.basin, q = k.planOutline({ x: X(a + g), y: Y(b + g), w: c - a - 2 * g, d: d - b - 2 * g, r: 1.4 }, z + t, P, 4); svg += fillOf(q) + L(q, { tone: "lo" }); }
    items.push({ r: [X(a), Y(b), X(c), Y(d)], svg, fix: true });
  }
  for (const d of doors) {
    const u = d.hinge[0], [v0, v1] = [Math.min(d.hinge[1], d.leaf[1]), Math.max(d.hinge[1], d.leaf[1])], left = d.shut[0] > u ? u : u - 0.9;
    items.push({ r: [X(left), Y(v0), X(left + 0.9), Y(v1)], svg: box(X(left), Y(v0), z, 0.9, v1 - v0, cut, "hi", 0, 0) });
  }
  // boxes on one floor: a goes before b when it ends before b begins, on either axis
  const before = (a, b) => (a.r[2] <= b.r[0] + 1e-6 || a.r[3] <= b.r[1] + 1e-6) && !(b.r[2] <= a.r[0] + 1e-6 || b.r[3] <= a.r[1] + 1e-6);
  const out = [], seen = new Set();
  const visit = (n) => { if (seen.has(n)) return; seen.add(n); for (const m of items) if (m !== n && before(m, n)) visit(m); out.push(n.svg); };
  items.forEach(visit);
  const face = cutLoops(cut).map((loop) => poly(loop.map(([u, v]) => [X(u), Y(v), z + cut]))).join("");
  return `<path class="fp-floor" d="${poly([[X(0), Y(0), z], [X(W), Y(0), z], [X(W), Y(D), z], [X(0), Y(D), z]])}"/><g class="iso-solid" data-seamless="">${out.join("")}</g><path class="fp-cut" fill-rule="evenodd" d="${face}"/>${L(face, { tone: "lit" })}`;
}

/* ---------- the house above the cut ---------- */

function upper(cut) {
  const z = FLOOR + cut, top = FLOOR + WALL, h = top - z, out = [], x0 = HX, x1 = HX + W, y0 = HY, y1 = HY + D;
  const body = { x: x0, y: y0, w: W, d: D, r: 0 };
  out.push(S(k.slabOf(body, z, h, P, 1, 0), { tone: "hi" }));
  const holes = (face, c, u0, u1, sill, glazed) => {
    const a = FLOOR + Math.max(cut, sill), b = FLOOR + HEAD, q = (u, zz, inn = 0) => (face === "y" ? [u, c - inn, zz] : [c - inn, u, zz]);
    const mouth = poly([q(u0, a), q(u1, a), q(u1, b), q(u0, b)]), dep = 1.6, open = sill <= cut;
    const id = `fp-${face}${u0}-${cut}`;
    // recess: far reveal and soffit side hidden by the camera, sill and one jamb seen
    let inner = `<path class="${glazed ? "fp-glass" : "fp-dark"}" d="${mouth}"/>`;
    inner += shade(face === "y" ? 0 : 3, poly(face === "y" ? [q(u0, a), q(u0, b), q(u0, b, dep), q(u0, a, dep)] : [q(u0, a), q(u0, b), q(u0, b, dep), q(u0, a, dep)]));
    if (!open) inner += `<path class="iso-top" d="${poly([q(u0, a), q(u1, a), q(u1, a, dep), q(u0, a, dep)])}"/>`;
    if (glazed) { const n = Math.round((u1 - u0) / 7); let bars = line3([q(u0, a, dep), q(u0, b, dep)]); for (let i = 1; i < n; i++) { const u = u0 + ((u1 - u0) * i) / n; bars += line3([q(u, a - 2, dep), q(u, b, dep)]); } inner += L(bars, { tone: "mid", free: true }); }
    out.push(`<clipPath id="${id}"><path d="${mouth}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`, L(mouth, { tone: "mid" }));
  };
  for (const [a, b, c, d] of windows) { if (d === D && c - a > d - b) holes("y", y1, HX + a, HX + c, SILL, true); else if (c === W) holes("x", x1, HY + b, HY + d, SILL, true); }
  holes("y", y1, HX + doors[0].at[0], HX + doors[0].at[2], 0, false);
  // roof slab, parapet and what stands on it
  const R = { x: x0 - 2, y: y0 - 2, w: W + 4, d: D + 4, r: 0.8 };
  out.push(S(k.slabOf(R, top, 3, P, 2, 0.5), { tone: "hi", inner: L(k.sideSeam(R, top + 1, P, 2), { tone: "faint" }) }));
  const inn = k.insetPlan(R, 3.2);
  out.push(L(k.planOutline(inn, ROOF, P, 2), { tone: "lo" }));
  out.push(L([20, 38, 56, 74].map((u) => k.lineOnTop([R.x + u, inn.y], [R.x + u, inn.y + inn.d], ROOF, P)).join(""), { tone: "faint" }));
  const sky = { x: x0 + 14, y: y0 + 40, w: 20, d: 14, r: 0.8 };
  out.push(S(k.slabOf(sky, ROOF, 2.4, P, 3, 0.3), { tone: "mid" }));
  for (let i = 0; i < 2; i++) { const g = k.planOutline({ x: sky.x + 1.4 + i * 8.8, y: sky.y + 1.4, w: 8.4, d: 11.2, r: 0.4 }, ROOF + 2.4, P, 2); out.push(fillOf(g, "fp-glass"), L(g, { tone: "mid" })); }
  for (const [x, y] of [[x0 + 44, y0 + 50], [x0 + 49, y0 + 50]]) out.push(tube(x, y, ROOF, 1.5, 5.4), tube(x, y, ROOF + 5.4, 2.1, 1.2));
  const ac = { x: x0 + 60, y: y0 + 42, w: 18, d: 13, r: 1 };
  out.push(box(ac.x + 1.5, ac.y + 1.5, ROOF, ac.w - 3, ac.d - 3, 1.2, "lo", 0.4, 0), S(k.slabOf(ac, ROOF + 1.2, 8, P, 3, 0.4), { tone: "mid" }));
  const zc = ROOF + 9.2;
  out.push(fillOf(k.ring(ac.x + 9, ac.y + 6.5, 4.8, zc, P, 32)), L([4.8, 3.2, 1.6].map((r) => k.ring(ac.x + 9, ac.y + 6.5, r, zc, P, 32)).join(""), { tone: "mid" }), topScrews(k.corners(ac, 1.6), zc));
  for (let i = 0; i < 6; i++) out.push(L(slot("y", ac.y + ac.d, ac.x + 2, ac.x + 16, ROOF + 2.6 + i, ROOF + 3.1 + i, 0.25), { tone: "lo" }));
  return out.join("");
}

/* ---------- the sheet ---------- */

const PX = HX + SHIFT;
const BOARD = { x: PX - 8, y: HY - 9, w: 114, d: 97, r: 2 };
function board() {
  const out = [S(k.slabOf(BOARD, 0, 5, P, 4, 0.8), { tone: "mid", inner: L(k.sideSeam(BOARD, 1.6, P, 4), { tone: "faint" }) })];
  const sheet = { x: BOARD.x + 2.4, y: BOARD.y + 2.4, w: BOARD.w - 4.8, d: BOARD.d - 4.8, r: 0.3 };
  out.push(S(k.slabOf(sheet, 5, 0.5, P, 1, 0), { tone: "mid", crease: "none", lit: false }), `<path class="fp-paper" d="${k.planOutline(sheet, SHEET_Z, P, 1)}"/>`, L(k.planOutline(sheet, SHEET_Z, P, 1), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(sheet, 1.8), SHEET_Z, P, 1), { tone: "faint" }));
  for (const [x, y] of k.corners(sheet, 1.4)) out.push(box(x - 3, y - 2, SHEET_Z, 6, 4, 1.3, "mid", 0.6, 0.2), topScrews([[x, y]], SHEET_Z + 1.3));
  return out.join("");
}

const onSheet = ([u, v]) => [PX + u, HY + v, SHEET_Z];
const inkD = (pts) => k.pathOf(pts.map((p) => at(onSheet(p))));
export function ink(plan) {
  const wall = plan.strokes.filter((s) => s.tone === "wall").map((s) => inkD(s.pts)).join("");
  return `<path class="fp-poche" data-poche="" fill-rule="evenodd" d="${wall}"/>` + plan.strokes.map((s, i) => {
    if (s.text) {
      const [u, v] = s.pts[0], m = k.topMatrix([PX + u, HY + v], SHEET_Z, P, "x");
      const a = at(onSheet([u, v])), ex = at(onSheet([u + 1, v])), ey = at(onSheet([u, v + 1]));
      const X = [ex[0] - a[0], ex[1] - a[1]], Y = [ey[0] - a[0], ey[1] - a[1]];
      const t = s.up ? `matrix(${[-Y[0], -Y[1], X[0], X[1], a[0], a[1]].map((n) => +n.toFixed(4)).join(" ")})` : m;
      return `<g data-ink="${i}">${k.faceTextSvg(t, s.text, { size: s.size, tone: "hi" })}</g>`;
    }
    return `<g data-ink="${i}">${`<path class="iso-line fp-ink" data-ink-tone="${s.tone}" d="${inkD(s.pts)}"/>`}</g>`;
  }).join("");
}
export const penLine = (stroke, part) => (stroke.text || part.length < 2 ? "" : `<path class="iso-line fp-ink" data-free="" data-ink-tone="${stroke.tone}" d="${inkD(part)}"/>`);

/* ---------- gantry, built with the probe at the house's corner ---------- */

const TY = HY;                     // probe tip y at rest
const post = (x) => box(x - 5, TY - 13, 4.2, 10, 12, 4, "mid", 1, 0.4) + topScrews([[x - 3.2, TY - 11], [x + 3.2, TY - 11], [x - 3.2, TY - 3], [x + 3.2, TY - 3]], 8.2)
  + box(x - 2.6, TY - 10, 8.2, 5.2, 6, BEAM_Z - 8.2, "mid", 0.8, 0) + box(x - 4, TY - 11, BEAM_Z, 8, 8, BEAM_H + 1.6, "mid", 0.8, 0.4) + topScrews([[x - 2, TY - 9], [x + 2, TY - 9], [x - 2, TY - 5], [x + 2, TY - 5]], BEAM_Z + BEAM_H + 1.6);
function beam() {
  const x0 = RAIL[0] + 4, w = RAIL[1] - RAIL[0] - 8, f = TY - 4;
  const out = [box(x0, TY - 10, BEAM_Z, w, 6, BEAM_H, "mid", 0, 0)];
  const t = k.sideTicks(x0 + 2, x0 + w - 2, 5, 2, f, BEAM_Z + BEAM_H, [1.1, 2.1], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }), L(line3([[x0, f, BEAM_Z + 1.6], [x0 + w, f, BEAM_Z + 1.6]]), { tone: "faint" }), L(k.lineOnTop([x0, TY - 8.6], [x0 + w, TY - 8.6], BEAM_Z + BEAM_H, P), { tone: "faint" }));
  return out.join("");
}
const tie = () => box(HX + 5, TY - 7.4, BEAM_Z + BEAM_H, SHIFT - 10, 1.6, 1.2, "hi", 0.3, 0);
const CAR = (x) => ({ x: x - 5.5, y: TY - 11.4, w: 11, d: 14, r: 1.2 });
const carriage = (x) => { const c = CAR(x), z = BEAM_Z - 2, h = BEAM_H + 4; return S(k.slabOf(c, z, h, P, 3, 0.5), { tone: "hi", inner: L(k.sideSeam(c, z + 2, P, 3), { tone: "lo" }) }) + topScrews([[x - 3.8, c.y + 1.8], [x + 3.8, c.y + 1.8], [x - 3.8, TY + 0.8], [x + 3.8, TY + 0.8]], z + h) + faceScrews("y", c.y + c.d, [[x - 4, z + 6.4], [x + 4, z + 6.4]]); };
const headTop = (x) => tube(x, TY - 1, BEAM_Z + BEAM_H + 2, 1.2, 5) + tube(x, TY - 1, BEAM_Z + BEAM_H + 7, 2.1, 2.4, "mid", 0.3, L(k.knurl(x, TY - 1, 2.1, BEAM_Z + BEAM_H + 7, BEAM_Z + BEAM_H + 9.4, 14, P, 0.1), { tone: "lo" }));
// probe or pen: a rod ending in a point exactly at (x, TY, tip)
function rod(x, tip) {
  const a = at([x, TY, tip]), r = 1.25, y = TY;
  const ringAt = k.circleRing(x, y, r, 20).map(([u, v]) => at([u, v, tip + 3.2])).sort((p, q) => p[0] - q[0]);
  const cone = k.pathOf([ringAt[0], a, ringAt[19]], true);
  return `<path class="iso-shade" data-shade="1" d="${cone}"/>${L(cone, { tone: "lit" })}` + S(k.cylinder(x, y, r, tip + 3.2, BEAM_Z - tip - 2, P, 20), { tone: "lit", lit: true }) + L(k.sideArc(x, y, r, tip + 4.8, P, 10), { tone: "mid" });
}

/* ---------- controls along the front ---------- */

export const ANGLES = [0.7, -0.7];
function front() {
  const out = [];
  // metre rule for the model
  const strip = { x: HX - 2, y: 50, w: W + 6, d: 7, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.7, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(HX, HX + W, 2, 5, strip.y + 0.2, 0.7, [1.8, 3.8], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  const card = { x: HX - 2, y: 60, w: 34, d: 7.4, r: 1 };
  out.push(S(k.slabOf(card, 0, 0.8, P, 3), { tone: "mid", crease: "none" }), L(k.planOutline(k.insetPlan(card, 1.1), 0.8, P, 3), { tone: "faint" }), L([[2.4, 20], [3.8, 24], [5.2, 15]].map(([y, w]) => k.lineOnTop([card.x + 5, card.y + y], [card.x + 5 + w, card.y + y], 0.8, P)).join(""), { tone: "lo", free: true }));
  out.push(topScrews([[card.x + 2.6, card.y + 3.7], [card.x + 31.4, card.y + 3.7]], 0.8));
  // pens in three widths
  const B = { x: -5, y: 57, w: 26, d: 9, r: 1.2 };
  out.push(S(k.slabOf(B, 0, 6, P, 3, 0.5), { tone: "mid" }));
  [[0, 1.0, 15], [8, 1.3, 17], [16, 1.7, 16]].forEach(([x, r, h]) => out.push(L(k.ring(x, 61.5, r + 0.9, 6, P, 18), { tone: "lo" }), tube(x, 61.5, 6, r, h, "mid", 0, L(k.sideArc(x, 61.5, r, 9, P, 10) + k.sideArc(x, 61.5, r, 6 + h - 3, P, 10), { tone: "lo" }))));
  const C = { x: 26, y: 54.5, w: 48, d: 13.5, r: 2 };
  out.push(S(k.slabOf(C, 0, 6, P, 4, 0.7), { tone: "mid", inner: L(k.sideSeam(C, 1.6, P, 4), { tone: "faint" }) }), L(k.planOutline(k.insetPlan(C, 1.6), 6, P, 4), { tone: "faint" }), topScrews(k.corners(C, 3.2), 6));
  out.push(L(k.ring(...KNOB, 5.4, 6, P, 32), { tone: "lo" }), L(ANGLES.map((a) => k.lineOnTop([KNOB[0] + 5.4 * Math.sin(a), KNOB[1] - 5.4 * Math.cos(a)], [KNOB[0] + 3.9 * Math.sin(a), KNOB[1] - 3.9 * Math.cos(a)], 6, P)).join(""), { tone: "hi" }));
  out.push(tube(...BUTTON, 6, 4.8, 1.2, "mid", 0.3));
  for (let i = 0; i < 4; i++) out.push(L(k.planOutline({ x: 47.4 + i * 2, y: 57.6, w: 0.9, d: 7.6, r: 0.45 }, 6, P, 2), { tone: "lo" }));
  // eraser and scale rule by the sheet
  out.push(box(84, 57, 0, 11, 6, 4, "mid", 0.8, 0.3, ""), box(90, 56.7, 0, 5.3, 6.6, 4.3, "mid", 0.4, 0));
  out.push(box(100, 58, 0, 13, 4, 1.2, "mid", 0.4, 0));
  return out.join("");
}
const knob = (angle) => { const [x, y] = KNOB; return tube(x, y, 6, 3.7, 4, "hi", 0.3, L(k.knurl(x, y, 3.7, 6, 10, 26, P, 0.2), { tone: "lo" })) + L(k.lineOnTop([x, y], [x + 3.7 * Math.sin(angle), y - 3.7 * Math.cos(angle)], 10, P), { tone: "hi" }) + topScrews([[x, y]], 10); };
const button = () => tube(...BUTTON, 7.2, 3.6, 2, "hi", 0.4) + L(k.ring(...BUTTON, 2.3, 9.2, P, 20), { tone: "lo" });

/* ---------- order, back to front ---------- */

export function layers(plan) {
  const still = (html) => ({ html }), live = (id, html = "") => ({ id, html });
  return [
    still(base()), still(rail(RAIL[0])), still(store()), still(mastFeet()), live("mastLow"), live("yoke", yoke()), live("mastHigh"), still(crosshead()),
    live("postL", post(RAIL[0])), still(plinth()), live("lower", lower(plan.cut)), still(board()), live("ink", ink(plan)), live("wet"), still(rail(RAIL[1])),
    live("probe", rod(HX, FLOOR + plan.cut)), live("pen", rod(HX + SHIFT, SHEET_Z)), live("beam", beam()), live("tie", tie()),
    live("carA", carriage(HX)), live("topA", headTop(HX)), live("carB", carriage(HX + SHIFT)), live("topB", headTop(HX + SHIFT)),
    live("postR", post(RAIL[1])), live("upper", upper(plan.cut)), live("arms", arms()), still(front()), live("knob"), live("button", button()),
  ];
}
export const variant = (plan) => ({ lower: lower(plan.cut), upper: upper(plan.cut), ink: ink(plan), probe: rod(HX, FLOOR + plan.cut) });

const move = (d) => k.translateAlong(P, d);
export function pose(plan, s, ui) {
  const [u, v] = s.tip, up = s.up * 3, z = s.lift * RISE;
  const text = s.part && plan.strokes[s.done].text;
  const lift = s.stage === 4 || s.stage === 5 ? 3 : up;           // dimensions are written, not traced
  return {
    mastLow: { html: mastRun(6.6, ROOF + z) }, mastHigh: { html: mastRun(ROOF + z + YOKE_H, MAST_TOP) },
    yoke: { t: move([0, 0, z]) }, upper: { t: move([0, 0, z]) }, arms: { t: move([0, 0, z]) },
    postL: { t: move([0, v, 0]) }, postR: { t: move([0, v, 0]) }, beam: { t: move([0, v, 0]) },
    tie: { t: move([u, v, 0]) }, carA: { t: move([u, v, 0]) }, carB: { t: move([u, v, 0]) },
    probe: { t: move([u, v, lift]) }, topA: { t: move([u, v, lift]) }, pen: { t: move([u, v, up]) }, topB: { t: move([u, v, up]) },
    wet: { html: s.part && !text ? penLine(plan.strokes[s.done], s.part) : "" },
    knob: { html: knob(ui.knob) }, button: { t: move([0, 0, -1.3 * ui.press]) },
  };
}
// how much of each stroke shows: done, being written, or not yet
export const shown = (plan, s, i) => (i < s.done ? 1 : i === s.done && s.part && plan.strokes[i].text ? s.share : 0);
export const pocheAt = (plan, s) => Math.max(0, Math.min(1, (s.t - plan.ends[1] + 0.9) / 0.9));
