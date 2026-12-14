// Procedural architectural line-art used ONLY as development placeholder imagery.
// Palette: neutral blacks, Saber red, Saber orange, white.
function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
}
export function artSvg(seed: string, w = 1600, h = 1000, label = true): string {
  const r = rng(seed);
  const n = (a: number, b: number) => a + r() * (b - a);
  const vx = n(0.3, 0.7) * w, vy = n(0.35, 0.55) * h;
  let g = "";
  const lines = 14;
  for (let i = 0; i <= lines; i++) {
    const x = (i / lines) * w;
    g += `<line x1="${x}" y1="${h}" x2="${vx}" y2="${vy}" stroke="#2b2b2b" stroke-width="1"/>`;
    g += `<line x1="${x}" y1="0" x2="${vx}" y2="${vy}" stroke="#222" stroke-width="1"/>`;
  }
  // towers / massing
  let blocks = "";
  const count = Math.floor(n(4, 8));
  for (let i = 0; i < count; i++) {
    const bw = n(0.06, 0.18) * w, bh = n(0.25, 0.75) * h, bx = n(0.05, 0.85) * w, by = h - bh - n(0, 0.1) * h;
    const tone = ["#141414", "#191919", "#111111", "#1e1e1e"][Math.floor(r() * 4)];
    blocks += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh + 200}" fill="${tone}" stroke="#363636"/>`;
    const rows = Math.floor(bh / 38);
    for (let k = 1; k < rows; k++) blocks += `<line x1="${bx}" x2="${bx + bw}" y1="${by + k * 38}" y2="${by + k * 38}" stroke="#2a2a2a"/>`;
    if (r() > 0.55) blocks += `<rect x="${bx + bw * 0.12}" y="${by + bh * n(0.1, 0.7)}" width="${bw * 0.76}" height="${n(14, 40)}" rx="3" fill="#F59A45" opacity="${n(0.25, 0.5).toFixed(2)}"/>`;
  }
  const arcR = n(0.18, 0.4) * h, ax = n(0.2, 0.8) * w, ay = n(0.25, 0.6) * h;
  const accent = r() > 0.5 ? "#C9341D" : "#F59A45";
  const sun = `<circle cx="${ax}" cy="${ay}" r="${arcR}" fill="none" stroke="${accent}" stroke-width="2" opacity=".85"/><circle cx="${ax}" cy="${ay}" r="${arcR * 0.6}" fill="none" stroke="${accent}" stroke-width="1" opacity=".4"/>`;
  const slab = `<rect x="0" y="${h * 0.86}" width="${w}" height="${h * 0.14}" fill="#0a0a0a"/><line x1="0" y1="${h * 0.86}" x2="${w}" y2="${h * 0.86}" stroke="#C9341D" stroke-width="2"/>`;
  const tag = label ? `<text x="28" y="${h - 24}" fill="#555" font-family="monospace" font-size="18" letter-spacing="3">SAMPLE IMAGERY · DEV ONLY</text>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"><rect width="${w}" height="${h}" fill="#0b0b0b"/><defs><filter id="sf"><feGaussianBlur stdDeviation="1.1"/></filter></defs><g filter="url(#sf)" shape-rendering="geometricPrecision">${g}${sun}${blocks}${slab}</g>${tag}</svg>`;
}
const FEMALE = /^(layla|nour|salma|dina|rana|mariam|heba|ola|sara|mona|hana|yasmin|nada|farah|reem|aya|menna|rawan|jana)\b/i;
/** Stylised flat portrait (sample imagery): skin tone, hair, clothes, accessories derive from the name. */
export function avatarSvg(name: string): string {
  const r = rng(name || "SG");
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const female = FEMALE.test(name.trim());
  const skin = pick(["#f1c9a5", "#e0ac84", "#c68a5e", "#a8683f", "#8a5232", "#f6d7bd"]);
  const hairC = pick(["#1b1412", "#2d1c14", "#3b2619", "#0f0d0d", "#5a3a22"]);
  const cloth = pick(["#d83b25", "#ff8a1f", "#2b2a2a", "#3a3a3d", "#8f2017", "#e8e3df", "#41423f"]);
  const bgA = pick(["#1c1210", "#171212", "#1a1414"]), glow = pick(["#d83b25", "#ff8a1f"]);
  const hijab = female && r() > 0.55, longHair = female && !hijab, beard = !female && r() > 0.5, glasses = r() > 0.6, curly = !female && r() > 0.7;
  let back = "", front = "";
  if (hijab) {
    const hc = pick(["#2b2a2a", "#d83b25", "#e8e3df", "#41423f", "#8f2017"]);
    back = `<path d="M200 70c-62 0-98 46-98 112 0 40 10 70 8 96h180c-2-26 8-56 8-96 0-66-36-112-98-112z" fill="${hc}"/>`;
    front = `<path d="M200 120c-44 0-68 30-68 66 0 8 2 14 4 20 12-28 36-44 64-44s52 16 64 44c2-6 4-12 4-20 0-36-24-66-68-66z" fill="${hc}"/>`;
  } else if (longHair) back = `<path d="M200 76c-58 0-92 40-92 104 0 48-10 86-18 118h220c-8-32-18-70-18-118 0-64-34-104-92-104z" fill="${hairC}"/>`;
  else front = curly
    ? `<g fill="${hairC}">${[[148,118],[172,100],[200,94],[228,100],[252,118],[140,146],[260,146]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="26"/>`).join("")}</g>`
    : `<path d="M142 150c-2-50 26-74 60-74s64 24 58 74c-10-22-30-34-58-34s-48 12-60 34z" fill="${hairC}"/>`;
  const body = `<path d="M70 500c0-84 52-124 130-124s130 40 130 124z" fill="${cloth}"/><path d="M168 376l32 40 32-40" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="6"/>`;
  const neck = `<rect x="176" y="296" width="48" height="84" rx="20" fill="${skin}"/><rect x="176" y="296" width="48" height="26" fill="rgba(0,0,0,.14)"/>`;
  const head = `<ellipse cx="200" cy="208" rx="66" ry="80" fill="${skin}"/><ellipse cx="134" cy="214" rx="10" ry="16" fill="${skin}"/><ellipse cx="266" cy="214" rx="10" ry="16" fill="${skin}"/>`;
  const face = `<g fill="#1a1110"><ellipse cx="174" cy="206" rx="6" ry="7"/><ellipse cx="226" cy="206" rx="6" ry="7"/></g><g stroke="${hairC}" stroke-width="5" stroke-linecap="round"><path d="M160 188q14-8 28 0"/><path d="M212 188q14-8 28 0"/></g><path d="M200 214v26" stroke="rgba(0,0,0,.22)" stroke-width="4" stroke-linecap="round"/><path d="M178 260q22 18 44 0" fill="none" stroke="#7a2a22" stroke-width="5" stroke-linecap="round"/>`;
  const extra = (beard ? `<path d="M140 236c2 52 30 76 60 76s58-24 60-76c-10 20-26 28-60 28s-50-8-60-28z" fill="${hairC}" opacity=".92"/><path d="M178 262q22 14 44 0" fill="none" stroke="#7a2a22" stroke-width="5" stroke-linecap="round"/>` : "") + (glasses ? `<g fill="none" stroke="#111" stroke-width="4"><rect x="150" y="190" width="42" height="32" rx="12"/><rect x="208" y="190" width="42" height="32" rx="12"/><path d="M192 204h16"/></g>` : "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500"><defs><radialGradient id="g" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="${glow}" stop-opacity=".38"/><stop offset="1" stop-color="${bgA}"/></radialGradient></defs><rect width="400" height="500" fill="${bgA}"/><rect width="400" height="500" fill="url(#g)"/>${back}${body}${neck}${head}${face}${front}${extra}</svg>`;
}

/** Soft hero backdrop: blurred glows + faint silhouettes, no hard edges. */
export function heroSvg(w = 2400, h = 1400): string {
  const towers = [[.08,.46,.1],[.2,.62,.12],[.36,.4,.09],[.55,.7,.13],[.7,.5,.1],[.84,.64,.12]]
    .map(([x, hh, ww]) => `<rect x="${x * w}" y="${h - hh * h}" width="${ww * w}" height="${hh * h + 50}" fill="#171414"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice">
<defs><radialGradient id="a" cx="75%" cy="30%" r="55%"><stop offset="0" stop-color="#d83b25" stop-opacity=".28"/><stop offset="1" stop-color="#d83b25" stop-opacity="0"/></radialGradient>
<radialGradient id="b" cx="25%" cy="85%" r="50%"><stop offset="0" stop-color="#ff8a1f" stop-opacity=".16"/><stop offset="1" stop-color="#ff8a1f" stop-opacity="0"/></radialGradient>
<filter id="s" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14"/></filter></defs>
<rect width="${w}" height="${h}" fill="#080707"/><rect width="${w}" height="${h}" fill="url(#a)"/><rect width="${w}" height="${h}" fill="url(#b)"/>
<g filter="url(#s)" opacity=".7">${towers}</g>
<rect width="${w}" height="${h}" fill="url(#a)" opacity=".4"/></svg>`;
}
