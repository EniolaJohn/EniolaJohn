import { CAPACITY, RATES, ARRIVALS, newBucket, refill, take } from "./bucket.mjs";
import { ANGLES, COL, FLOOR, PILE, PITCH, TOK_H, TOP } from "./machine.mjs";

const CYCLE = 1 / ARRIVALS;
const MOVE = 0.44;
const GRAVITY = 1100;
const REST = COL[1] - 7.4;
const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const stroke = (u) => (u < 0.5 ? ease(u / 0.5) : 1 - ease((u - 0.5) / 0.4));

export function newMachine(tokens = CAPACITY) {
  const bucket = newBucket(tokens);
  return {
    bucket, rate: 1, clock: 0.55, pockets: [true, true, true, true, false, false], pocketZ: [0, 0, 0, 0, 0, 0], turns: 1,
    column: Array.from({ length: tokens }, (_, i) => ({ z: FLOOR + i * TOK_H, v: 0 })),
    stockZ: 0, spill: null, queue: 0, line: [], cyc: null, act: null, belt: 0, tip: REST, sweep: 0, stop: 1, handoff: null, reject: null,
    knob: 0, press: 0, pressing: 0, last: "",
  };
}

export const request = (m, n = 1) => { m.queue += n; m.pressing = 0.14; };

// The wheel turns one pocket per token; `clock` counts pockets, moving in the first half of each beat.
const turnOf = (clock) => Math.floor(clock) + ease((clock % 1) / 0.5);
function arrive(m) {
  // six pockets ride round; index 0 is always the one under the stock tube
  m.pockets.unshift(m.pockets.pop());
  m.pocketZ.unshift(m.pocketZ.pop());
  m.turns += 1;
  m.pockets[0] = true; m.pocketZ[0] = TOK_H; m.stockZ = TOK_H;
  if (m.pockets[3] && refill(m.bucket)) { m.pockets[3] = false; m.column.push({ z: TOP, v: 0 }); }
  if (m.pockets[4]) { m.pockets[4] = false; m.spill = { z: TOP, v: 0 }; }
}

export function step(m, dt) {
  const before = m.clock;
  m.clock += dt * m.rate;
  if (Math.floor(before + 0.5) !== Math.floor(m.clock + 0.5)) arrive(m);

  // tokens settle under gravity; the pusher holds the stack up while it is out
  let floor = m.act?.ok && m.tip > REST + 0.4 ? FLOOR + TOK_H : FLOOR;
  for (const t of m.column) {
    if (t.z > floor) { t.v += GRAVITY * dt; t.z = Math.max(floor, t.z - t.v * dt); if (t.z === floor) t.v = 0; } else { t.z = floor; t.v = 0; }
    floor = t.z + TOK_H;
  }
  m.pocketZ[0] = Math.max(0, m.pocketZ[0] - dt * 40);
  m.stockZ = Math.max(0, m.stockZ - dt * 40);
  if (m.spill) { m.spill.v += GRAVITY * dt; m.spill.z -= m.spill.v * dt; if (m.spill.z <= PILE) m.spill = null; }

  // the belt indexes one pitch per request cycle, and only while there is work
  if (m.cyc === null && (m.queue > 0 || m.line.length)) startCycle(m, 0);
  if (m.cyc !== null) {
    const was = m.cyc;
    m.cyc += dt / CYCLE;
    const share = ease(m.cyc / MOVE), dx = share * PITCH;
    for (const p of m.line) p.x = p.from + dx;
    m.belt = m.beltFrom + dx;
    if (was < MOVE && m.cyc >= MOVE) {
      const p = m.line.find((q) => q.from === -PITCH);
      if (p) {
        const ok = take(m.bucket);
        m.act = { ok, p };
        m.stopFrom = m.stop;
        m.last = ok ? "allowed" : "rejected";
        if (ok) { m.column.shift(); m.handoff = COL[1]; } else { m.line.splice(m.line.indexOf(p), 1); m.reject = { y: 0, z: 0, v: 0, t: 0 }; }
      }
    }
    if (m.act) {
      const u = (m.cyc - MOVE) / (1 - MOVE), s = stroke(u);
      if (m.act.ok) {
        m.tip = REST + s * 17;
        if (m.handoff !== null) m.handoff = COL[1] + ease(u / 0.5) * 17;
        if (u >= 0.5 && m.handoff !== null) { m.handoff = null; m.act.p.token = true; }
        m.stop = Math.min(Math.max(m.stopFrom, ease(u / 0.35)), 1 - ease((u - 0.5) / 0.45));
      } else { m.sweep = s * 17; m.stop = Math.max(m.stopFrom, ease(u / 0.35)); }
    } else if (m.stop < 1 && m.cyc > MOVE) m.stop = Math.min(1, ease((m.cyc - MOVE) / 0.35));
    if (m.cyc >= 1) {
      const spare = m.cyc - 1;
      m.lowered = m.act?.ok;
      m.act = null; m.tip = REST; m.sweep = 0; m.cyc = null;
      if (m.lowered) m.stop = 0;
      for (const p of m.line) p.x = p.from + PITCH;
      m.line = m.line.filter((p) => p.x < 3 * PITCH);
      m.belt = m.beltFrom + PITCH;
      if (m.queue > 0 || m.line.length) startCycle(m, spare);
    }
  }
  if (m.reject) {
    const r = m.reject;
    r.t += dt;
    r.y = 23 * ease(r.t / 0.16);
    if (r.y > 18) { r.v += GRAVITY * dt; r.z -= r.v * dt; }
    if (r.z < -26) m.reject = null;
  }
  m.knob += (ANGLES[RATES.indexOf(m.rate)] - m.knob) * (1 - Math.exp(-dt / 0.09));
  m.pressing = Math.max(0, m.pressing - dt);
  m.press += ((m.pressing > 0 ? 1 : 0) - m.press) * (1 - Math.exp(-dt / 0.04));
}

function startCycle(m, at) {
  m.cyc = at;
  m.beltFrom = m.belt % 5;
  for (const p of m.line) p.from = p.x;
  if (m.queue > 0) { m.queue -= 1; m.line.push({ x: -3 * PITCH, from: -3 * PITCH, token: false }); }
}

export const view = (m) => ({
  turn: turnOf(m.clock) - m.turns, pockets: m.pockets, pocketZ: m.pocketZ, stockZ: m.stockZ,
  column: m.column.map((t) => t.z), spillZ: m.spill ? m.spill.z : null,
  tip: m.tip, sweep: m.sweep, stop: m.stop, belt: m.belt, handoff: m.handoff, line: m.line,
  reject: m.reject ? [m.reject.y, m.reject.z] : null, knob: m.knob, press: m.press,
});

export const say = (m) => {
  const b = m.bucket;
  return `${b.tokens}/${CAPACITY} tokens · +${m.rate}/s · ${b.allowed} allowed · ${b.rejected} rejected`;
};
