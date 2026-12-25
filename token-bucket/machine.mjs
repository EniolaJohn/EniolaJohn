import * as k from "../.claude/skills/anatomy/kit/iso-kit.mjs";
import { CAPACITY } from "./bucket.mjs";

export const WIDTH = 600;
export const HEIGHT = 450;
const PLATE = { x: -106, y: -66, w: 212, d: 132, r: 9 };
const PLATE_H = 11;
const FOOT_H = 5;

const TOK_R = 7;
export const TOK_H = 4;
export const COL = [0, 3];
export const FLOOR = 35;
const TOP = FLOOR + CAPACITY * TOK_H;
const HUB = [0, -18];
const REACH = 21;
const WHEEL_R = 25.5;
const NOTCH_R = 7.7;
const DECK_R = 29;
const DECK_H = 3.4;
const CUP = [HUB[0] + REACH * Math.cos(Math.PI / 6), HUB[1] + REACH * Math.sin(Math.PI / 6)];
const CUP_R = 9.4;
const CUP_TOP = 47;
export const PILE = CUP_TOP - 5.4;
const STOCK_Z = TOP + TOK_H;
const POST = [0, -56];

const BELT_Y = 20;
const BELT_Z = 26;
export const PITCH = 20;
const BOX = 13;
export const BOX_H = FLOOR - BELT_Z;
const TUNNEL = { x: -94, y: 3, w: 44, d: 34, r: 2.5 };
const TUNNEL_H = 47;
const TUNNEL_X = TUNNEL.x + TUNNEL.w;
const SERVER = { x: 52, y: 3, w: 36, d: 34, r: 2.5 };
const SERVER_H = 45;
const BIN = { x: -12, y: 31, w: 24, d: 24, r: 2 };
const BIN_H = 22;
const CONSOLE = { x: 30, y: 43, w: 58, d: 17, r: 2 };
const CONSOLE_H = 7;
const KNOB = [44, 51.5];
const BUTTON = [71, 51.5];

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), [HUB[0], HUB[1] - REACH, STOCK_Z + 40]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 42 },
);

const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points.map(at), style);
const depth = (x, y) => k.depthOf([x, y, 0], P);
const box = (x, y, z, w, d, h, tone = "mid", r = 0.6, bevel = 0.4, inner = "") => S(k.slabOf({ x, y, w, d, r }, z, h, P, 3, bevel), { tone, inner });
const tube = (x, y, z, r, h, tone = "mid", bevel = 0, inner = "") => S(k.cylinder(x, y, r, z, h, P, r > 15 ? 72 : r > 5 ? 40 : 20, bevel), { tone, inner });
const poly = (points) => k.pathOf(points.map(at), true);
const fillOf = (d, cls = "tb-dark") => `<path class="${cls}" d="${d}"/>`;
// Closed rounded slot on a vertical face: "y" is the +y face, "x" the +x face.
function slot(face, c, u0, u1, z0, z1, r = 0.8) {
  return poly(k.roundedPlan({ x: u0, y: z0, w: u1 - u0, d: z1 - z0, r }, 3).map(([u, z]) => (face === "y" ? [u, c, z] : [c, u, z])));
}
const faceScrews = (face, c, list) => D(list.map(([u, z]) => (face === "y" ? [u, c, z] : [c, u, z])), { size: 0.45 });
const topScrews = (list, z) => D(list.map(([x, y]) => [x, y, z]), { size: 0.45 });

function token(x, y, z, tone = "hi", lit = false) {
  return S(k.cylinder(x, y, TOK_R, z, TOK_H, P, 40, 0.5), { tone, crease: "lo", lit })
    + L(k.ring(x, y, TOK_R - 2.2, z + TOK_H, P, 28), { tone: "lo" })
    + L(k.ring(x, y, 1.6, z + TOK_H, P, 14), { tone: "lo" });
}

/* ---------- still parts, back to front ---------- */

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of k.corners(PLATE, 20).sort((a, b) => depth(...a) - depth(...b))) {
    out.push(tube(x, y, -PLATE_H - FOOT_H, 7, 1.6, "lo"), tube(x, y, -PLATE_H - FOOT_H + 1.6, 5.4, FOOT_H - 1.6));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(PLATE, -PLATE_H + 3, P, 8), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 4), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }), topScrews(screws, 0));
  const strip = { x: -92, y: 53, w: 72, d: 6.5, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 4, strip.y + 0.3, 0.6, [2, 3.6], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }), topScrews([[strip.x + 2, strip.y + 4.6], [strip.x + strip.w - 2, strip.y + 4.6]], 0.6));
  const card = { x: -92, y: 42, w: 30, d: 8.5, r: 1 };
  out.push(S(k.slabOf(card, 0, 0.8, P, 3), { tone: "mid", crease: "none" }), L(k.planOutline(k.insetPlan(card, 1.3), 0.8, P, 3), { tone: "faint" }));
  out.push(L([[2.8, 18], [4.3, 21], [5.8, 13]].map(([y, w]) => k.lineOnTop([card.x + 5, card.y + y], [card.x + 5 + w, card.y + y], 0.8, P)).join(""), { tone: "lo", free: true }));
  out.push(topScrews([[card.x + 2.6, card.y + 4.2], [card.x + 27.4, card.y + 4.2]], 0.8));
  return out.join("");
}

function tower() {
  const out = [];
  const [px, py] = POST;
  // back post that carries the stock tube
  out.push(box(px - 8, py - 6, 0, 16, 12, 3), topScrews([[px - 5.5, py - 3.5], [px + 5.5, py - 3.5], [px - 5.5, py + 3.5], [px + 5.5, py + 3.5]], 3));
  out.push(tube(px, py, 3, 4.6, 4), tube(px, py, 7, 3, STOCK_Z + 28, "mid", 0, L([30, 52].map((z) => k.sideArc(px, py, 3, z, P, 14)).join(""), { tone: "lo" })));
  // gearbox pedestal: motor below, shaft housing above
  const [hx, hy] = HUB;
  for (const [x, y] of [[-23, -32], [23, -32]]) out.push(tube(x, y, 0, 4.4, 2.6), tube(x, y, 2.6, 2.4, TOP - DECK_H - 2.6, "mid", 0, L([22, 44].map((z) => k.sideArc(x, y, 2.4, z, P, 12)).join(""), { tone: "lo" })));
  out.push(tube(hx, hy, 0, 12.5, 3, "mid", 0.5));
  out.push(tube(hx, hy, 3, 10, 27, "mid", 0.6, L([6, 26].map((z) => k.sideArc(hx, hy, 10, z, P, 40)).join(""), { tone: "lo" }) + L(k.knurl(hx, hy, 10, 6, 26, 44, P, 0.2), { tone: "faint" })));
  out.push(tube(hx, hy, 30, 8, 26, "mid", 0.5, L([33, 53].map((z) => k.sideArc(hx, hy, 8, z, P, 32)).join(""), { tone: "lo" })));
  out.push(tube(hx, hy, 56, 11, TOP - DECK_H - 56, "mid", 0.5));
  return out.join("");
}

// Spare tokens in a rack, and the controller that times the wheel.
function stores() {
  const out = [], R = { x: 34, y: -60, w: 62, d: 21, r: 2 };
  out.push(S(k.slabOf(R, 0, 4, P, 4, 0.6), { tone: "mid" }), L(k.planOutline(k.insetPlan(R, 1.8), 4, P, 4), { tone: "faint" }), topScrews(k.corners(R, 3), 4));
  [[45, 5], [65, 3], [85, 4]].forEach(([x, n]) => {
    const y = -49.5;
    out.push(tube(x, y, 4, 8.6, 1.4, "mid", 0.3), tube(x - 6.2, y - 6.2, 4, 0.9, 24));
    for (let i = 0; i < n; i++) out.push(token(x, y, 5.4 + i * TOK_H, "mid"));
    out.push(tube(x + 8.9, y, 4, 0.9, 24));
  });
  const C = { x: 58, y: -30, w: 38, d: 22, r: 2 }, x = C.x + C.w, f = C.y + C.d;
  const link = [[C.x + 3, C.y + 6, 0.4], [40, C.y + 6, 0.4], [40, HUB[1], 0.4], [HUB[0] + 12.5, HUB[1], 0.4]].map(at);
  out.push(k.wireSvg(link[0], link[3], { via: link.slice(1, 3), tone: "mid", size: 1.1 }));
  out.push(S(k.slabOf(C, 0, 15, P, 4, 0.8), { tone: "mid", inner: L(k.sideSeam(C, 2.4, P, 4) + k.sideSeam(C, 12, P, 4), { tone: "faint" }) }));
  for (let i = 0; i < 7; i++) out.push(box(C.x + 5 + i * 2.6, C.y + 3, 15, 1.2, 16, 4, "mid", 0.3, 0));
  out.push(tube(C.x + 30, C.y + 7, 15, 3.6, 5, "mid", 0.3), tube(C.x + 30, C.y + 15.5, 15, 3.6, 5, "mid", 0.3));
  out.push(L(k.ring(C.x + 30, C.y + 7, 2.3, 20, P, 20) + k.ring(C.x + 30, C.y + 15.5, 2.3, 20, P, 20), { tone: "lo" }), topScrews(k.corners(C, 2.4), 15));
  for (let i = 0; i < 4; i++) out.push(L(slot("x", x, C.y + 3.4 + i * 4.2, C.y + 6 + i * 4.2, 5, 9, 0.5), { tone: "mid" }));
  out.push(faceScrews("x", x, [[C.y + 2, 3.8], [f - 2, 3.8]]));
  return out.join("");
}

function escapement() {
  const out = [];
  const [x, y] = COL;
  // the block under the column: sweep arm low, token slot on top
  const B = { x: x - 11, y: y - 9, w: 22, d: 17, r: 1.2 };
  const f = B.y + B.d;
  out.push(S(k.slabOf(B, 0, FLOOR, P, 4, 0.8), { tone: "mid", inner: L(k.sideSeam(B, 6, P, 4) + k.sideSeam(B, 16, P, 4), { tone: "faint" }) }));
  out.push(L(slot("x", B.x + B.w, B.y + 4, B.y + 13, 20, 21.6) + slot("x", B.x + B.w, B.y + 4, B.y + 13, 23.5, 25.1) + slot("x", B.x + B.w, B.y + 4, B.y + 13, 27, 28.6), { tone: "lo" }));
  out.push(faceScrews("x", B.x + B.w, [[B.y + 3, 32], [B.y + 14, 32], [B.y + 3, 18.5], [B.y + 14, 18.5]]));
  out.push(topScrews([[B.x + 2, B.y + 2], [B.x + 20, B.y + 2], [B.x + 2, f - 2], [B.x + 20, f - 2]], FLOOR));
  out.push(L(k.ring(x, y, TOK_R + 0.8, FLOOR, P, 36), { tone: "lo" }));
  return out.join("");
}

// The gauge beside the column: one major tick per token.
function gauge() {
  const [x, y] = COL;
  const G = { x: x - 18, y: y + 3.4, w: 6.4, d: 1.8, r: 0.3 };
  const f = G.y + G.d;
  const out = [box(x - 19, y + 1.5, FLOOR - 6, 9, 5.5, 6, "mid", 0.6, 0.3), box(G.x, G.y, FLOOR, G.w, G.d, TOP - DECK_H - FLOOR, "mid", 0.3, 0)];
  const right = G.x + G.w;
  let minor = "", major = "";
  for (let i = 0; i <= CAPACITY * 2; i++) {
    const z = FLOOR + (i * TOK_H) / 2;
    if (z > TOP - DECK_H - 0.4 || i === 0) continue;
    const d = k.segment([right, f, z], [right - (i % 2 ? 1.8 : 3.8), f, z], P);
    if (i % 2) minor += d; else major += d;
  }
  out.push(L(k.rise([right, f], FLOOR, TOP - DECK_H, P), { tone: "lo" }), L(minor, { tone: "lo" }), L(major, { tone: "hi" }));
  return out.join("");
}

const rod = (x, y) => tube(x, y, FLOOR, 0.9, TOP - DECK_H - FLOOR, "mid");
const rodsBack = () => [[-5.4, -6.8], [5.4, -6.8], [-8.6, 0]].map(([dx, dy]) => rod(COL[0] + dx, COL[1] + dy)).join("");
const rodsFront = () => rod(COL[0] + 8.6, COL[1]);

function cup() {
  const [x, y] = CUP;
  const out = [tube(x, y, 0, 8.5, 2.6), tube(x, y, 2.6, 3.4, 22, "mid", 0, L(k.sideArc(x, y, 3.4, 12, P, 16), { tone: "lo" }))];
  out.push(tube(x, y, 24.6, 6, 3));
  out.push(tube(x, y, 27.6, CUP_R, CUP_TOP - 27.6, "mid", 0, L(k.sideArc(x, y, CUP_R, 30, P, 36) + k.sideArc(x, y, CUP_R, CUP_TOP - 2.4, P, 36), { tone: "lo" })));
  out.push(fillOf(k.ring(x, y, CUP_R - 1.4, CUP_TOP, P, 48)));
  out.push(`<g clip-path="url(#tb-cup)">${token(x - 0.8, y - 1, PILE - 8, "mid")}${token(x + 0.6, y + 0.4, PILE - 4, "mid")}${token(x, y, PILE, "mid")}</g>`);
  out.push(L(k.ring(x, y, CUP_R - 1.4, CUP_TOP, P, 48), { tone: "mid" }));
  return out.join("");
}

function deck() {
  const [x, y] = HUB;
  const out = [S(k.cylinder(x, y, DECK_R, TOP - DECK_H, DECK_H, P, 96, 0.6), { tone: "mid" })];
  out.push(L(k.ring(x, y, DECK_R - 1.5, TOP, P, 72), { tone: "faint" }));
  out.push(fillOf(k.ring(COL[0], COL[1], TOK_R + 0.4, TOP, P, 40)), fillOf(k.ring(CUP[0], CUP[1], TOK_R + 0.4, TOP, P, 40)));
  return out.join("");
}

const stockAt = [HUB[0], HUB[1] - REACH];
const STOCK_N = 7;
const COLLAR = 5;
function stockArm() {
  const [x, y] = stockAt;
  return [STOCK_Z + 1, STOCK_Z + 24].map((z) => box(x - 2.6, POST[1] + 2, z, 5.2, y - POST[1] - 9, 3.4)).join("");
}
function stockCollar() {
  const [x, y] = stockAt;
  return tube(x, y, STOCK_Z + 0.3, 9.4, COLLAR, "mid", 0.5, L(k.knurl(x, y, 9.4, STOCK_Z + 0.3, STOCK_Z + 2.4, 40, P, 0.1), { tone: "faint" }) + L(k.sideArc(x, y, 9.4, STOCK_Z + 2.4, P, 32), { tone: "lo" }));
}
const stockPile = () => Array.from({ length: STOCK_N }, (_, i) => token(stockAt[0], stockAt[1], STOCK_Z + i * TOK_H, "mid")).join("");
function stockCap() {
  const [x, y] = stockAt;
  const z = STOCK_Z + (STOCK_N - 1) * TOK_H - 1.5;
  const out = [];
  for (const a of [0.35, 1.25]) out.push(tube(x + 8.2 * Math.cos(a), y + 8.2 * Math.sin(a), STOCK_Z + COLLAR, 0.8, z - STOCK_Z - COLLAR));
  out.push(tube(x, y, z, 9.4, 8, "mid", 0.6, L(k.sideArc(x, y, 9.4, z + 2, P, 32), { tone: "lo" })));
  out.push(L(k.ring(x, y, 7.4, z + 8, P, 40), { tone: "faint" }));
  out.push(tube(x, y, z + 8, 3, 3.4, "mid", 0.4), L(k.knurl(x, y, 3, z + 8, z + 11.4, 20, P, 0.3), { tone: "lo" }));
  return out.join("");
}

function tunnel() {
  const x = TUNNEL_X, out = [];
  const y0 = BELT_Y - 8.4, y1 = BELT_Y + 8.4, z1 = FLOOR + 2.4;
  const f = TUNNEL.y + TUNNEL.d;
  out.push(S(k.slabOf(TUNNEL, 0, TUNNEL_H - 4, P, 4, 0), { tone: "mid", inner: L(k.sideSeam(TUNNEL, 5, P, 4), { tone: "faint" }) }));
  out.push(S(k.slabOf(k.insetPlan(TUNNEL, -1), TUNNEL_H - 4, 4, P, 4, 0.8), { tone: "mid" }));
  out.push(topScrews(k.corners(TUNNEL, 3), TUNNEL_H), L(k.planOutline(k.insetPlan(TUNNEL, 6), TUNNEL_H, P, 4), { tone: "faint" }));
  // lifting handle on the lid
  out.push(box(-84, 18.5, TUNNEL_H, 3, 3, 4), box(-63, 18.5, TUNNEL_H, 3, 3, 4), box(-85, 18, TUNNEL_H + 4, 26, 4, 2.4, "mid", 1.2));
  const mouth = slot("x", x, y0, y1, BELT_Z, z1, 0.6);
  out.push(fillOf(mouth), L(slot("x", x, y0 - 1.8, y1 + 1.8, BELT_Z - 1.8, z1 + 1.8, 1.2), { tone: "lo" }), L(mouth, { tone: "mid" }));
  out.push(faceScrews("x", x, [[5.6, 7.5], [34, 7.5], [5.6, 41], [34, 41]]));
  // a patch bay on the long side: where clients plug in
  out.push(L(slot("y", f, -91, -56, 9, 38, 1.2), { tone: "lo" }), faceScrews("y", f, [[-89, 11], [-58, 11], [-89, 36], [-58, 36]]));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const u = -86 + c * 6.8, z = 13 + r * 7.4;
    out.push(fillOf(slot("y", f, u, u + 4.6, z, z + 4.4, 0.6)), L(slot("y", f, u, u + 4.6, z, z + 4.4, 0.6), { tone: r === 1 && c === 2 ? "hi" : "mid" }));
  }
  return out.join("");
}

function belt() {
  const x0 = TUNNEL_X, len = SERVER.x - TUNNEL_X, out = [];
  for (const y of [BELT_Y - 8, BELT_Y + 5]) for (const x of [-38, 33]) {
    out.push(box(x - 1.5, y - 1, 0, 8, 5, 1.8), box(x, y, 1.8, 5, 3, 16.2, "mid", 0.5, 0));
  }
  out.push(box(-33, BELT_Y + 5.6, 8, 66, 1.8, 3, "mid", 0.3, 0));
  // geared belt motor
  out.push(box(-30, BELT_Y - 4, 11, 15, 10, 7, "mid", 1), tube(-22.5, BELT_Y + 1, 3, 4, 8, "mid", 0, L(k.knurl(-22.5, BELT_Y + 1, 4, 3, 11, 20, P, 0.1), { tone: "faint" })));
  out.push(S(k.slabOf({ x: x0, y: BELT_Y - 9, w: len, d: 18, r: 0 }, 18, BELT_Z - 18, P, 1, 0), { tone: "mid" }));
  const f = BELT_Y + 9;
  out.push(L(k.segment([x0, f, 20.2], [SERVER.x, f, 20.2], P), { tone: "lo" }));
  out.push(L(Array.from({ length: 9 }, (_, i) => slot("y", f, x0 + 4 + i * 10.8, x0 + 10.5 + i * 10.8, 21.6, 23.8, 1.05)).join(""), { tone: "lo" }));
  for (const y of [BELT_Y - 7.6, BELT_Y + 7.6]) out.push(L(k.lineOnTop([x0, y], [SERVER.x, y], BELT_Z, P), { tone: "lo" }));
  return out.join("");
}

function server() {
  const out = [], f = SERVER.y + SERVER.d, x = SERVER.x + SERVER.w;
  out.push(box(SERVER.x + 1.5, SERVER.y + 1.5, 0, SERVER.w - 3, SERVER.d - 3, 3, "lo", 2, 0));
  out.push(S(k.slabOf(SERVER, 3, SERVER_H - 3, P, 4, 1), { tone: "mid", inner: L(k.sideSeam(SERVER, SERVER_H - 5, P, 4), { tone: "lo" }) }));
  out.push(topScrews(k.corners(SERVER, 3), SERVER_H));
  for (let i = 0; i < 6; i++) out.push(L(k.planOutline({ x: 59 + i * 4, y: 10, w: 1.8, d: 20, r: 0.9 }, SERVER_H, P, 3), { tone: "lo" }));
  for (let i = 0; i < 3; i++) {
    const z = 7 + i * 10.6;
    out.push(L(slot("y", f, 55, 85, z, z + 8.6, 0.8), { tone: "mid" }));
    for (let j = 0; j < 7; j++) out.push(L(slot("y", f, 58 + j * 2.2, 59 + j * 2.2, z + 1.8, z + 6.8, 0.5), { tone: "lo" }));
    out.push(L(slot("y", f, 75, 82, z + 3.4, z + 5.2, 0.8), { tone: "mid" }), faceScrews("y", f, [[56.5, z + 1.6], [83.5, z + 1.6]]));
  }
  for (let j = 0; j < 8; j++) out.push(L(slot("x", x, 9, 31, 9 + j * 3.4, 10.5 + j * 3.4, 0.7), { tone: "lo" }));
  out.push(faceScrews("x", x, [[6, 6], [34, 6], [6, 38], [34, 38]]));
  return out.join("");
}

const BIN_MOUTH = k.insetPlan(BIN, 2);
function bin() {
  const f = BIN.y + BIN.d, x = BIN.x + BIN.w, out = [];
  out.push(S(k.slabOf(BIN, 0, BIN_H, P, 4, 0), { tone: "mid", inner: L(k.sideSeam(BIN, BIN_H - 3, P, 4) + k.sideSeam(BIN, 2.4, P, 4), { tone: "lo" }) }));
  out.push(fillOf(k.planOutline(BIN_MOUTH, BIN_H, P, 4)));
  // inner back walls, seen through the mouth
  const c = k.corners(BIN_MOUTH, 0), lo = BIN_H - 14;
  const [xa, xb, ya, yb] = [BIN_MOUTH.x, BIN_MOUTH.x + BIN_MOUTH.w, BIN_MOUTH.y, BIN_MOUTH.y + BIN_MOUTH.d];
  out.push(`<g clip-path="url(#tb-bin)"><path class="iso-shade" data-shade="1" d="${poly([[xa, ya, BIN_H], [xb, ya, BIN_H], [xb, ya, lo], [xa, ya, lo]])}"/><path class="iso-shade" data-shade="0" d="${poly([[xa, ya, BIN_H], [xa, yb, BIN_H], [xa, yb, lo], [xa, ya, lo]])}"/>${L(k.rise([xa, ya], BIN_H, lo, P), { tone: "lo", free: "end" })}</g>`);
  out.push(L(k.planOutline(BIN_MOUTH, BIN_H, P, 4), { tone: "mid" }));
  out.push(k.faceTextSvg(k.sideMatrix([BIN.x + BIN.w / 2, f], 8.6, P, "left"), "429", { size: 6, tone: "mid", anchor: "middle" }));
  out.push(faceScrews("y", f, [[BIN.x + 2.6, 5], [x - 2.6, 5], [BIN.x + 2.6, 16.6], [x - 2.6, 16.6]]));
  out.push(L(slot("x", x, BIN.y + 6, BIN.y + 18, 11.6, 15, 1.6), { tone: "mid" }), fillOf(slot("x", x, BIN.y + 6, BIN.y + 18, 11.6, 15, 1.6)));
  return out.join("");
}

export const ANGLES = [-0.8, 0, 0.8];
function console_() {
  const top = CONSOLE_H, out = [];
  out.push(S(k.slabOf(CONSOLE, 0, CONSOLE_H, P, 4, 0.8), { tone: "mid", inner: L(k.sideSeam(CONSOLE, 1.8, P, 4), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(CONSOLE, 2), top, P, 4), { tone: "faint" }), topScrews(k.corners(CONSOLE, 4), top));
  out.push(L(k.ring(KNOB[0], KNOB[1], 6.8, top, P, 40), { tone: "lo" }));
  // one tick per refill rate, rooted on the scale ring
  out.push(L(ANGLES.map((a) => k.lineOnTop([KNOB[0] + 6.8 * Math.sin(a), KNOB[1] - 6.8 * Math.cos(a)], [KNOB[0] + 4.9 * Math.sin(a), KNOB[1] - 4.9 * Math.cos(a)], top, P)).join(""), { tone: "hi" }));
  out.push(tube(BUTTON[0], BUTTON[1], top, 6.4, 1.6, "mid", 0.3));
  for (let i = 0; i < 4; i++) out.push(L(k.planOutline({ x: 56 + i * 2, y: 47, w: 0.9, d: 9, r: 0.45 }, top, P, 2), { tone: "lo" }));
  return out.join("");
}

/* ---------- parts whose shape changes ---------- */

function wheel(turn) {
  const [cx, cy] = HUB, z0 = TOP, z1 = TOP + TOK_H - 0.2, v = k.towardViewer(P);
  const half = Math.acos((WHEEL_R ** 2 + REACH ** 2 - NOTCH_R ** 2) / (2 * WHEEL_R * REACH));
  const walls = [], rims = [], outline = [], lips = [];
  const shadeOf = (nx, ny) => { const face = nx * v[0] + ny * v[1], side = nx * v[1] - ny * v[0]; return face <= 0 ? -1 : Math.max(0, Math.min(3, Math.floor((side * 0.5 + 0.5) * 4))); };
  const quad = (a, b) => k.pathOf([at([...a, z0]), at([...b, z0]), at([...b, z1]), at([...a, z1])], true);
  for (let i = 0; i < 6; i++) {
    const a = ((-90 - 60 * (i + turn)) * Math.PI) / 180;
    const c = [cx + REACH * Math.cos(a), cy + REACH * Math.sin(a)];
    const lipA = [cx + WHEEL_R * Math.cos(a + half), cy + WHEEL_R * Math.sin(a + half)];
    const lipB = [cx + WHEEL_R * Math.cos(a - half), cy + WHEEL_R * Math.sin(a - half)];
    const from = Math.atan2(lipA[1] - c[1], lipA[0] - c[0]);
    let to = Math.atan2(lipB[1] - c[1], lipB[0] - c[0]);
    while (to <= from) to += Math.PI * 2;
    const arc = Array.from({ length: 21 }, (_, j) => { const t = from + ((to - from) * j) / 20; return [c[0] + NOTCH_R * Math.cos(t), c[1] + NOTCH_R * Math.sin(t)]; });
    for (let j = 0; j < 20; j++) {
      const mx = (arc[j][0] + arc[j + 1][0]) / 2 - c[0], my = (arc[j][1] + arc[j + 1][1]) / 2 - c[1], n = Math.hypot(mx, my);
      const s = shadeOf(-mx / n, -my / n);
      if (s >= 0) walls.push(`<path class="iso-shade" data-shade="${Math.max(0, s - 1)}" d="${quad(arc[j], arc[j + 1])}"/>`);
    }
    // outer rim from this notch round to the previous one
    const end = a + (Math.PI / 3) - half, start = a + half;
    const rim = Array.from({ length: 9 }, (_, j) => { const t = start + ((end - start) * j) / 8; return [cx + WHEEL_R * Math.cos(t), cy + WHEEL_R * Math.sin(t)]; });
    let run = [];
    for (let j = 0; j < 8; j++) {
      const t = start + ((end - start) * (j + 0.5)) / 8, s = shadeOf(Math.cos(t), Math.sin(t));
      if (s >= 0) { rims.push(`<path class="iso-shade" data-shade="${s}" d="${quad(rim[j], rim[j + 1])}"/>`); if (!run.length) run.push(rim[j]); run.push(rim[j + 1]); }
    }
    if (run.length > 1) {
      lips.push(k.onTop(run, z0, P), k.rise(run[0], z0, z1, P), k.rise(run[run.length - 1], z0, z1, P));
    }
    outline.push([rim, arc]);
  }
  // walk the outline: rim of i runs up to notch i-1, so go round from the last to the first
  const pts = [];
  for (let i = 5; i >= 0; i--) { pts.push(...outline[i][1].slice().reverse(), ...outline[i][0]); }
  const top = k.onTop(pts, z1, P, true);
  const spokes = Array.from({ length: 6 }, (_, i) => { const a = ((-60 - 60 * (i + turn)) * Math.PI) / 180; return [cx + 19.5 * Math.cos(a), cy + 19.5 * Math.sin(a)]; });
  return {
    pit: `<g class="iso-solid" data-seamless="">${walls.join("")}</g>`,
    face: `<g class="iso-solid" data-seamless="">${rims.join("")}<path class="iso-top" d="${top}"/>${L(top, { tone: "mid" })}${L(lips.join(""), { tone: "mid" })}${L(k.ring(cx, cy, 11.5, z1, P, 48), { tone: "faint" })}${L(spokes.map(([x, y]) => k.ring(x, y, 1.7, z1, P, 14)).join(""), { tone: "lo" })}${topScrews(spokes, z1)}</g>`,
  };
}

function hub(turn) {
  const [x, y] = HUB, z = TOP + TOK_H - 0.2, a = ((-90 - 60 * turn) * Math.PI) / 180;
  return tube(x, y, z, 8.4, 2.2, "mid", 0.4) + tube(x, y, z + 2.2, 5.6, 6, "mid", 0.5, L(k.knurl(x, y, 5.6, z + 2.2, z + 8.2, 32, P), { tone: "lo" }))
    + L(k.lineOnTop([x, y], [x + 5 * Math.cos(a), y + 5 * Math.sin(a)], z + 8.2, P), { tone: "hi", free: "end" }) + topScrews([[x, y]], z + 8.2);
}

function cleats(offset) {
  const out = [], x0 = TUNNEL_X, m = ((offset % 5) + 5) % 5;
  for (let x = x0 + m; x < SERVER.x; x += 5) if (x > x0) out.push(k.lineOnTop([x, BELT_Y - 7.6], [x, BELT_Y + 7.6], BELT_Z, P));
  return L(out.join(""), { tone: "faint" });
}

function parcel(x0, x1) {
  const w = x1 - x0;
  if (w < 1) return "";
  const y = BELT_Y - BOX / 2, r = Math.min(0.9, w / 3), z = FLOOR;
  const inner = L(k.sideSeam({ x: x0, y, w, d: BOX, r }, BELT_Z + 6.4, P, 3), { tone: "faint" });
  return S(k.slabOf({ x: x0, y, w, d: BOX, r }, BELT_Z, BOX_H, P, 3, w > 3 ? 0.5 : 0), { tone: "hi", inner })
    + L([-1.3, 1.3].map((d) => k.lineOnTop([x0, BELT_Y + d], [x1, BELT_Y + d], z, P) + k.rise([x1, BELT_Y + d], BELT_Z, z, P)).join(""), { tone: "lo" });
}

const sweep = (reach) => (reach < 0.05 ? box(-5.5, 11, BELT_Z + 0.8, 11, 0.9, 7, "mid", 0.3, 0) : box(-1.8, 11, BELT_Z + 2.6, 3.6, reach, 3, "mid", 0.3, 0) + box(-5.5, 11 + reach, BELT_Z + 0.8, 11, 1.4, 7, "mid", 0.3, 0));
const pusher = (tip) => box(COL[0] - 3.4, COL[1] - 10, FLOOR, 6.8, tip - COL[1] + 10, TOK_H - 0.4, "mid", 0.5, 0.3);
const stop = (up) => L(k.planOutline({ x: 8.8, y: BELT_Y - 7, w: 2.4, d: 14, r: 0.5 }, BELT_Z, P, 2), { tone: "mid" }) + (up < 0.04 ? "" : box(9, BELT_Y - 6.8, BELT_Z, 2, 13.6, 7.6 * up, "hi", 0.4, 0));

function knob(angle) {
  const [x, y] = KNOB, z = CONSOLE_H;
  return tube(x, y, z, 4.7, 4.4, "hi", 0.4, L(k.knurl(x, y, 4.7, z, z + 4.4, 30, P), { tone: "lo" })) + L(k.lineOnTop([x, y], [x + 4.7 * Math.sin(angle), y - 4.7 * Math.cos(angle)], z + 4.4, P), { tone: "hi" }) + topScrews([[x, y]], z + 4.4);
}
const button = () => tube(BUTTON[0], BUTTON[1], CONSOLE_H + 1.6, 4.9, 2.6, "hi", 0.6) + L(k.ring(BUTTON[0], BUTTON[1], 3.2, CONSOLE_H + 4.2, P, 24), { tone: "lo" });

/* ---------- the drawing: one ordered list of slots ---------- */

export const PARCELS = 4;
const still = (html) => ({ html });
const live = (id, html = "") => ({ id, html });
export function layers() {
  const out = [still(base()), still(tunnel()), still(tower()), still(stores()), still(escapement()), still(cup()), live("spill", token(CUP[0], CUP[1], 0, "mid"))];
  out.push(live("sweep"), still(belt()), live("cleats"));
  out.push(still(gauge()));
  // parcels short of the stop, the stop, then the parcels past it
  for (let i = 0; i < PARCELS; i++) out.push(live(`before${i}`));
  out.push(live("stop"));
  for (let i = 0; i < PARCELS; i++) out.push(live(`past${i}`));
  out.push(still(rodsBack()), live("pusher"), live("handoff", token(COL[0], COL[1], FLOOR, "hi", true)));
  for (let i = 0; i <= CAPACITY; i++) out.push(live(`tok${i}`, token(COL[0], COL[1], 0, "hi", true)));
  out.push(still(rodsFront()), still(deck()), live("plug", token(COL[0], COL[1], 0, "hi", true)), live("spillplug", token(CUP[0], CUP[1], 0, "hi")), live("pit"));
  for (let i = 0; i < 6; i++) out.push(live(`pocket${i}`, token(HUB[0], HUB[1], TOP, "hi")));
  out.push(live("wheel"), still(stockArm()), live("stock", stockPile()), still(stockCollar()), still(stockCap()), live("hub"));
  out.push(still(server()), still(bin()), live("reject", parcel(-BOX / 2, BOX / 2)), still(console_()), live("knob"), live("button", button()));
  return out;
}

export const defs = () => {
  const mouth = (ringPts, z) => k.extrude(ringPts, z, 90, P).fill;
  return `<defs><clipPath id="tb-hole"><path d="${mouth(k.circleRing(COL[0], COL[1], TOK_R + 0.4, 40), TOP)}"/></clipPath><clipPath id="tb-hole2"><path d="${mouth(k.circleRing(CUP[0], CUP[1], TOK_R + 0.4, 40), TOP)}"/></clipPath><clipPath id="tb-cup"><path d="${mouth(k.circleRing(CUP[0], CUP[1], CUP_R - 1.4, 48), CUP_TOP)}"/></clipPath><clipPath id="tb-bin"><path d="${mouth(k.ringOf(BIN_MOUTH, 4), BIN_H)}"/></clipPath></defs>`;
};

/* ---------- pose: what every live slot looks like for one state ---------- */

const move = (d) => k.translateAlong(P, d);
export function pose(s) {
  const put = {};
  const w = wheel(s.turn);
  put.pit = { html: w.pit };
  put.wheel = { html: w.face };
  put.hub = { html: hub(s.turn) };
  // pockets, sorted far to near so neighbours overlap correctly
  const spots = s.pockets.map((full, i) => {
    const a = ((-90 - 60 * (i + s.turn)) * Math.PI) / 180;
    return { full, z: s.pocketZ[i], x: REACH * Math.cos(a), y: REACH * Math.sin(a) };
  }).sort((a, b) => depth(a.x, a.y) - depth(b.x, b.y));
  spots.forEach((p, i) => { put[`pocket${i}`] = { on: p.full, t: move([p.x, p.y, p.z]) }; });
  put.stock = { t: move([0, 0, s.stockZ]) };
  for (let i = 0; i <= CAPACITY; i++) {
    const t = s.column[i];
    put[`tok${i}`] = { on: t !== undefined, t: move([0, 0, t ?? 0]) };
  }
  // a token standing in, or dropping through, a hole in the deck shows through that hole
  const top = s.column.length ? s.column[s.column.length - 1] : 0;
  put.plug = { on: top > TOP - 2 * TOK_H, t: move([0, 0, top]), clip: true };
  put.spillplug = { on: s.spillZ !== null && s.spillZ > TOP - 2 * TOK_H, t: move([0, 0, s.spillZ ?? 0]), clip: true };
  put.spill = { on: s.spillZ !== null, t: move([0, 0, s.spillZ ?? 0]), clip: s.spillZ !== null && s.spillZ < CUP_TOP };
  put.pusher = { html: pusher(s.tip) };
  put.sweep = { html: sweep(s.sweep) };
  put.stop = { html: stop(s.stop) };
  put.cleats = { html: cleats(s.belt) };
  put.handoff = { on: s.handoff !== null, t: move([0, (s.handoff ?? COL[1]) - COL[1], 0]) };
  const line = [...s.line].sort((a, b) => a.x - b.x);
  const near = line.filter((p) => p.x < 10), far = line.filter((p) => p.x >= 10);
  for (const [name, list] of [["before", near], ["past", far]]) for (let i = 0; i < PARCELS; i++) {
    const p = list[i];
    if (!p || p.x + BOX / 2 < TUNNEL_X + 1) { put[name + i] = { on: false }; continue; }
    const x0 = Math.max(TUNNEL_X, p.x - BOX / 2);
    put[name + i] = { on: true, html: parcel(+(x0 - p.x).toFixed(2), BOX / 2) + (p.token ? token(0, BELT_Y, FLOOR, "hi", true) : ""), t: move([p.x, 0, 0]) };
  }
  put.reject = { on: s.reject !== null, t: s.reject ? move([0, s.reject[0], s.reject[1]]) : "", clip: s.reject !== null && s.reject[1] < BIN_H - BELT_Z };
  put.knob = { html: knob(s.knob) };
  put.button = { t: move([0, 0, -1.6 * s.press]) };
  return put;
}
export const CLIPS = { spill: "tb-cup", reject: "tb-bin", plug: "tb-hole", spillplug: "tb-hole2" };
export { TOP, BELT_Y, BELT_Z };
