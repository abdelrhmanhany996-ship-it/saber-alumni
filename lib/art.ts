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
    if (r() > 0.55) blocks += `<rect x="${bx + bw * 0.12}" y="${by + bh * n(0.1, 0.7)}" width="${bw * 0.76}" height="${n(14, 40)}" fill="#F59A45" opacity="${n(0.55, 0.95).toFixed(2)}"/>`;
  }
  const arcR = n(0.18, 0.4) * h, ax = n(0.2, 0.8) * w, ay = n(0.25, 0.6) * h;
  const accent = r() > 0.5 ? "#C9341D" : "#F59A45";
  const sun = `<circle cx="${ax}" cy="${ay}" r="${arcR}" fill="none" stroke="${accent}" stroke-width="2" opacity=".85"/><circle cx="${ax}" cy="${ay}" r="${arcR * 0.6}" fill="none" stroke="${accent}" stroke-width="1" opacity=".4"/>`;
  const slab = `<rect x="0" y="${h * 0.86}" width="${w}" height="${h * 0.14}" fill="#0a0a0a"/><line x1="0" y1="${h * 0.86}" x2="${w}" y2="${h * 0.86}" stroke="#C9341D" stroke-width="2"/>`;
  const tag = label ? `<text x="28" y="${h - 24}" fill="#555" font-family="monospace" font-size="18" letter-spacing="3">SAMPLE IMAGERY · DEV ONLY</text>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"><rect width="${w}" height="${h}" fill="#0b0b0b"/>${g}${sun}${blocks}${slab}${tag}</svg>`;
}
export function avatarSvg(name: string): string {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
  const r = rng(name);
  const a = Math.floor(r() * 360);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500"><rect width="400" height="500" fill="#101010"/><g stroke="#222" stroke-width="1">${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 50}" y1="0" x2="${i * 50}" y2="500"/>`).join("")}</g><circle cx="200" cy="250" r="${120 + (a % 40)}" fill="none" stroke="#F59A45" stroke-width="1.5" opacity=".6"/><text x="200" y="285" text-anchor="middle" font-family="Impact, Arial Narrow, sans-serif" font-size="140" fill="none" stroke="#F59A45" stroke-width="2">${initials}</text><rect x="0" y="496" width="400" height="4" fill="#C9341D"/></svg>`;
}
