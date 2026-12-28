/* Le soleil de Pink Sun, vivant.
   Every line comes from their own logo file (soleil-data.js). At rest it IS the logo.
   Soleil.shape(pose) -> flat shapes, Soleil.paint(ctx, pose, colours) -> draws them. No library, no picture, works from the disk. */
(function (root) {
'use strict';
const D = root.SOLEIL, N = D.n, M = 2 * N, CX = D.c[0], CY = D.c[1], TAU = Math.PI * 2, SLOT = TAU / 10, R0 = D.rad, RT = 750;
const F = a => Float32Array.from(a);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));

/* ---------------------------------------------------------------- crown: ten places, nine rays, the legs stand in the tenth */
const GAP = 6, crown = {};
for (const kind of ['o', 'i']) {
  const T = D.crown[kind].map(s => s.map(F)), V = T.map(s => [s[0][0], s[1][0]]);      // the hollow where each place begins
  crown[kind] = { V, P: T.map((s, k) => { const n = V[(k + 1) % 10], a0 = V[k][1], w = n[1] + (k === 9 ? TAU : 0) - a0, t = new Float32Array(M), h = new Float32Array(M); for (let m = 0; m < M; m++) { t[m] = (s[1][m] - a0) / w; h[m] = s[0][m] - mix(V[k][0], n[0], m / M); } return { t, h }; }) };
}
/* without his legs he gets the tenth ray: the one next to it, in the free place */
const full = {}; for (const kind of ['o', 'i']) { const c = crown[kind], q = c.V.filter((v, k) => k !== GAP && k !== GAP + 1), r = q.reduce((a, v) => a + v[0], 0) / q.length; full[kind] = { V: c.V.map((v, k) => k === GAP || k === GAP + 1 ? [r, v[1]] : v), P: c.P.map((p, k) => k === GAP ? c.P[GAP + 1] : p) }; }
const hollow = (V, k) => { const q = ((k % 10) + 10) % 10; return [V[q][0], V[q][1] + Math.floor(k / 10) * TAU]; };
function rayon(kind, pose, j, b, e, out, n) {
  const { V, P } = (pose.legs ? crown : full)[kind], pos = j + pose.turn, k0 = Math.floor(pos), f = pos - k0, k = ((k0 % 10) + 10) % 10, A = P[k], B = P[(k + 1) % 10], v0 = hollow(V, k0), v1 = hollow(V, k0 + 1), v2 = hollow(V, k0 + 2);
  const g = !pose.legs ? f : k === GAP - 1 ? 1 - Math.pow(1 - f, 2.8) : k === GAP ? Math.pow(f, 1.7) : f;                    // a ray slips away behind the legs, and grows again on the other side
  const s = mix(v0[1], v1[1], f), w = mix(v1[1], v2[1], f) - s, r0 = mix(v0[0], v1[0], f), r1 = mix(v1[0], v2[0], f);
  for (let m = 0; m < M; m++) {
    const h = (A.h[m] + (B.h[m] - A.h[m]) * g) * e, r = r0 + (r1 - r0) * m / M + h; let a = s + w * (A.t[m] + (B.t[m] - A.t[m]) * g);
    if (b) { const q = Math.max(0, h / (RT - R0)); a += b * q * Math.sqrt(q); }
    out[n++] = r * Math.cos(a); out[n++] = r * Math.sin(a);
  }
  return n;
}
/* a ray reaches for a point: its foot and its tip stay those of the logo, only the middle grows, and it grows thin like an arm.
   z = { j: which ray, g: 0 at rest .. 1 there, x, y: where the tip goes (seen from the centre), a: direction of the tip } */
const KA = 26, TMP = new Float32Array(2 * M), AX = new Float32Array(2 * KA + 2), AL = new Float32Array(KA + 1), AW = new Float32Array(KA + 1), KC = 48, CP = new Float32Array(2 * KC + 2), CL = new Float32Array(KC + 1);
function tendre(out, n0, z) {
  let tip = 0, best = -1; for (let m = 0; m < M; m++) { const r = Math.hypot(TMP[2 * m], TMP[2 * m + 1]); if (r > best) { best = r; tip = m; } }
  const cote = (u, o) => { const i = Math.floor(u), f = u - i, a = Math.min(M - 1, i), b = Math.min(M - 1, i + 1); o[0] = mix(TMP[2 * a], TMP[2 * b], f); o[1] = mix(TMP[2 * a + 1], TMP[2 * b + 1], f); return o; }, L = [0, 0], R = [0, 0];
  for (let i = 0; i <= KA; i++) { const f = i / KA; cote(f * tip, L); cote(M - 1 - f * (M - 1 - tip), R); AX[2 * i] = (L[0] + R[0]) / 2; AX[2 * i + 1] = (L[1] + R[1]) / 2; AW[i] = Math.hypot(L[0] - R[0], L[1] - R[1]) / 2; AL[i] = i ? AL[i - 1] + Math.hypot(AX[2 * i] - AX[2 * i - 2], AX[2 * i + 1] - AX[2 * i - 1]) : 0; }
  const T0 = AL[KA], x0 = AX[0], y0 = AX[1]; let ux = AX[6] - x0, uy = AX[7] - y0; const un = Math.hypot(ux, uy); ux /= un; uy /= un; const D = Math.hypot(z.x - x0, z.y - y0), h = D * .40, x1 = x0 + ux * h, y1 = y0 + uy * h, x2 = z.x - Math.cos(z.a) * h, y2 = z.y - Math.sin(z.a) * h;
  for (let i = 0; i <= KC; i++) { const t = i / KC, q = 1 - t, a = q * q * q, b = 3 * q * q * t, c = 3 * q * t * t, d = t * t * t; CP[2 * i] = a * x0 + b * x1 + c * x2 + d * z.x; CP[2 * i + 1] = a * y0 + b * y1 + c * y2 + d * z.y; CL[i] = i ? CL[i - 1] + Math.hypot(CP[2 * i] - CP[2 * i - 2], CP[2 * i + 1] - CP[2 * i - 1]) : 0; }
  const T1 = CL[KC], garde = Math.min(T0 * .46, T1 * .5), w0 = AW[0];
  for (let m = 0; m < M; m++) {
    const px = out[n0 + 2 * m], py = out[n0 + 2 * m + 1]; let bd = 1e18, bi = 0, bt = 0;
    for (let i = 0; i < KA; i++) { const ax = AX[2 * i], ay = AX[2 * i + 1], dx = AX[2 * i + 2] - ax, dy = AX[2 * i + 3] - ay, q = dx * dx + dy * dy || 1, t = clamp(((px - ax) * dx + (py - ay) * dy) / q, i ? 0 : -9, i < KA - 1 ? 1 : 9), ex = px - ax - dx * t, ey = py - ay - dy * t, d = ex * ex + ey * ey; if (d < bd) { bd = d; bi = i; bt = t; } }
    const dx = AX[2 * bi + 2] - AX[2 * bi], dy = AX[2 * bi + 3] - AX[2 * bi + 1], l = Math.hypot(dx, dy) || 1, off = ((py - AX[2 * bi + 1]) * dx - (px - AX[2 * bi]) * dy) / l, s = AL[bi] + bt * l; if (s <= 0) continue;
    const d = T0 - s, d1 = d <= garde ? d : garde + (d - garde) * (T1 - garde) / (T0 - garde), s1 = T1 - d1, w = mix(AW[bi], AW[Math.min(KA, bi + 1)], clamp(bt, 0, 1)), fin = z.w || 58, A = fin + Math.max(0, w0 - fin) * Math.exp(-s1 / 74), red = Math.max(0, w - A), no = off - Math.sign(off) * Math.min(Math.abs(off) * .8, red);
    let i = 0; while (i < KC - 1 && CL[i + 1] < s1) i++; const cx = CP[2 * i], cy = CP[2 * i + 1], ex = CP[2 * i + 2] - cx, ey = CP[2 * i + 3] - cy, el = Math.hypot(ex, ey) || 1, t = (s1 - CL[i]) / el, X = cx + ex * t - ey / el * no, Y = cy + ey * t + ex / el * no;
    out[n0 + 2 * m] = px + (X - px) * z.g; out[n0 + 2 * m + 1] = py + (Y - py) * z.g;
  }
}
function ring(kind, pose, out) {
  const bend = pose.bend, ext = pose.ext, bras = pose.bras; let n = 0;
  for (let j = 0; j < 10; j++) {
    const z = bras && bras.find(q => q.j === j && Math.abs(q.g) > .002), n0 = n; n = rayon(kind, pose, j, bend ? z ? bend[j] * Math.max(0, 1 - z.g) : bend[j] : 0, ext && !z ? 1 + ext[j] : 1, out, n);
    if (z) { rayon('o', pose, j, 0, 1, TMP, 0); tendre(out, n0, z); }
  }
  return out;
}

/* ---------------------------------------------------------------- legs */
const LEG = {}; for (const k of ['front', 'back']) { const l = D.legs[k]; LEG[k] = { H: l.H, A: l.A, L: l.L, phi: l.phi, rest: Math.atan2(l.A[0] - l.H[0], l.A[1] - l.H[1]), o: F(l.o), i: F(l.i) }; }
const LF = LEG.front, LB = LEG.back, NL = LF.o.length / 5;
const TOE = [135, 38], RHO = 50, HEEL = [-37, 88];                       // round of the toe and corner of the heel, seen from the ankle
const rot = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]], less = (a, b) => [a[0] - b[0], a[1] - b[1]];
const TF = plus(LF.A, rot(TOE, LF.phi)), TB = plus(LB.A, rot(TOE, LB.phi));
const STEP = TF[0] + RHO * LB.phi - TB[0];                               // one step, in units of the drawing: the foot on the ground never slides
/* a leg is one soft curve: hip, knee, ankle. For a given bend, how far apart are hip and ankle? */
const KNEE = .5, SOFT = .35, TAB = [];
const bendAt = t => ease((t - KNEE + SOFT) / (2 * SOFT));
for (let i = 0; i <= 60; i++) { const k = i * .045; let x = 0, y = 0; const n = 120; for (let j = 0; j < n; j++) { const a = -k * bendAt((j + .5) / n); x += Math.sin(a) / n; y += Math.cos(a) / n; } TAB.push([k, Math.hypot(x, y), Math.atan2(x, y)]); }
function solve(d) { if (d >= 1) return [0, 0]; let a = 0, b = TAB.length - 1; if (d <= TAB[b][1]) return [TAB[b][0], TAB[b][2]]; while (b - a > 1) { const m = (a + b) >> 1; TAB[m][1] > d ? a = m : b = m; } const t = (TAB[a][1] - d) / (TAB[a][1] - TAB[b][1] || 1); return [mix(TAB[a][0], TAB[b][0], t), mix(TAB[a][2], TAB[b][2], t)]; }
const SP = 72, sx = new Float32Array(SP + 1), sy = new Float32Array(SP + 1), st = new Float32Array(SP + 1);
const CAP = [[-22, -.86], [-60, -.8], [-96, -.55], [-110, 0], [-96, .55], [-60, .8], [-22, .86]];
function leg(hip, ank, phi, q, outO, outI) {
  const L = mix(LB.L, LF.L, q), dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = Math.hypot(dx, dy), al = Math.atan2(dx, dy), sc = Math.max(1, d / L), [k, off] = solve(d / L), th = al - off, ds = L * sc / SP;
  let x = hip[0], y = hip[1]; sx[0] = x; sy[0] = y; st[0] = th;
  for (let j = 1; j <= SP; j++) { const a = th - k * bendAt((j - .5) / SP); x += Math.sin(a) * ds; y += Math.cos(a) * ds; sx[j] = x; sy[j] = y; st[j] = th - k * bendAt(j / SP); }
  const cp = Math.cos(phi), sp = Math.sin(phi), at = (u, v) => {
    const s = u / L * SP; let bx, by, a;
    if (s <= 0) { a = th; bx = hip[0] + Math.sin(a) * u; by = hip[1] + Math.cos(a) * u; }
    else if (s >= SP) { a = st[SP]; const m = u - L; bx = sx[SP] + Math.sin(a) * m; by = sy[SP] + Math.cos(a) * m; }
    else { const i = s | 0, f = s - i; bx = sx[i] + (sx[i + 1] - sx[i]) * f; by = sy[i] + (sy[i + 1] - sy[i]) * f; a = st[i] + (st[i + 1] - st[i]) * f; }
    return [bx + Math.cos(a) * v, by - Math.sin(a) * v];
  };
  for (const [src, out] of [['o', outO], ['i', outI]]) {
    const A = LB[src], B = LF[src]; let n = 0;
    for (let m = 0; m < NL; m++) {
      const z = m * 5, u = mix(A[z], B[z], q), v = mix(A[z + 1], B[z + 1], q), fx = mix(A[z + 2], B[z + 2], q), fy = mix(A[z + 3], B[z + 3], q), w = mix(A[z + 4], B[z + 4], q);
      let px = 0, py = 0;
      if (w < 1) { const p = at(u, v); px = p[0] * (1 - w); py = p[1] * (1 - w); }
      if (w > 0) { px += w * (ank[0] + fx * cp - fy * sp); py += w * (ank[1] + fx * sp + fy * cp); }
      out[n++] = px; out[n++] = py;
    }
    if (src === 'i') { const hw = mix(59.3, 55, q); for (const c of CAP) { const p = at(c[0], c[1] * hw); out[n++] = p[0]; out[n++] = p[1]; } }
  }
  // the ink ends in a point inside the body, as on the drawing; when the leg swings the point runs on to meet the line of the body
  const e = NL * 2, hw = mix(59.3, 55, q), d0 = th - mix(LB.rest, LF.rest, q), bk = at(-clamp(d0 * 95, 0, 40), -hw - 5), fr = at(-clamp(-d0 * 95, 0, 40), hw + 4);
  outO[e] = bk[0]; outO[e + 1] = bk[1]; outO[e + 2] = outI[e - 2]; outO[e + 3] = outI[e - 1]; outO[e + 4] = outI[0]; outO[e + 5] = outI[1]; outO[e + 6] = fr[0]; outO[e + 7] = fr[1];
}

/* ---------------------------------------------------------------- the walk: a whole number of steps = the logo */
function keys(K) {                                                       // smooth curve through a few key poses (monotone, never overshoots)
  const n = K.length, m = new Array(n).fill(0), h = [], s = []; for (let i = 0; i < n - 1; i++) { h[i] = K[i + 1][0] - K[i][0]; s[i] = (K[i + 1][1] - K[i][1]) / h[i]; }
  for (let i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / s[i - 1] + (h[i] + 2 * h[i - 1]) / s[i]);
  m[0] = K[0][2] !== undefined ? K[0][2] : s[0]; m[n - 1] = K[n - 1][2] !== undefined ? K[n - 1][2] : s[n - 2];
  return x => { if (x <= K[0][0]) return K[0][1]; if (x >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (x > K[i + 1][0]) i++; const t = (x - K[i][0]) / h[i], a = t * t * (3 - 2 * t); return K[i][1] * (1 - a) + K[i + 1][1] * a + h[i] * t * (1 - t) * (m[i] * (1 - t) - m[i + 1] * t); };
}
const P1 = .12, P2 = .85, P3 = .965;
const heelUp = keys([[0, 0], [.5, 0, 0], [.72, .10], [1, LB.phi, 1.7]]), pushOff = keys([[0, LB.phi, 1.7], [P1, .80, 5]]);
const swingTilt = keys([[0, .80, 1.8], [.20, 1.12, 0], [.36, .96], [.56, .42], [.80, -.20], [1, -.30, 0]]), slap = keys([[P2, -.30, 0], [P3, 0, 1.5], [1, 0, 0]]);
const lift = keys([[0, 0, 440], [.32, 130, 0], [.60, 104], [.82, 52], [1, 0, -210]]), bob = keys([[0, 0, 190], [.10, 15, 0], [.30, -8], [.56, -30, 0], [.80, -17], [1, 0, 190]]);
const toHip = q => [mix(LB.H[0], LF.H[0], q), mix(LB.H[1], LF.H[1], q)];
function stance(p) { const phi = heelUp(p), t = [TF[0] - STEP * p + RHO * phi, mix(TF[1], TB[1], phi / LB.phi)]; return { ank: less(t, rot(TOE, phi)), phi, q: 1 - ease(p) }; }
function push(p) { const phi = pushOff(p); return less([TB[0] - STEP * p + RHO * (phi - LB.phi), TB[1]], rot(TOE, phi)); }
function land(p) { const phi = slap(p), h = [LF.A[0] + STEP * (1 - p) + HEEL[0], LF.A[1] + HEEL[1]]; return less(h, rot(HEEL, phi)); }
const S1 = push(P1), S2 = land(P2);
function swing(p) {
  const q = ease(p); if (p <= P1) return { ank: push(p), phi: pushOff(p), q }; if (p >= P2) return { ank: land(p), phi: slap(p), q };
  const w = P2 - P1, u = (p - P1) / w, a = u * u * (3 - 2 * u), m = -STEP * w * .8, x = S1[0] * (1 - a) + S2[0] * a + u * (1 - u) * (m * (1 - u) - m * u);
  return { ank: [x, mix(S1[1], S2[1], ease(u)) - lift(u)], phi: swingTilt(u), q };
}
function gait(phase) {
  const n = Math.floor(phase), p = phase - n, a = stance(p), b = swing(p), odd = ((n % 2) + 2) % 2;
  a.hip = toHip(a.q); b.hip = toHip(b.q); return { near: odd ? a : b, far: odd ? b : a, bob: bob(p), p };
}

/* ---------------------------------------------------------------- face, on a ball that can turn */
const RF = 560, tri = a => { const n = a.length / 3, o = { n, lon: new Float32Array(n), lat: new Float32Array(n), k: new Float32Array(n), x: new Float32Array(n), y: new Float32Array(n) }; for (let i = 0; i < n; i++) { o.x[i] = a[i * 3]; o.y[i] = a[i * 3 + 1]; o.k[i] = a[i * 3 + 2]; } return o; };
const duo = a => { const b = []; for (let i = 0; i < a.length; i += 2) b.push(a[i], a[i + 1], 0); return tri(b); };
const EYE = D.eyes.map(e => ({ top: tri(e.top), bot: tri(e.bot), wt: tri(e.wt), wb: tri(e.wb), pupil: duo(e.pupil), c: e.c, mid: e.mid })), NOSE = duo(D.nose), BROW = D.brows.map(duo), MOUTH = tri(D.mouth), TEETH = D.teeth.map(tri);
const REST = { gx: .52, gy: -.46 };                                      // where the logo looks: up and to the right
function face(pose, B) {
  const cy = Math.cos(B.tilt), sy = Math.sin(B.tilt), yaw = pose.yaw, pit = pose.pitch, flat = !yaw && !pit;
  const put = (x, y, out, i) => {
    let a = x - CX, b = y - CY; if (!flat) { a = RF * Math.sin(Math.asin(clamp(a / RF, -1, 1)) + yaw); b = RF * Math.sin(Math.asin(clamp(b / RF, -1, 1)) + pit); }
    a += B.fx; b += B.fy; const X = a * cy - b * sy, Y = a * sy + b * cy; out[i] = CX + B.x + X * B.sx; out[i + 1] = CY + B.y + Y * B.sy;
  };
  const run = (P, fn) => { const o = new Float32Array(P.reduce((s, p) => s + p.n, 0) * 2); let n = 0; P.forEach((p, g) => { for (let i = 0; i < p.n; i++) { const r = fn(p.x[i], p.y[i], p.k[i], g); put(r[0], r[1], o, n); n += 2; } }); return o; };
  const L = [];
  EYE.forEach((e, s) => {
    const b = clamp(pose.blink[s], 0, 1), q = clamp(pose.squint, 0, .8), up = (x, y, k) => [x, y + k * b], dn = (x, y, k) => [x, y - k * q * (1 - b) * .55];
    L.push({ c: 'ink', p: [run([e.top, e.bot], (x, y, k, g) => g ? dn(x, y, k) : up(x, y, k))] });
    if (b < .985) {
      const w = run([e.wt, e.wb], (x, y, k, g) => g ? dn(x, y, k) : up(x, y, k)), gx = pose.gx, gy = pose.gy, ox = (gx - REST.gx) * 52, oy = (gy - REST.gy) * 27, g = pose.pupil;
      L.push({ c: 'white', p: [w] }, { c: 'ink', clip: w, p: [run([e.pupil], (x, y) => [e.c[0] + x * g + ox, e.c[1] + y * g + oy])] });
    }
  });
  L.push({ c: 'ink', p: [run([NOSE], (x, y) => [x, y])] });
  BROW.forEach((b, s) => { const u = pose.brow[s], t = pose.browTilt * (s ? 1 : -1), mx = s ? 890 : 612; L.push({ c: 'ink', p: [run([b], (x, y) => [x, y - u * 34 + (x - mx) * t])] }); });
  const o = pose.mouth - 1, sm = pose.smile, mo = (x, y, k) => { const t = (x - 747) / 230; return [x + (x - 747) * sm * .07, y + k * o - sm * 16 * (t * t - .35) + Math.max(0, o) * 12]; };
  L.push({ c: 'ink', p: [run([MOUTH], mo)] }, { c: 'white', p: TEETH.map(t => run([t], mo)) });
  return L;
}

/* ---------------------------------------------------------------- one drawing */
const REST_POSE = { x: 0, bx: 0, y: 0, turn: 0, phase: 0, bob: 1, tilt: 0, sq: 0, yaw: 0, pitch: 0, fx: 0, fy: 0, gx: REST.gx, gy: REST.gy, pupil: 1, blink: [0, 0], squint: 0, brow: [0, 0], browTilt: 0, mouth: 1, smile: 0, bend: null, ext: null, bras: null, legs: true, face: true, lift: 0 };
function shape(p) {
  const s = Object.assign({}, REST_POSE, p), g = gait(s.phase), up = g.bob * s.bob + s.y, B = { x: s.x + s.bx, y: up, sx: 1 + s.sq, sy: 1 - s.sq, tilt: s.tilt, fx: s.fx, fy: s.fy }, L = [];
  const co = Math.cos(s.tilt), si = Math.sin(s.tilt), turnTo = a => { for (let i = 0; i < a.length; i += 2) { const x = a[i] * co - a[i + 1] * si, y = a[i] * si + a[i + 1] * co; a[i] = CX + B.x + x * B.sx; a[i + 1] = CY + B.y + y * B.sy; } return a; };
  L.push({ c: 'ink', p: [turnTo(ring('o', s, new Float32Array(20 * M)))] }, { c: 'skin', p: [turnTo(ring('i', s, new Float32Array(20 * M)))] });
  if (s.legs) for (const k of ['far', 'near']) {
    const l = s.pose && s.pose[k] || g[k]; let hx = l.hip[0] - CX, hy = l.hip[1] - CY; const X = hx * co - hy * si, Y = hx * si + hy * co, hip = [CX + B.x + X * B.sx, CY + B.y + Y * B.sy];
    const o = new Float32Array(NL * 2 + 8), i = new Float32Array(NL * 2 + CAP.length * 2); leg(hip, [l.ank[0] + s.x, l.ank[1] - s.lift], l.phi, l.q, o, i); L.push({ c: 'ink', p: [o] }, { c: 'skin', p: [i] });
  }
  return s.face ? L.concat(face(s, B)) : L;
}
const INK = { ink: '#2B2B2A', skin: '#F981CB', white: '#FEF2FA' };
function trace(ctx, a) { ctx.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) ctx.lineTo(a[i], a[i + 1]); ctx.closePath(); }
function paint(ctx, pose, col) {
  col = col ? Object.assign({}, INK, col) : INK;
  for (const l of shape(pose)) {
    if (!col[l.c]) continue; if (l.clip) { ctx.save(); ctx.beginPath(); trace(ctx, l.clip); ctx.clip(); }
    ctx.fillStyle = col[l.c]; ctx.beginPath(); for (const p of l.p) trace(ctx, p); ctx.fill(); if (l.clip) ctx.restore();
  }
}

/* the contour of the labels: the outside of the crown and of the legs, as one line; the colour and the width are those of the pen */
function contour(ctx, pose) { for (const l of shape(Object.assign({}, pose, { face: false }))) if (l.c === 'ink') { ctx.beginPath(); for (const p of l.p) trace(ctx, p); ctx.stroke(); ctx.fill(); } }

/* ---------------------------------------------------------------- letters of the logo */
const LET = {}; for (const k in D.letters) LET[k] = D.letters[k].map(F); const BREW = D.brewing.map(F);
function glyph(ctx, polys, dx, dy, sx, sy, ox, oy, sk, trait) {
  ctx.beginPath(); for (const a of polys) { for (let i = 0; i < a.length; i += 2) { const X = a[i] - ox, Y = a[i + 1] - oy, x = ox + dx + X * sx - Y * (sk || 0), y = oy + dy + Y * sy; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); } trait ? ctx.stroke() : ctx.fill('evenodd');
}
root.Soleil = { shape, paint, contour, gait, trace, glyph, letters: LET, brewing: BREW, STEP, SLOT, REST: REST_POSE, INK, size: D.size, x0: D.x0, c: [CX, CY], R0, RT, keys, ease, mix, clamp };
if (typeof module !== 'undefined') module.exports = root.Soleil;
})(typeof window !== 'undefined' ? window : globalThis);
