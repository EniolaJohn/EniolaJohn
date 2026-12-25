// node build.mjs [--light]  ->  floor-plan.html (follows the viewer's theme) or floor-plan-light.html
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../.claude/skills/anatomy/kit/iso-kit.mjs";
import { kitScript } from "../.claude/skills/anatomy/scripts/inline-kit.mjs";
import * as M from "./machine.mjs";
import { planOf, say, stateAt } from "./house.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const light = process.argv.includes("--light");
const name = light ? "floor-plan-light.html" : "floor-plan.html";

// The page runs the same modules the build draws with, minus their import/export lines.
const source = (file) => readFileSync(join(HERE, file), "utf8").replace(/^import .*$/gm, "").replace(/^export \{.*$/gm, "").replace(/^export /gm, "");
const names = [...readFileSync(join(HERE, "../.claude/skills/anatomy/kit/iso-kit.mjs"), "utf8").matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]);
const script = `const k = (() => {\n${kitScript()}\nreturn { ${names.join(", ")} };\n})();\n${["house.mjs", "machine.mjs", "live.js"].map(source).join("\n")}`;

const plan = planOf(12), start = stateAt(plan, 0);
const put = M.pose(plan, start, { knob: M.ANGLES[0], press: 0 });
const body = M.layers(plan).map(({ id, html }) => {
  if (!id) return html;
  const p = put[id] ?? {};
  return `<g data-slot="${id}"><g${p.t ? ` transform="${p.t}"` : ""}>${p.html ?? html}</g></g>`;
}).join("");

const svg = k.figureSvg({
  width: M.WIDTH, height: M.HEIGHT,
  label: "A plan-drawing machine. A lift takes the top off a model house, leaving the walls cut 1.2 metres above the floor. One gantry beam carries a probe over the cut house and a pen over a sheet of paper. As the probe follows the walls, doors, windows and furniture, the pen draws the same shapes, and the sheet becomes the floor plan.",
  body,
});

const css = `<style>
.iso{--anatomy-well:#070707;--fp-paper:#202020;--fp-floor:#161616;--fp-glass:#0c0f12;--fp-poche:#8d8d8d;--fp-cut:#5c5c5c}
.iso[data-theme="light"]{--anatomy-well:#c9c9c5;--fp-paper:#ffffff;--fp-floor:#f3f3f0;--fp-glass:#cfd4d6;--fp-poche:#55555a;--fp-cut:#8f8f94}
.fp-dark{fill:var(--anatomy-well)}.fp-paper{fill:var(--fp-paper)}.fp-floor{fill:var(--fp-floor)}.fp-glass{fill:var(--fp-glass)}
.fp-poche{fill:var(--fp-poche)}.fp-cut{fill:var(--fp-cut)}
.iso-line.fp-ink{stroke:var(--anatomy-mid)}
.iso-line.fp-ink[data-ink-tone="wall"]{stroke:var(--anatomy-lit);stroke-width:1px}
.iso-line.fp-ink[data-ink-tone="mid"]{stroke:var(--anatomy-hi)}
.iso-stage{cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;outline:none}
.iso-stage:focus-visible{outline:1px solid var(--anatomy-mid);outline-offset:6px}
</style>`;

const plate = k.plateHtml({
  fig: "Fig 1", title: "Floor plan",
  hint: "Click: next step · Knob: cut height",
  readout: say(plan, start),
  keys: [
    { mark: "lit", label: "The cut: walls sliced at 1.20 m, drawn heaviest" },
    { mark: "raised", label: "Probe and pen on one beam, so they always move together" },
  ],
  caption: "A floor plan is a building sliced level about 1.2 m above the floor, seen from straight above and drawn to scale. The lift takes the top off the model. Then the probe follows the house and the pen copies it: walls first, then doors and windows, then fixtures, then dimensions. Turn the knob to cut at 0.60 m instead: the slice passes under the 0.90 m window sills, and every window vanishes from the plan. Keys: left and right arrows step, C changes the cut.",
  body: `${css}<div class="iso-stage" tabindex="0" role="application" aria-label="Floor plan machine. Right and left arrows step through the drawing, C changes the cut height.">${svg}</div>`,
});

const theme = light ? "" : `<script>{const root=document.documentElement,q=matchMedia("(prefers-color-scheme: dark)"),set=()=>{const t=root.dataset.theme||(q.matches?"dark":"light");if(t==="light")document.body.dataset.theme="light";else delete document.body.dataset.theme;};new MutationObserver(set).observe(root,{attributes:true,attributeFilter:["data-theme"]});q.addEventListener("change",set);set();}</script>`;
let page = k.pageHtml({ title: "Floor plan", theme: light ? "light" : "dark", body: theme + plate, script });
page = page.replace("</title>", `</title><meta name="claude:search" content="An interactive isometric drawing that explains how a building floor plan is made. A machine lifts the top off a model house at the cut height, then a probe and pen on one beam trace the walls, openings, fixtures and dimensions onto a sheet.">`);
writeFileSync(join(HERE, name), page);
console.log("wrote", name, (page.length / 1024).toFixed(0) + " KB");
