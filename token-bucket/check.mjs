// node check.mjs: drives the machine and proves the drawing's state always matches the model.
import assert from "node:assert/strict";
import { CAPACITY } from "./bucket.mjs";
import { FLOOR, PARCELS, pose, TOK_H } from "./machine.mjs";
import { newMachine, request, step, view } from "./sim.mjs";

for (const rate of [0.5, 1, 2]) {
  const m = newMachine(); m.rate = rate;
  const log = []; let t = 0, firstNo = null, most = 0;
  request(m, 100);
  for (let i = 0; i < 240 * 45; i++) {
    const a = m.bucket.allowed;
    step(m, 1 / 240); t += 1 / 240;
    if (m.bucket.allowed > a) log.push(t);
    if (firstNo === null && m.bucket.rejected) firstNo = m.bucket.allowed;
    assert.equal(m.column.length, m.bucket.tokens);
    m.column.forEach((c, j) => assert(c.z >= FLOOR + j * TOK_H - 1e-6, "a token sank"));
    assert(m.bucket.tokens >= 0 && m.bucket.tokens <= CAPACITY);
    most = Math.max(most, m.line.length);
    if (i % 97 === 0) assert(!JSON.stringify(pose(view(m))).match(/NaN|undefined/));
  }
  for (let i = 0; i < log.length; i++) for (let j = i; j < log.length; j++) assert(j - i + 1 <= CAPACITY + rate * (log[j] - log[i]) + 1 + 1e-6);
  assert.equal(m.bucket.allowed + m.bucket.rejected, 100);
  assert(most <= 2 * PARCELS);
  console.log(`rate ${rate}/s: ${firstNo} allowed before the first 429, ${m.bucket.allowed} of 100 in all, ${m.bucket.spilled} spilled`);
}
