// Share cards (og:image, 1200 × 630) for each page, drawn as HTML with the
// site's own fonts and captured with headless Chrome. The PNGs are committed in
// public/og/, so the CI build does not need Chrome. Run it again after changing
// a title or the case study: `node scripts/og-cards.mjs`.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "..");
const CHROME =
  process.env.CHROME ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const url = (p) => pathToFileURL(join(ROOT, p)).href;

const FONTS = `
@font-face { font-family: 'SG'; font-weight: 300 700; src: url('${url("node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2")}') format('woff2'); }
@font-face { font-family: 'Plex'; font-weight: 400; src: url('${url("node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2")}') format('woff2'); }
@font-face { font-family: 'Plex'; font-weight: 400; src: url('${url("node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-ext-400-normal.woff2")}') format('woff2'); unicode-range: U+0100-024F; }
@font-face { font-family: 'JBM'; font-weight: 100 800; src: url('${url("node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2")}') format('woff2'); }
`;

const CSS = `
${FONTS}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { background: #0a0c0b; color: #eceeed; font-family: 'Plex', sans-serif; position: relative; }
.glow { position: absolute; width: 760px; height: 760px; right: -260px; top: -320px; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(45, 230, 166, 0.16), rgba(45, 230, 166, 0)); }
.grid { position: absolute; inset: 0; opacity: 0.5;
  background-image: linear-gradient(#141a17 1px, transparent 1px), linear-gradient(90deg, #141a17 1px, transparent 1px);
  background-size: 48px 48px; mask-image: linear-gradient(90deg, transparent 0%, #000 55%); }
.wrap { position: absolute; inset: 0; padding: 64px 72px; display: flex; flex-direction: column; }
.brand { display: flex; align-items: center; gap: 14px; font-family: 'SG'; font-weight: 600; font-size: 30px; letter-spacing: -0.01em; }
.brand img { width: 46px; height: 46px; }
.brand .ink { color: #2de6a6; }
.kicker { margin-top: auto; font-family: 'JBM'; font-weight: 600; font-size: 21px; letter-spacing: 0.14em; text-transform: uppercase; color: #2de6a6; }
h1 { margin-top: 18px; font-family: 'SG'; font-weight: 700; font-size: 92px; line-height: 0.98; letter-spacing: -0.035em; display: flex; align-items: center; gap: 22px; }
h1 img { width: 80px; height: 80px; }
.lead { margin-top: 22px; font-size: 31px; line-height: 1.32; color: #a3ada8; max-width: 900px; }
.foot { margin-top: 40px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.chip { font-family: 'JBM'; font-size: 19px; padding: 9px 16px; border: 1px solid #36403b; border-radius: 999px; color: #d4d9d6; background: #111513; }
.place { margin-left: auto; font-family: 'JBM'; font-size: 19px; color: #7f8a84; display: flex; align-items: center; gap: 10px; }
.place::before { content: ''; width: 10px; height: 10px; border-radius: 50%; background: #2de6a6; }
.split .lead { max-width: 560px; font-size: 29px; }
.split h1 { font-size: 84px; }
.shot { position: absolute; right: -40px; top: 150px; width: 600px; border-radius: 18px; overflow: hidden;
  border: 1px solid #36403b; box-shadow: 0 30px 80px rgba(0, 0, 0, 0.55); background: #111513; }
.shot .bar { height: 34px; display: flex; align-items: center; gap: 8px; padding: 0 14px; border-bottom: 1px solid #232a26; }
.shot .bar i { width: 11px; height: 11px; border-radius: 50%; background: #36403b; }
.shot img { display: block; width: 100%; }
`;

const page = (
  body,
  split = false,
) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head>
<body class="${split ? "split" : ""}"><div class="grid"></div><div class="glow"></div>${body}</body></html>`;

const brand = `<div class="brand"><img src="${url("public/favicon.svg")}" alt=""><span>ismaelhv<span class="ink">.com</span></span></div>`;

const home = ({ kicker, title, lead, place }) =>
  page(`<div class="wrap">${brand}
  <p class="kicker">${kicker}</p>
  <h1>Ismael Hurtado</h1>
  <p class="lead">${title} ${lead}</p>
  <div class="foot">${["React", "Node.js", "TypeScript", "NestJS", "LLM · RAG"].map((c) => `<span class="chip">${c}</span>`).join("")}
  <span class="place">${place}</span></div></div>`);

const study = ({ kicker, lead, path }) =>
  page(
    `<div class="shot"><div class="bar"><i></i><i></i><i></i></div><img src="${url("public/work/chatt-world-landing.webp")}" alt=""></div>
  <div class="wrap">${brand}
  <p class="kicker">${kicker}</p>
  <h1><img src="${url("public/work/chatt-world-logo.svg")}" alt="">Chatt World</h1>
  <p class="lead">${lead}</p>
  <div class="foot"><span class="chip">${path}</span></div></div>`,
    true,
  );

const CARDS = {
  "home-en": home({
    kicker: "Senior Full Stack Engineer · AI and LLM",
    title: "I build full stack and AI software,",
    lead: "from idea to production.",
    place: "Lima, Peru",
  }),
  "home-es": home({
    kicker: "Senior Full Stack Engineer · IA y LLM",
    title: "Desarrollo software full stack e IA,",
    lead: "de la idea a producción.",
    place: "Lima, Perú",
  }),
  "chatt-world-en": study({
    kicker: "Case study · Own product",
    lead: "A group chat where every message arrives in each reader's language.",
    path: "ismaelhv.com/work/chatt-world",
  }),
  "chatt-world-es": study({
    kicker: "Caso de estudio · Producto propio",
    lead: "Un chat de grupos donde cada mensaje llega en el idioma de cada lector.",
    path: "ismaelhv.com/es/work/chatt-world",
  }),
};

const tmp = mkdtempSync(join(tmpdir(), "og-"));
for (const [name, html] of Object.entries(CARDS)) {
  const file = join(tmp, `${name}.html`);
  writeFileSync(file, html);
  const out = join(ROOT, "public/og", `${name}.png`);
  execFileSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--allow-file-access-from-files",
      "--force-device-scale-factor=1",
      "--virtual-time-budget=3000",
      "--window-size=1200,630",
      `--screenshot=${out}`,
      pathToFileURL(file).href,
    ],
    { stdio: "ignore" },
  );
  console.log("ok", out);
}
