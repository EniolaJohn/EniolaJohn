// node build.mjs [--light]  ->  token-bucket.html (follows the viewer's theme) or token-bucket-light.html
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../.claude/skills/anatomy/kit/iso-kit.mjs";
import { kitScript } from "../.claude/skills/anatomy/scripts/inline-kit.mjs";
import * as M from "./machine.mjs";
import { newMachine, say, view } from "./sim.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const light = process.argv.includes("--light");
const name = light ? "token-bucket-light.html" : "token-bucket.html";

// The page runs the same modules the build draws with, minus their import/export lines.
const source = (file) => readFileSync(join(HERE, file), "utf8").replace(/^import .*$/gm, "").replace(/^export \{.*$/gm, "").replace(/^export /gm, "");
const names = [...readFileSync(join(HERE, "../.claude/skills/anatomy/kit/iso-kit.mjs"), "utf8").matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]);
const script = `const k = (() => {\n${kitScript()}\nreturn { ${names.join(", ")} };\n})();\n${["bucket.mjs", "machine.mjs", "sim.mjs", "live.js"].map(source).join("\n")}`;

const m = newMachine();
const put = M.pose(view(m));
const body = M.layers().map(({ id, html }) => {
  if (!id) return html;
  const p = put[id] ?? {}, clip = p.clip ? ` clip-path="url(#${M.CLIPS[id]})"` : "";
  return `<g data-slot="${id}"${clip}${p.on === false ? ' style="display:none"' : ""}><g${p.t ? ` transform="${p.t}"` : ""}>${p.html ?? html}</g></g>`;
}).join("");

const svg = k.figureSvg({
  width: M.WIDTH, height: M.HEIGHT,
  label: "A token-operated gate. A turning wheel drops tokens into a column that holds eight. Parcels ride a belt past the foot of the column: each one that finds a token carries it through to the server, and each one that finds the column empty is swept into a bin marked 429. When the column is full, the wheel carries the next token past it into a spill cup.",
  body: M.defs() + body,
});

const css = `<style>
.tb-dark{fill:var(--anatomy-well);stroke:none}
.iso{--anatomy-well:#070707}.iso[data-theme="light"]{--anatomy-well:#c9c9c5}
.iso-stage{cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;outline:none}
.iso-stage:focus-visible{outline:1px solid var(--anatomy-mid);outline-offset:6px}
.iso-stage pre{margin:0}
</style>`;

const plate = k.plateHtml({
  fig: "Fig 1", title: "Token bucket",
  hint: "Click: a request · Hold: a flood",
  readout: say(m),
  keys: [
    { mark: "lit", label: "Tokens in the bucket: one is spent per request" },
    { mark: "raised", label: "Refill wheel: one token per tick; click the knob to change the rate" },
  ],
  caption: "A token bucket, built as a token-operated gate. The wheel drops tokens into the column at a steady rate, and the column holds eight. A parcel that finds a token carries it through; one that finds none goes straight into the 429 bin. When the column is full it blocks its own hole, so the next token rides on and spills: an idle client saves up a burst of eight, never more. Over any t seconds, about 8 + rate × t requests can get through, however many arrive. Keys: space sends one, B sends 20, arrows change the rate.",
  body: `${css}<div class="iso-stage" tabindex="0" role="application" aria-label="Token bucket. Space sends a request, B sends a burst of 20, arrow keys change the refill rate.">${svg}</div>`,
});

const theme = light ? "" : `<script>{const root=document.documentElement,q=matchMedia("(prefers-color-scheme: dark)"),set=()=>{const t=root.dataset.theme||(q.matches?"dark":"light");if(t==="light")document.body.dataset.theme="light";else delete document.body.dataset.theme;};new MutationObserver(set).observe(root,{attributes:true,attributeFilter:["data-theme"]});q.addEventListener("change",set);set();}</script>`;
let page = k.pageHtml({ title: "Token bucket", theme: light ? "light" : "dark", body: theme + plate, script });
page = page.replace("</title>", `</title><meta name="claude:search" content="An interactive isometric drawing that explains how a token bucket rate limiter works. Click to send a request or hold to flood it, and watch tokens get spent, refill and spill, with rejected requests falling into a 429 bin.">`);
writeFileSync(join(HERE, name), page);
console.log("wrote", name, (page.length / 1024).toFixed(0) + " KB");
