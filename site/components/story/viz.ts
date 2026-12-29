// Project diagrams: one small animated drawing per project, in the page's own language
// (ink hairlines, the ASCII field's glyphs, the theme accent used once). Each drawing is
// computed from time alone, runs only while it is on screen, and holds a still frame
// under reduced motion.
import type { VizKind } from "@/lib/data";

type Ctx = CanvasRenderingContext2D;
type Colors = { ink: string; muted: string; accent: string; paper: string };

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const frac = (x: number) => x - Math.floor(x);
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// Atlas: a layered graph search. A query lands (accent); the search takes long hops across the
// sparse upper layer (ringed nodes), then short hops through the dense one, and rings the nearest results.
const NODES = Array.from({ length: 64 }, (_, i) => [0.05 + 0.9 * hash(i * 3 + 1), 0.1 + 0.8 * hash(i * 7 + 2)] as const);
const gdist = (a: readonly number[], b: readonly number[]) => (1.6 * (a[0] - b[0])) ** 2 + (a[1] - b[1]) ** 2;
const nearest = (from: readonly number[], pool: number[], k: number) => pool.slice().sort((x, y) => gdist(NODES[x], from) - gdist(NODES[y], from)).slice(0, k);
const ALL = NODES.map((_, i) => i), UPPER = ALL.filter((i) => i % 7 === 0);
const NEAR = ALL.map((i) => nearest(NODES[i], ALL.filter((j) => j !== i), 4));
const UPNEAR = ALL.map((i) => nearest(NODES[i], UPPER.filter((j) => j !== i), 3));
const routes = new Map<number, { q: readonly number[]; path: number[]; split: number; hits: number[] }>();
function route(cyc: number) {
  let r = routes.get(cyc);
  if (r) return r;
  const q = [0.12 + 0.76 * hash(cyc * 13 + 5), 0.15 + 0.7 * hash(cyc * 17 + 9)] as const;
  const path = [UPPER[0]];
  const walk = (nbrs: number[][]) => { for (;;) { const cur = path[path.length - 1], nxt = nearest(q, nbrs[cur], 1)[0]; if (gdist(NODES[nxt], q) >= gdist(NODES[cur], q)) return; path.push(nxt); } };
  walk(UPNEAR); const split = path.length - 1; walk(NEAR);
  r = { q, path, split, hits: nearest(q, ALL, 3) };
  routes.clear(); routes.set(cyc, r);
  return r;
}
function graph(ctx: Ctx, w: number, h: number, t: number, c: Colors) {
  const period = 5, cyc = Math.floor(t / period), ph = frac(t / period), fade = 1 - smooth(0.92, 1, ph);
  const { q, path, split, hits } = route(cyc), P = (i: number) => [NODES[i][0] * w, NODES[i][1] * h] as const;
  const r = Math.max(2, h / 90);
  ctx.lineWidth = 1; ctx.strokeStyle = c.muted; ctx.globalAlpha = 0.18;
  ctx.beginPath();
  ALL.forEach((i) => NEAR[i].forEach((j) => { if (i < j || !NEAR[j].includes(i)) { const [ax, ay] = P(i), [bx, by] = P(j); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); } }));
  ctx.stroke();
  ALL.forEach((i) => {
    const [x, y] = P(i);
    ctx.globalAlpha = 0.55; ctx.fillStyle = c.muted; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    if (i % 7 === 0) { ctx.globalAlpha = 0.6; ctx.strokeStyle = c.ink; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, Math.PI * 2); ctx.stroke(); }
  });
  const qx = q[0] * w, qy = q[1] * h, s = r * 2.4 * smooth(0, 0.08, ph) * fade;
  ctx.globalAlpha = fade; ctx.strokeStyle = c.accent; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(qx - s, qy); ctx.lineTo(qx + s, qy); ctx.moveTo(qx, qy - s); ctx.lineTo(qx, qy + s); ctx.stroke();
  // The walk: each hop gets an equal slice of 0.1–0.7 of the cycle; upper-layer hops are dashed.
  const hops = path.length - 1, prog = hops ? smooth(0.1, 0.7, ph) * hops : 0;
  ctx.strokeStyle = c.ink; ctx.lineWidth = 1.25;
  for (let k = 0; k < hops && k < prog; k++) {
    const [ax, ay] = P(path[k]), [bx, by] = P(path[k + 1]), f = Math.min(1, prog - k);
    ctx.globalAlpha = 0.85 * fade; ctx.setLineDash(k < split ? [4, 4] : []);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f); ctx.stroke();
  }
  ctx.setLineDash([]);
  const k = Math.min(hops, Math.floor(prog)), f = prog - k, [ax, ay] = P(path[k]), [bx, by] = k < hops ? P(path[k + 1]) : [ax, ay];
  ctx.globalAlpha = fade * (1 - smooth(0.72, 0.8, ph)); ctx.fillStyle = c.accent;
  ctx.beginPath(); ctx.arc(ax + (bx - ax) * f, ay + (by - ay) * f, r * 1.6, 0, Math.PI * 2); ctx.fill();
  // Results: the nearest nodes get rings, one after another.
  hits.forEach((i, n) => {
    const g = smooth(0.72 + n * 0.04, 0.8 + n * 0.04, ph) * fade; if (g <= 0) return;
    const [x, y] = P(i); ctx.globalAlpha = g; ctx.strokeStyle = c.accent; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.arc(x, y, r * (1.5 + 2 * g), 0, Math.PI * 2); ctx.stroke();
  });
}

// Probe: fabricated sites (small cells) fall toward the detector's threshold. Most are stopped
// and crossed out; now and then one slips through in the accent colour and a second ring closes
// around it and catches it.
function probe(ctx: Ctx, w: number, h: number, t: number, c: Colors) {
  const cols = 9, gate = h * 0.56, catchY = h * 0.82, size = Math.max(8, Math.round(h / 26));
  ctx.globalAlpha = 0.6; ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.setLineDash([3, 5]);
  ctx.beginPath(); ctx.moveTo(w * 0.04, gate); ctx.lineTo(w * 0.96, gate); ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i < cols * 3; i++) {
    const col = i % cols, row = Math.floor(i / cols);
    const x = w * (0.1 + (0.8 * col) / (cols - 1));
    const v = 0.2 + hash(i + 40) * 0.04, p = t * v + row / 3 + hash(i) * 0.25;
    const q = frac(p), n = Math.floor(p);
    const escapes = hash(i * 31 + n * 7) < 0.1;
    const top = h * 0.04, travel = (catchY - top) / 0.8;
    let y = top + q * travel, cross = 0, alpha = smooth(0, 0.08, q), color = c.ink, ring = 0;
    const atGate = (gate - size - top) / travel;
    if (!escapes) {
      if (q > atGate) { y = gate - size; cross = smooth(atGate, atGate + 0.06, q); alpha *= 1 - smooth(atGate + 0.12, atGate + 0.3, q); }
    } else {
      color = c.accent;
      const atCatch = (catchY - top) / travel;
      if (q > atCatch) y = catchY;
      ring = smooth(atCatch - 0.12, atCatch, q);
      cross = smooth(atCatch, atCatch + 0.04, q);
      alpha *= 1 - smooth(atCatch + 0.08, atCatch + 0.18, q);
      if (cross > 0.5) color = c.ink;
    }
    if (alpha <= 0.01) continue;
    ctx.globalAlpha = alpha * 0.85; ctx.strokeStyle = color; ctx.lineWidth = 1;
    ctx.strokeRect(x - size / 2, y - size / 2, size, size);
    if (cross > 0) {
      const d = (size / 2) * cross;
      ctx.beginPath(); ctx.moveTo(x - d, y - d); ctx.lineTo(x + d, y + d); ctx.moveTo(x + d, y - d); ctx.lineTo(x - d, y + d); ctx.stroke();
    }
    if (ring > 0 && ring < 1.01 && cross < 1) {
      ctx.globalAlpha = alpha * ring * 0.8; ctx.strokeStyle = c.ink;
      ctx.beginPath(); ctx.arc(x, catchY, size * (3.2 - 2.1 * ring), 0, Math.PI * 2); ctx.stroke();
    }
  }
}

// CloudDeploy: a pulse runs through commit → build → deploy → run, each stage filling as it
// passes; then the workload's pods appear one by one and keep a quiet heartbeat.
function deploy(ctx: Ctx, w: number, h: number, t: number, c: Colors) {
  const period = 6, ph = frac(t / period);
  const y = h * 0.42, xs = [0.08, 0.27, 0.46, 0.65].map((k) => w * k), r = Math.max(5, h / 34);
  const fade = 1 - smooth(0.93, 1, ph);
  const labels = ["commit", "build", "deploy", "run"];
  ctx.lineWidth = 1; ctx.strokeStyle = c.muted; ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.moveTo(xs[0], y); ctx.lineTo(w * 0.74, y); ctx.stroke();
  // Pulse position: one segment per 0.15 of the cycle.
  const seg = ph / 0.15, at = Math.min(3, seg);
  const px = xs[Math.floor(at)] + (xs[Math.min(3, Math.floor(at) + 1)] - xs[Math.floor(at)]) * frac(at) * (at < 3 ? 1 : 0);
  // Drawn trail behind the pulse.
  ctx.strokeStyle = c.ink; ctx.globalAlpha = 0.9 * fade;
  ctx.beginPath(); ctx.moveTo(xs[0], y); ctx.lineTo(px, y); ctx.stroke();
  ctx.font = `${Math.max(10, Math.round(h / 24))}px "DM Sans", sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "top";
  xs.forEach((x, k) => {
    const lit = smooth(k - 0.05, k + 0.1, seg) * fade;
    ctx.globalAlpha = 1; ctx.fillStyle = c.paper; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.5 + 0.5 * lit; ctx.strokeStyle = c.ink; ctx.stroke();
    if (lit > 0) { ctx.globalAlpha = lit; ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill(); }
    if (h >= 64) { ctx.globalAlpha = 0.45 + 0.4 * lit; ctx.fillStyle = c.muted; ctx.fillText(labels[k], x, y + r * 2.4); } // too short to fit the labels
  });
  if (seg < 3.2) { ctx.globalAlpha = fade; ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(px, y, r * 0.45, 0, Math.PI * 2); ctx.fill(); }
  // The running workload.
  const gx = w * 0.79, gs = Math.min(Math.max(12, h / 13), h / 5), gap = gs * 0.55, gy = y - (gs * 3 + gap * 2) / 2;
  for (let k = 0; k < 9; k++) {
    const appear = smooth(0.5 + k * 0.035, 0.56 + k * 0.035, ph) * fade;
    if (appear <= 0) continue;
    const x = gx + (k % 3) * (gs + gap), yy = gy + Math.floor(k / 3) * (gs + gap);
    ctx.globalAlpha = appear * 0.85; ctx.strokeStyle = c.ink; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(x, yy, gs, gs, 3); ctx.stroke();
    const beat = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.4 - k * 0.7), 3);
    ctx.globalAlpha = appear * beat; ctx.fillStyle = c.ink;
    ctx.beginPath(); ctx.arc(x + gs / 2, yy + gs / 2, gs * 0.12, 0, Math.PI * 2); ctx.fill();
  }
}

// SentimentSignal · Tape: a ticker tape scrolls across the middle, each symbol followed by its
// sentiment score, spaced by real text width so nothing collides. Now and then a post ($cashtag)
// drifts up into the tape; when it reaches its symbol, the symbol lights in the accent colour.
// The tickers SentimentSignal's live feed shows.
const TICKERS = ["NVDA", "TSLA", "AAPL", "META", "AMZN", "MSFT", "JPM", "XOM", "GOOGL", "BRK-B"];
function tape(ctx: Ctx, w: number, h: number, t: number, c: Colors) {
  const n = TICKERS.length, ty = h * 0.4;
  const size = Math.max(14, Math.min(22, Math.round(h / 13))), small = Math.max(11, Math.round(size * 0.62));
  const sans = `500 ${size}px "DM Sans", sans-serif`, mono = (px: number) => `${px}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  const score = (idx: number, tt: number) => Math.sin(tt * 0.35 + idx * 1.7) * 0.9;
  const fmt = (v: number) => (v >= 0 ? "+" : "\u2212") + Math.abs(v).toFixed(2);
  // Lay the entries out by measured width: symbol, a small gap, score, then a wide gap.
  ctx.font = sans; const symW = TICKERS.map((s) => ctx.measureText(s).width);
  ctx.font = mono(small); const scoreW = ctx.measureText("+0.00").width;
  const gapIn = size * 0.45, gapOut = size * 1.6;
  const off: number[] = []; let len = 0;
  for (let i = 0; i < n; i++) { off.push(len); len += symW[i] + gapIn + scoreW + gapOut; }
  const speed = size * 2.2;
  const xOf = (i: number, tt: number) => off[i % n] + Math.floor(i / n) * len - ((tt * speed) % len);
  // Posts: one every 1.1s. Each picks a symbol that will be mid-screen when it arrives.
  const every = 1.1, life = 2.6, lit: Record<number, number> = {};
  const posts: { k: number; age: number; i: number }[] = [];
  for (let k = Math.floor(t / every); k > Math.floor((t - life - 1) / every); k--) {
    const born = k * every, age = t - born; if (age < 0) continue;
    const want = w * (0.2 + 0.6 * hash(k * 5 + 2)), arrive = born + life;
    let idx = 0, best = 1e9;
    for (let i = 0; i < n * 3; i++) { const d = Math.abs(xOf(i, arrive) + symW[i % n] / 2 - want); if (d < best) { best = d; idx = i; } }
    if (age >= life) { const since = age - life; if (since < 1) lit[idx % n] = Math.max(lit[idx % n] || 0, 1 - since); continue; }
    posts.push({ k, age, i: idx });
  }
  // The rail under the tape.
  ctx.globalAlpha = 0.35; ctx.strokeStyle = c.muted; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, ty + size * 0.9); ctx.lineTo(w, ty + size * 0.9); ctx.stroke();
  ctx.textBaseline = "middle"; ctx.textAlign = "left";
  const edge = Math.min(80, w * 0.12);
  for (let i = 0; i < n * 3; i++) {
    const x = xOf(i, t), idx = i % n, end = x + symW[idx] + gapIn + scoreW;
    if (end < 0 || x > w) continue;
    const fade = smooth(0, edge, x) * (1 - smooth(w - edge, w, end)), L = lit[idx] || 0, v = score(idx, t);
    ctx.globalAlpha = fade * (0.8 + 0.2 * L); ctx.fillStyle = L > 0.05 ? c.accent : c.ink;
    ctx.font = sans; ctx.fillText(TICKERS[idx], x, ty);
    ctx.globalAlpha = fade * (L > 0.05 ? 1 : 0.7); ctx.fillStyle = L > 0.05 ? c.accent : v >= 0 ? c.ink : c.muted;
    ctx.font = mono(small); ctx.fillText(fmt(v), x + symW[idx] + gapIn, ty + size * 0.06);
  }
  // The chatter: a few posts rising from below toward the symbol they mention.
  ctx.font = mono(small); ctx.textAlign = "center";
  posts.forEach((p) => {
    const q = p.age / life, idx = p.i % n, tx = xOf(p.i, t) + symW[idx] / 2;
    const x0 = tx + (hash(p.k * 7) - 0.5) * size * 4, x = x0 + (tx - x0) * smooth(0.3, 1, q);
    const y = h * 0.92 - (h * 0.92 - (ty + size * 1.5)) * smooth(0, 1, q);
    ctx.globalAlpha = smooth(0, 0.2, q) * (1 - smooth(0.75, 1, q)) * 0.55 * smooth(0, edge, x) * (1 - smooth(w - edge, w, x));
    ctx.fillStyle = c.muted; ctx.fillText("$" + TICKERS[idx], x, y);
  });
  ctx.textAlign = "left";
}

// filmprint: a film strip runs past; each frame carries a rating bar, and one frame at a
// time is picked out in the accent colour as the stat being read.
function film(ctx: Ctx, w: number, h: number, t: number, c: Colors) {
  const fh = Math.min(h * 0.62, 70), fw = fh * 0.9, gap = fh * 0.12, y = (h - fh) / 2, pitch = fw + gap;
  const off = (t * fw * 0.5) % pitch, base = Math.floor((t * fw * 0.5) / pitch), hole = Math.max(2, fh / 14);
  ctx.lineWidth = 1; ctx.strokeStyle = c.muted; ctx.globalAlpha = 0.45;
  ctx.beginPath(); ctx.moveTo(0, y - hole * 2.4); ctx.lineTo(w, y - hole * 2.4); ctx.moveTo(0, y + fh + hole * 2.4); ctx.lineTo(w, y + fh + hole * 2.4); ctx.stroke();
  for (let x = -off; x < w + pitch; x += pitch / 3) { ctx.globalAlpha = 0.35; ctx.fillStyle = c.muted; ctx.fillRect(x, y - hole * 1.6, hole, hole); ctx.fillRect(x, y + fh + hole * 0.6, hole, hole); }
  const lit = Math.floor(t / 1.6);
  for (let i = -1; i * pitch - off < w + pitch; i++) {
    const x = i * pitch - off, id = base + i, edge = smooth(0, w * 0.12, x) * (1 - smooth(w * 0.88, w, x + fw));
    const on = hash(id * 5 + lit * 11) < 0.18;
    ctx.globalAlpha = 0.7 * edge; ctx.strokeStyle = on ? c.accent : c.ink;
    ctx.strokeRect(x + 0.5, y + 0.5, fw, fh);
    const bar = (0.25 + 0.65 * hash(id * 3 + 1)) * (fh - 12);
    ctx.globalAlpha = (on ? 1 : 0.55) * edge; ctx.fillStyle = on ? c.accent : c.ink;
    ctx.fillRect(x + fw * 0.3, y + fh - 6 - bar, fw * 0.4, bar);
  }
}

// ── More work: small, quiet card animations ───────────────────────────────

// EnvisionVR: a wireframe cube turning slowly in space, one corner picked out.
function cube(ctx: Ctx, w: number, h: number, t: number, c: Colors) {
  const s = Math.min(w, h) * 0.26, cx = w * 0.5, cy = h * 0.5, a = t * 0.45, b = 0.5 + Math.sin(t * 0.3) * 0.15;
  const V: [number, number, number][] = [];
  for (let i = 0; i < 8; i++) {
    let x = i & 1 ? 1 : -1, y = i & 2 ? 1 : -1, z = i & 4 ? 1 : -1;
    [x, z] = [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
    [y, z] = [y * Math.cos(b) - z * Math.sin(b), y * Math.sin(b) + z * Math.cos(b)];
    const p = 3 / (3 + z); V.push([cx + x * s * p, cy + y * s * p, z]);
  }
  ctx.strokeStyle = c.ink; ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) for (const bit of [1, 2, 4]) { const j = i | bit; if (j === i) continue;
    ctx.globalAlpha = 0.25 + 0.35 * (1 - (V[i][2] + V[j][2] + 2) / 4);
    ctx.beginPath(); ctx.moveTo(V[i][0], V[i][1]); ctx.lineTo(V[j][0], V[j][1]); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(V[6][0], V[6][1], 3, 0, Math.PI * 2); ctx.fill();
}

// MovieMind: five titles with score bars that re-rank every few seconds; the top one is lit.
function rank(ctx: Ctx, w: number, h: number, t: number, c: Colors) {
  const n = 5, period = 2.8, cyc = Math.floor(t / period), age = t - cyc * period, k = smooth(0, 0.7, age);
  const score = (id: number, cy: number) => 0.35 + 0.6 * hash(id * 17 + cy * 31);
  const order = (cy: number) => { const ids = [...Array(n).keys()].sort((x, y) => score(y, cy) - score(x, cy)); const r: number[] = []; ids.forEach((id, i) => (r[id] = i)); return r; };
  const prev = order(cyc - 1), cur = order(cyc), gap = h / (n + 1), x0 = w * 0.18, maxW = w * 0.64;
  for (let id = 0; id < n; id++) {
    const r = prev[id] + (cur[id] - prev[id]) * k, y = gap * (r + 1);
    const len = maxW * (score(id, cyc - 1) + (score(id, cyc) - score(id, cyc - 1)) * k);
    const top = cur[id] === 0 && k > 0.5;
    // Rank numbers scale with the row gap, and drop out when rows are too tight to read.
    if (gap >= 9) {
      ctx.globalAlpha = 0.5; ctx.fillStyle = c.muted; ctx.font = `${Math.min(12, Math.round(gap * 0.75))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textBaseline = "middle"; ctx.textAlign = "right"; ctx.fillText(String(Math.round(r) + 1), x0 - 10, y);
    }
    ctx.globalAlpha = top ? 1 : 0.7; ctx.strokeStyle = top ? c.accent : c.ink; ctx.lineWidth = top ? 2 : 1.25;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + len, y); ctx.stroke();
  }
}

// AddressSync: records on the left are checked against the right one by one; a pulse carries
// each across, and a mismatched record (dashed) is corrected (solid) when it arrives.
function sync(ctx: Ctx, w: number, h: number, t: number, c: Colors) {
  const rows = 4, period = 5, ph = (t % period) / period, lx = w * 0.14, rx = w * 0.6, len = w * 0.26, gap = h / (rows + 1);
  ctx.lineWidth = 1;
  for (let r = 0; r < rows; r++) {
    const y = gap * (r + 1), start = 0.08 + r * 0.2, q = smooth(start, start + 0.14, ph), done = ph > start + 0.14;
    const bad = r === 1 || r === 3;
    ctx.globalAlpha = 0.7; ctx.strokeStyle = c.ink; ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx + len * 0.55, y); ctx.stroke();
    ctx.globalAlpha = 0.25; ctx.strokeStyle = c.muted; ctx.setLineDash([2, 4]);
    ctx.beginPath(); ctx.moveTo(lx + len * 0.6, y); ctx.lineTo(rx - 6, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = 0.7; ctx.strokeStyle = c.ink;
    if (bad && !done) ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx + len, y); ctx.stroke(); ctx.setLineDash([]);
    if (q > 0 && q < 1) { ctx.globalAlpha = 1; ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(lx + len * 0.6 + (rx - lx - len * 0.6) * q, y, 2.5, 0, Math.PI * 2); ctx.fill(); }
  }
}

// StyleForecast: the sun's arc across the day; as it sets, rain starts to fall.
function weather(ctx: Ctx, w: number, h: number, t: number, c: Colors) {
  const period = 7, ph = (t % period) / period, cx = w * 0.5, base = h * 0.78, r = Math.min(w * 0.36, h * 0.62);
  ctx.globalAlpha = 0.4; ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.setLineDash([2, 5]);
  ctx.beginPath(); ctx.arc(cx, base, r, Math.PI, 0); ctx.stroke(); ctx.setLineDash([]);
  ctx.globalAlpha = 0.6; ctx.strokeStyle = c.ink; ctx.beginPath(); ctx.moveTo(cx - r * 1.15, base); ctx.lineTo(cx + r * 1.15, base); ctx.stroke();
  const ang = Math.PI + Math.PI * smooth(0, 0.7, ph), sx = cx + r * Math.cos(ang), sy = base + r * Math.sin(ang);
  const up = 1 - smooth(0.62, 0.72, ph) + smooth(0.97, 1, ph);
  ctx.globalAlpha = up; ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill();
  const rain = smooth(0.65, 0.75, ph) * (1 - smooth(0.93, 1, ph));
  ctx.fillStyle = c.ink; ctx.font = `${Math.max(10, Math.round(h / 12))}px ui-monospace, SFMono-Regular, Menlo, monospace`; ctx.textAlign = "center";
  for (let i = 0; i < 14; i++) {
    const x = cx - r + (i / 13) * r * 2, q = frac(t * 0.9 + hash(i));
    ctx.globalAlpha = rain * 0.55 * smooth(0, 0.2, q) * (1 - smooth(0.8, 1, q));
    ctx.fillText(":", x, h * 0.12 + q * (base - h * 0.16));
  }
}

// CloudOps Monitor: a heartbeat of health metrics scrolling past, with events ticking
// underneath; now and then an error event is picked out in the accent colour.
function telemetry(ctx: Ctx, w: number, h: number, t: number, c: Colors) {
  const mid = h * 0.42, ev = h * 0.82, speed = 0.6, px = w / 9;
  const beat = (u: number) => { const f = frac(u), k = Math.floor(u); return (f > 0.42 && f < 0.5 ? -Math.sin((f - 0.42) / 0.08 * Math.PI) * (0.6 + 0.4 * hash(k)) : 0) + (f > 0.5 && f < 0.56 ? Math.sin((f - 0.5) / 0.06 * Math.PI) * 0.25 : 0) + Math.sin(u * 9) * 0.02; };
  ctx.strokeStyle = c.ink; ctx.lineWidth = 1.25; ctx.beginPath();
  for (let x = 0; x <= w; x += 2) { const u = x / px + t * speed, y = mid + beat(u) * h * 0.3; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.globalAlpha = 0.8; ctx.stroke();
  ctx.globalAlpha = 0.4; ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, ev); ctx.lineTo(w, ev); ctx.stroke();
  const tickGap = w / 26, off = (t * speed * px) % tickGap, base = Math.floor((t * speed * px) / tickGap);
  for (let i = 0; i <= 27; i++) {
    const x = i * tickGap - off, id = base + i, err = hash(id * 3) < 0.07, hgt = h * (0.05 + 0.08 * hash(id));
    ctx.globalAlpha = err ? 1 : 0.5; ctx.strokeStyle = err ? c.accent : c.ink;
    ctx.beginPath(); ctx.moveTo(x, ev); ctx.lineTo(x, ev - (err ? h * 0.16 : hgt)); ctx.stroke();
  }
}

// Sleeve: a record slides half out of its sleeve and turns; the grooves catch a highlight
// that stays put while the record spins under it.
function vinyl(ctx: Ctx, w: number, h: number, t: number, c: Colors) {
  const size = Math.min(h * 0.78, w * 0.46), r = size * 0.47, cy = h * 0.5;
  const sx = w * 0.5 - size * 0.78, out = size * (0.5 + 0.08 * Math.sin(t * 0.5)), cx = sx + size * 0.5 + out;
  const a = t * 1.2;
  ctx.lineWidth = 1;
  // Record (drawn first so the sleeve covers its left side).
  ctx.strokeStyle = c.ink; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  for (let i = 1; i <= 5; i++) { ctx.globalAlpha = 0.16 + 0.05 * (i % 2); ctx.beginPath(); ctx.arc(cx, cy, r * (0.42 + i * 0.1), 0, Math.PI * 2); ctx.stroke(); }
  ctx.globalAlpha = 0.5; ctx.strokeStyle = c.muted; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.88, -0.95, -0.55); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.68, 2.2, 2.55); ctx.stroke();
  ctx.lineWidth = 1; ctx.globalAlpha = 1; ctx.strokeStyle = c.accent; ctx.beginPath(); ctx.arc(cx, cy, r * 0.3, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2, 2, 0, Math.PI * 2); ctx.fill();
  // Sleeve: an opaque square in the page colour, outlined, over the record.
  ctx.globalAlpha = 1; ctx.fillStyle = c.paper; ctx.fillRect(sx, cy - size / 2, size, size);
  ctx.globalAlpha = 0.75; ctx.strokeStyle = c.ink; ctx.strokeRect(sx + 0.5, cy - size / 2 + 0.5, size - 1, size - 1);
  ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(sx + size * 0.14, cy + size * 0.32); ctx.lineTo(sx + size * 0.56, cy + size * 0.32); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx + size * 0.14, cy + size * 0.4); ctx.lineTo(sx + size * 0.38, cy + size * 0.4); ctx.stroke();
}

const DRAW: Record<VizKind, (ctx: Ctx, w: number, h: number, t: number, c: Colors) => void> = { graph, film, probe, deploy, tape, cube, rank, sync, weather, telemetry, vinyl };
const STILL = 3.4; // a representative frame for reduced motion

// `panel` is the sliding project panel the drawing drifts against (null outside the rail).
type Item = { kind: VizKind; fig: HTMLElement; canvas: HTMLCanvasElement; ctx: Ctx; panel: HTMLElement | null; w: number; h: number; start: number | null };

/** Mounts a canvas in every `figure[data-viz]` under root. Returns a cleanup. */
export function mountViz(root: HTMLElement): () => void {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let colors: Colors = { ink: "", muted: "", accent: "", paper: "" };
  const readColors = () => {
    const cs = getComputedStyle(document.documentElement), v = (n: string) => cs.getPropertyValue(n).trim();
    colors = { ink: v("--ink"), muted: v("--muted"), accent: v("--accent"), paper: v("--paper") };
  };
  const size = (it: Item) => {
    const r = it.fig.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    it.w = r.width; it.h = r.height;
    it.canvas.width = Math.round(r.width * dpr); it.canvas.height = Math.round(r.height * dpr);
    it.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const render = (it: Item, t: number) => { it.ctx.clearRect(0, 0, it.w, it.h); DRAW[it.kind](it.ctx, it.w, it.h, t, colors); it.ctx.globalAlpha = 1; };
  const onScreen = (it: Item) => {
    const scene = it.fig.closest(".scene");
    if (scene && getComputedStyle(scene).visibility === "hidden") return false;
    const r = it.fig.getBoundingClientRect();
    return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight;
  };
  readColors();
  const items: Item[] = [...root.querySelectorAll<HTMLElement>("figure[data-viz]")].map((fig) => {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    fig.append(canvas);
    const it: Item = { kind: fig.dataset.viz as VizKind, fig, canvas, ctx: canvas.getContext("2d")!, panel: fig.closest<HTMLElement>(".panel"), w: 0, h: 0, start: null };
    size(it); render(it, STILL);
    return it;
  });
  let frame = 0, last = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - last < 1000 / 30) return;
    last = now;
    items.forEach((it) => {
      // The drawing drifts slightly against the panel's slide, then rests.
      // Measured from the panel, not the card, so cards on the right aren't pushed left.
      const left = it.panel ? it.panel.getBoundingClientRect().left : 0;
      it.canvas.style.transform = `translateX(${(-left * 0.08).toFixed(1)}px)`;
      if (reduced.matches) return;
      if (!onScreen(it)) { it.start = null; return; }
      if (it.start === null) it.start = now;
      render(it, (now - it.start) / 1000);
    });
  };
  frame = requestAnimationFrame(tick);
  const redraw = () => items.forEach((it) => render(it, it.start === null || reduced.matches ? STILL : (performance.now() - it.start) / 1000));
  const theme = new MutationObserver(() => { readColors(); redraw(); });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const resize = () => { items.forEach(size); redraw(); };
  addEventListener("resize", resize);
  reduced.addEventListener("change", redraw);
  return () => {
    cancelAnimationFrame(frame);
    theme.disconnect();
    removeEventListener("resize", resize);
    reduced.removeEventListener("change", redraw);
    items.forEach((it) => it.canvas.remove());
  };
}
