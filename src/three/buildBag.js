// Arma la cartera 3D a partir del catálogo (src/data/products.js).
// Todo en centímetros reales. Un solo generador sirve para todos los cuerpos:
// la silueta sale de `forma` (ancho/alto/fuelle por talle, curvas de boca y base, solapa, blandura).
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { CORREAS } from '../data/products'
import { fabricMaterial, isLeather, liningTexture, jacquardTexture, genFinish, GOLD, GOLD_POL, TAPE, sstep, lerp, noise3 } from './fabrics'

const V3 = THREE.Vector3, D2R = Math.PI / 180, YAX = new V3(0, 1, 0)
const NF = 40, NS = 14, NC = 8
const cornerStarts = () => [NF, NF + NC + NS, 2 * NF + 2 * NC + NS, 2 * NF + 3 * NC + 2 * NS]

/* ================= silueta ================= */
const RIGIDEZ = { pu: 0.7, napa: 1, gamuza: 1, croco: 0.45, lona: 1.2, jean: 1.3, rafia: 0.35 }
function makeShape(cuerpo, talle, acabado, cierre) {
  const s = cuerpo.talles[talle], f = cuerpo.forma
  const interior = cierre === 'interior' || cierre === 'cierre_interior', tapa = cierre === 'tapa' || cierre === 'cierre_tapa'
  let seed = 0; for (const c of cuerpo.id) seed += c.charCodeAt(0)
  return {
    wb: s.ancho, h: s.alto, db: s.fuelle, wt: s.ancho * (f.anchoTop ?? 0.84), dt: s.fuelle * (f.fuelleTop ?? 0.78),
    rc: f.rc ?? 0.2, rb: Math.min(1.6, s.fuelle * 0.17), bombeo: f.bombeo ?? 0.5, blando: f.blando ?? 0,
    boca: f.bocaCurva ?? 0, base: f.baseCurva ?? 0, panza: f.panza ?? 0,
    pies: !!f.pies && talle !== 'S' && !f.baseCurva, pasadores: !!f.pasadores, seed: seed * 0.37,
    solapa: f.solapa || (tapa ? f.tapa || { tipo: 'recta', largo: 0.45 } : null),
    arr: (f.arrugas ?? 0.5) * (RIGIDEZ[acabado] ?? 1),
    interior, pinch: f.solapa ? 0 : interior ? (f.pinch ?? 1) : tapa ? 0.25 : cierre === 'cierre' ? 0.12 : 0,
    chico: s.alto < 17,
  }
}
const dimAt = (B, t) => { const p = Math.sin(Math.PI * t) * B.panza; return [lerp(B.wb, B.wt, t) * (1 + p), lerp(B.db, B.dt, t) * (1 + p * 0.5)] }
const ybAt = (B, x, w) => { const xn = Math.min(1, Math.abs(2 * x / w)); return B.base * xn * xn }
const ytAt = (B, x, w) => { const xn = Math.min(1, Math.abs(2 * x / w)); return B.h - B.boca * (1 - xn * xn) }

function ringAt(B, t, inset = 0, an = null) {
  const [w, d] = dimAt(B, t), r = Math.min(Math.max(0.3, B.rc * d / 2), d / 2 * 0.98, w / 2 * 0.98), a = w / 2 - r, b = d / 2 - r, P = []
  const push = (x, z, nx, nz, panel, s) => P.push({ x, z, nx, nz, panel, s })
  const corner = (cx, cz, a0) => { for (let i = 0; i < NC; i++) { const q = (a0 - 90 * i / NC) * D2R; push(cx + r * Math.cos(q), cz + r * Math.sin(q), Math.cos(q), Math.sin(q), 'c', i / NC) } }
  for (let i = 0; i < NF; i++) { const s = i / NF; push(-a + 2 * a * s, d / 2, 0, 1, 'f', s) } corner(a, b, 90)
  for (let i = 0; i < NS; i++) { const s = i / NS; push(w / 2, b - 2 * b * s, 1, 0, 'r', s) } corner(a, -b, 0)
  for (let i = 0; i < NF; i++) { const s = i / NF; push(a - 2 * a * s, -d / 2, 0, -1, 'b', s) } corner(-a, -b, -90)
  for (let i = 0; i < NS; i++) { const s = i / NS; push(-w / 2, -b + 2 * b * s, -1, 0, 'l', s) } corner(-a, b, -180)
  const amp = B.wb / 32, vy = Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(Math.max(t, 0), 0.85))), 0.75)
  const ins = inset + (an != null ? B.rb * (1 - Math.sin(an)) : 0), na = 0.09 + B.blando * 0.45
  const tiltFB = (B.db - B.dt) / (2 * B.h), tiltS = (B.wb - B.wt) / (2 * B.h)
  for (const p of P) {
    let y = an != null ? ybAt(B, p.x, w) + B.rb * (1 - Math.cos(an)) : lerp(ybAt(B, p.x, w) + B.rb, ytAt(B, p.x, w), t)
    let off = -ins
    const ps = p.panel === 'c' ? 0 : Math.pow(Math.sin(Math.PI * p.s), 0.8)
    if (p.panel === 'f' || p.panel === 'b') off += 1.3 * B.bombeo * amp * ps * vy - 0.32 * ps * sstep(0.8, 1, t) * (1 - B.blando * 0.5)
    else if (p.panel !== 'c') off += 0.38 * ps * vy
    const msk = p.panel === 'c' ? 0.6 * B.blando : Math.pow(ps, 0.5)
    off += (noise3(p.x * 0.18 + B.seed, y * 0.18, p.z * 0.18) * na + noise3(p.x * 0.6, y * 0.6, p.z * 0.6) * 0.025) * msk * sstep(0, 0.15, t)
    // arrugas: pliegues finos casi horizontales y algunos en diagonal (más en telas blandas)
    if (B.arr) {
      const r1 = Math.pow(1 - Math.abs(noise3(p.x * 0.1 + B.seed, y * 0.32, p.z * 0.1)), 4), r2 = Math.pow(1 - Math.abs(noise3((p.x + y) * 0.12 + 7, (y - p.x) * 0.05, p.z * 0.15 + B.seed)), 4)
      const pk0 = B.pinch * sstep(0.4, 1, t)
      off -= B.arr * (0.1 * r1 + 0.07 * r2) * (p.panel === 'c' ? 0.5 : Math.sqrt(ps)) * sstep(0, 0.1, t) * (1 + 1.5 * pk0)
    }
    if (B.blando) { off -= B.blando * 0.6 * sstep(0.7, 1, t) * (p.panel === 'c' ? 0.3 : 1); y -= B.blando * 0.9 * sstep(0.75, 1, t) * (0.5 + 0.5 * noise3(p.x * 0.25 + B.seed, 3.1, p.z * 0.25)) }
    p.x += p.nx * off; p.z += p.nz * off
    // cierre de la boca (broche interior): delantera y trasera se juntan y los laterales se pliegan hacia adentro
    if (B.pinch) {
      const pk = B.pinch * Math.pow(sstep(0.3, 1, t), 1.2), hd = d / 2, xn = Math.min(1, Math.abs(p.x) / (w / 2)), zr = Math.max(-1, Math.min(1, p.z / hd))
      p.z *= 1 - pk * 0.97 * (1 - Math.pow(xn, 6))
      p.x -= Math.sign(p.x) * pk * hd * 0.9 * (1 - zr * zr) * sstep(0.45, 1, xn)
      y += pk * 0.5 * (1 - xn * xn)
    }
    const tilt = p.panel === 'f' || p.panel === 'b' ? tiltFB : p.panel === 'c' ? (tiltFB + tiltS) / 2 : tiltS
    p.n = new V3(p.nx, tilt, p.nz).normalize(); p.p = new V3(p.x, y, p.z)
  }
  let acc = 0; P[0].arc = 0; for (let i = 1; i < P.length; i++) { acc += P[i].p.distanceTo(P[i - 1].p); P[i].arc = acc }
  P.total = acc + P[0].p.distanceTo(P.at(-1).p); P.w = w; P.d = d
  return P
}
function atArc(P, s) {
  s = (s % P.total + P.total) % P.total; let i = 0; while (i < P.length - 1 && P[i + 1].arc <= s) i++
  const a = P[i], b = P[(i + 1) % P.length], end = i === P.length - 1 ? P.total : b.arc, f = (s - a.arc) / ((end - a.arc) || 1)
  return { p: a.p.clone().lerp(b.p, f), n: a.n.clone().lerp(b.n, f).normalize() }
}
// punto de la cara delantera (side=1) o trasera (-1) de un aro, en la x pedida
function faceOfRing(P, x, side = 1) {
  const pts = P.filter((p) => p.p.z * side > 0).sort((a, b) => a.p.x - b.p.x)
  if (x <= pts[0].p.x) return { p: pts[0].p.clone(), n: pts[0].n.clone() }
  for (let i = 0; i < pts.length - 1; i++) if (x <= pts[i + 1].p.x) { const f = (x - pts[i].p.x) / ((pts[i + 1].p.x - pts[i].p.x) || 1); return { p: pts[i].p.clone().lerp(pts[i + 1].p, f), n: pts[i].n.clone().lerp(pts[i + 1].n, f).normalize() } }
  return { p: pts.at(-1).p.clone(), n: pts.at(-1).n.clone() }
}
const tAtY = (B, x, y) => { const w = dimAt(B, 0.8)[0], lo = ybAt(B, x, w) + B.rb, hi = ytAt(B, x, w); return Math.min(1, Math.max(0, (y - lo) / ((hi - lo) || 1))) }
const surfAt = (B, x, y, side = 1) => faceOfRing(ringAt(B, tAtY(B, x, y)), x, side)

/* ================= costuras ================= */
class Stitches {
  constructor() { this.m = [] }
  line(pts, nrm, pitch = 0.36) {
    if (pts.length < 2) return
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1])); const L = cum.at(-1); let j = 0
    for (let s = pitch / 2; s < L; s += pitch) {
      while (j < pts.length - 2 && cum[j + 1] < s) j++
      const f = (s - cum[j]) / ((cum[j + 1] - cum[j]) || 1), p = pts[j].clone().lerp(pts[j + 1], f), n = nrm[j].clone().lerp(nrm[j + 1], f).normalize(), T = pts[j + 1].clone().sub(pts[j]).normalize()
      p.addScaledVector(n, 0.018); this.m.push(new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(YAX, T), new V3(1, pitch * 0.62 / 0.276, 1)))
    }
  }
  mesh(mat) { const im = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.038, 0.2, 2, 6), mat, Math.max(1, this.m.length)); this.m.forEach((m, i) => im.setMatrixAt(i, m)); im.count = this.m.length; return im }
}

/* ================= barrido de correas ================= */
function sweep(curve, { seg = 160, ring = 16, prof, frame, u0 = 0, u1 = 1, mat, wob = 0 }) {
  const L = curve.getLength(), pos = [], uv = [], idx = [], R1 = ring + 1, sec = []
  const fr = (u) => {
    const p = curve.getPointAt(u), T = curve.getTangentAt(u), N0 = frame(p, T, u), N = N0.clone().addScaledVector(T, -N0.dot(T)).normalize(), W = new V3().crossVectors(N, T).normalize()
    if (wob) { // torsión leve y ondas, como una correa real que no está perfecta
      const s = u * L, a = wob * (0.22 * noise3(s * 0.07, 3.3, 7) + 0.08 * noise3(s * 0.35, 1.1, 2)), c = Math.cos(a), sn = Math.sin(a)
      const N2 = N.clone().multiplyScalar(c).addScaledVector(W, sn), W2 = W.clone().multiplyScalar(c).addScaledVector(N, -sn)
      p.addScaledVector(N2, wob * 0.07 * noise3(s * 0.25, 5.5, 1)); return { p, T, N: N2, W: W2 }
    }
    return { p, T, N, W }
  }
  for (let i = 0; i <= seg; i++) {
    const u = lerp(u0, u1, i / seg), { p, T, N, W } = fr(u), { w, t, e } = prof(u * L, L), ex = 2 / e, row = []
    for (let k = 0; k <= ring; k++) {
      const a = k / ring * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), px = w / 2 * Math.sign(c) * Math.pow(Math.abs(c), ex), py = t / 2 * Math.sign(s) * Math.pow(Math.abs(s), ex)
      const q = p.clone().addScaledVector(W, px).addScaledVector(N, py); pos.push(q.x, q.y, q.z); uv.push(u * L, px + w / 2); row.push(q)
    }
    sec.push({ row, p, T })
  }
  for (let i = 0; i < seg; i++) for (let k = 0; k < ring; k++) { const a = i * R1 + k, b = a + 1, c = a + R1, d = c + 1; idx.push(a, b, c, b, d, c) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals()
  const nr = g.attributes.normal; for (let i = 0; i <= seg; i++) { const a = i * R1, b = a + ring, v = new V3().fromBufferAttribute(nr, a).add(new V3().fromBufferAttribute(nr, b)).normalize(); nr.setXYZ(a, v.x, v.y, v.z); nr.setXYZ(b, v.x, v.y, v.z) }
  const grp = new THREE.Group(), m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; grp.add(m)
  ;[[0, -1], [seg, 1]].forEach(([i, sg]) => {
    const { row, p } = sec[i], cp = [p.x, p.y, p.z], ci = []; row.forEach((q) => cp.push(q.x, q.y, q.z))
    for (let k = 1; k <= ring; k++) sg > 0 ? ci.push(0, k, k + 1) : ci.push(0, k + 1, k)
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(cp.length / 3 * 2).fill(0), 2)); cg.setIndex(ci); cg.computeVertexNormals()
    const cm = new THREE.Mesh(cg, mat); cm.castShadow = true; grp.add(cm)
  })
  grp.userData.fr = fr; grp.userData.L = L; return grp
}
function edgeStitches(st, fr, prof, { from, to, inset = 0.28, side = 1, step = 0.15, L }) {
  const pts = [], nrm = []
  for (let s = from; s <= to; s += step) { const { p, N, W } = fr(s / L), { w, t } = prof(s, L), off = w / 2 - inset; if (off <= 0) continue; pts.push(p.clone().addScaledVector(W, side * off).addScaledVector(N, t / 2)); nrm.push(N.clone()) }
  st.line(pts, nrm)
}

/* ================= caída de correas (soga simulada con gravedad) ================= */
// a, b: extremos fijos (mosquetones); L: largo; caja: volumen de la cartera; piso: y del piso; rigidez 0..1
function drape(a, b, L, { caja, piso, rigidez = 0.1, lado = new V3(-0.9, 0, -0.55), peg = null }) {
  const N = peg ? 150 : 90, seg = L / (N - 1), P = [], Q = [], dir = lado.clone().normalize(), fijo = new Uint8Array(N)
  fijo[0] = fijo[N - 1] = 1
  const ea = a.distanceTo(b) / 2, mid = a.clone().add(b).multiplyScalar(0.5), ex = b.clone().sub(a).normalize()
  const eb = Math.max(4, Math.sqrt(Math.max(0, 2 * Math.pow(L / Math.PI, 2) - ea * ea)))
  if (peg) { // arranca pasando por arriba del perchero: argolla → perchero → argolla
    const { c, re } = peg, path = [a]
    for (let k = 0; k <= 16; k++) { const th = Math.PI * k / 16; path.push(new V3(c.x + re * Math.cos(th), c.y + re * Math.sin(th), c.z)) }
    path.push(b); const pc = new THREE.CatmullRomCurve3(path, false, 'chordal')
    pc.getSpacedPoints(N - 1).forEach((v) => { P.push(v); Q.push(v.clone()) })
    // los puntos apoyados sobre el perchero quedan fijos: cada tramo cuelga entre la argolla y el perchero
    P.forEach((v, i) => { if (v.y >= c.y - 0.05 && Math.abs(v.x - c.x) <= re + 0.05) fijo[i] = 1 })
  } else for (let i = 0; i < N; i++) {
    const th = Math.PI * i / (N - 1), v = mid.clone().addScaledVector(ex, -ea * Math.cos(th)).add(new V3(0, eb * Math.sin(th) * 0.5, 0)).addScaledVector(dir, eb * Math.sin(th) * 0.85)
    P.push(v); Q.push(v.clone())
  }
  const g = new V3(0, peg ? -0.04 : -0.25, 0), tmp = new V3()
  const colision = (p, q) => {
    if (peg) { const dx = p.x - peg.c.x, dy = p.y - peg.c.y, d = Math.hypot(dx, dy); if (d < peg.re) { p.x = peg.c.x + dx / (d || 1) * peg.re; p.y = peg.c.y + dy / (d || 1) * peg.re } return }
    if (p.y < piso) { p.y = piso; q.x = lerp(q.x, p.x, 0.85); q.z = lerp(q.z, p.z, 0.85) }
    const dx = caja.x - Math.abs(p.x), dz = caja.z - Math.abs(p.z), dy = caja.y - p.y
    if (dx > 0 && dz > 0 && dy > 0) { if (dy < dx && dy < dz) p.y = caja.y; else if (dx < dz) p.x = Math.sign(p.x) * caja.x; else p.z = Math.sign(p.z || -1) * caja.z }
  }
  for (let step = 0; step < 260; step++) {
    for (let i = 1; i < N - 1; i++) { if (fijo[i]) continue; const p = P[i]; tmp.copy(p).sub(Q[i]).multiplyScalar(0.98); Q[i].copy(p); p.add(tmp).add(g) }
    for (let it = 0; it < (peg ? 50 : 18); it++) {
      for (let i = 0; i < N - 1; i++) {
        const fa = fijo[i], fb = fijo[i + 1]; if (fa && fb) continue
        const p = P[i], q = P[i + 1], d = q.clone().sub(p), l = d.length() || 1e-6, k = (l - seg) / l
        if (fa) q.addScaledVector(d, -k); else if (fb) p.addScaledVector(d, k); else { p.addScaledVector(d, k * 0.5); q.addScaledVector(d, -k * 0.5) }
      }
      for (let i = 1; i < N - 1; i++) { if (fijo[i]) continue; const m = P[i - 1].clone().add(P[i + 1]).multiplyScalar(0.5); P[i].lerp(m, rigidez * 0.5); colision(P[i], Q[i]) }
    }
  }
  return new THREE.CatmullRomCurve3(P, false, 'centripetal')
}
// marco de la correa: ancho siempre horizontal (así apoya plana en la mesa y cuelga derecha)
function strapFrame(curve) {
  const K = 200, Ws = []; let prev = new V3(0, 0, 1)
  for (let i = 0; i <= K; i++) {
    const T = curve.getTangentAt(i / K); let W = new V3().crossVectors(new V3(0, 1, 0), T)
    if (W.lengthSq() < 1e-4) W = prev.clone(); W.normalize(); if (W.dot(prev) < 0) W.negate(); prev = W; Ws.push(W)
  }
  return (p, T, u) => { const f = Math.min(K, Math.max(0, (u ?? 0) * K)), i = Math.floor(f), W = Ws[i].clone().lerp(Ws[Math.min(K, i + 1)], f - i).normalize(); return new V3().crossVectors(T, W) }
}

/* ================= herrajes ================= */
function rbox(w, h, d, seg, r) { const g = new RoundedBoxGeometry(w, h, d, seg, r), u = g.attributes.uv, k = Math.max(w, h, d); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k, u.getY(i) * k); return g }
const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m }
function dRing(wid = 2, hgt = 1.6, tube = 0.13, mat = GOLD) {
  const r = wid / 2, st = hgt - r, path = []
  for (let i = 0; i <= 10; i++) path.push(new V3(-r + wid * i / 10, 0, 0))
  for (let i = 1; i <= 6; i++) path.push(new V3(r, st * i / 6, 0))
  for (let i = 1; i < 24; i++) { const a = Math.PI * i / 24; path.push(new V3(r * Math.cos(a), st + r * Math.sin(a), 0)) }
  for (let i = 0; i < 6; i++) path.push(new V3(-r, st * (1 - i / 6), 0))
  return sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path, true, 'centripetal'), 96, tube, 10, true), mat))
}
function lobster(len) {
  const g = new THREE.Group(), k = len / 3.4
  const prof = [[0, 0.55], [0.18, 0.6], [0.42, 0.85], [0.5, 1.4], [0.46, 2.0], [0.3, 2.5], [0.2, 2.75], [0, 2.85]].map(([r, y]) => new THREE.Vector2(r * k, y * k))
  const body = sh(new THREE.Mesh(new THREE.LatheGeometry(prof, 24), GOLD_POL)); body.scale.z = 0.55; g.add(body)
  const hook = sh(new THREE.Mesh(new THREE.TorusGeometry(0.36 * k, 0.11 * k, 8, 20), GOLD)); hook.position.y = 0.42 * k; hook.rotation.y = Math.PI / 2; g.add(hook)
  const sw = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.16 * k, 0.16 * k, 0.35 * k, 12), GOLD)); sw.position.y = 3.0 * k; g.add(sw)
  const eye = sh(new THREE.Mesh(new THREE.TorusGeometry(0.32 * k, 0.09 * k, 8, 20), GOLD)); eye.position.y = 3.45 * k; g.add(eye)
  g.userData.top = 3.45 * k; return g
}
function turnLock(k = 1) {
  const g = new THREE.Group()
  g.add(sh(new THREE.Mesh(new RoundedBoxGeometry(2.6 * k, 1.8 * k, 0.22 * k, 3, 0.08 * k), GOLD)))
  const fr = sh(new THREE.Mesh(new RoundedBoxGeometry(1.9 * k, 1.15 * k, 0.12 * k, 2, 0.05 * k), GOLD_POL)); fr.position.z = 0.15 * k; g.add(fr)
  const knob = sh(new THREE.Mesh(new RoundedBoxGeometry(0.55 * k, 1.5 * k, 0.36 * k, 2, 0.14 * k), GOLD_POL)); knob.position.z = 0.32 * k; g.add(knob)
  const px = new THREE.BoxGeometry(0.16 * k, 0.16 * k, 0.06 * k); [[-0.09, 0.5], [0.09, 0.5], [0, 0.34], [-0.09, -0.5], [0.09, -0.5], [0, -0.34]].forEach(([x, y]) => { const m = new THREE.Mesh(px, GOLD); m.position.set(x * k, y * k, 0.52 * k); g.add(m) })
  const sc = new THREE.CylinderGeometry(0.1 * k, 0.1 * k, 0.06 * k, 10); sc.rotateX(Math.PI / 2); [[-1.05, 0.65], [1.05, 0.65], [-1.05, -0.65], [1.05, -0.65]].forEach(([x, y]) => { const m = new THREE.Mesh(sc, GOLD_POL); m.position.set(x * k, y * k, 0.13 * k); g.add(m) })
  return g
}
function pixelPlate(size, thick) {
  const g = new THREE.Group(); g.add(sh(new THREE.Mesh(new RoundedBoxGeometry(size, size, thick, 3, thick * 0.35), GOLD)))
  const heart = ['01010', '11111', '11111', '01110', '00100'], c = size * 0.15, geo = new THREE.BoxGeometry(c * 0.86, c * 0.86, thick * 0.3)
  heart.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') { const m = new THREE.Mesh(geo, GOLD_POL); m.position.set((i - 2) * c, (2 - j) * c, thick / 2 + thick * 0.1); g.add(m) } }))
  return g
}
const tubeAlong = (pts, closed, rad, mat) => {
  const cv = new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), L = cv.getLength(), tg = new THREE.TubeGeometry(cv, Math.max(40, pts.length * 2), rad, 10, closed)
  const u = tg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * L, u.getY(i) * 2 * Math.PI * rad); return sh(new THREE.Mesh(tg, mat))
}

/* ================= armado ================= */
export function buildBag({ cuerpo, talle, acabado, color, cierre, correa, correa2 }, onTex) {
  const B = makeShape(cuerpo, talle, acabado, cierre)
  const g = new THREE.Group(), st = new Stitches(), lift = B.pies ? 0.45 : 0
  const fm = fabricMaterial(acabado, color, onTex), col = fm.color.clone()
  const bodyM = fm.clone(); bodyM.vertexColors = true
  const trimM = fm.clone(); if (acabado === 'jean') trimM.color.setScalar(1.12); else trimM.color.multiplyScalar(0.88)
  const edgeM = isLeather(acabado) ? new THREE.MeshPhysicalMaterial({ color: col.clone().multiplyScalar(0.55), roughness: 0.32, clearcoat: 0.5 }) : trimM
  const hsl = {}; col.getHSL(hsl)
  const threadM = new THREE.MeshStandardMaterial({ roughness: 0.75, color: acabado === 'jean' ? new THREE.Color('#d39a3e') : hsl.l < 0.3 ? col.clone().lerp(new THREE.Color('#efe3cc'), 0.3) : col.clone().multiplyScalar(0.78) })
  const linM = new THREE.MeshStandardMaterial({ map: liningTexture(), roughness: 0.9, vertexColors: true, side: THREE.BackSide })
  const hasZip = !!cierre && (cierre === 'cierre' || cierre.startsWith('cierre_'))
  // hasta 2 correas (una corta de mano + una larga). La larga se muestra colgada de un perchero.
  const cors = [correa, correa2].map((id) => CORREAS.find((c) => c.id === id)).filter(Boolean)
  if (!cors.length) cors.push({ estilo: 'sin_elegir' })
  const ARGOLLA = ['plana', 'rolliza', 'tejida', 'cadena', 'cadena_tela', 'munequera'], COLGANTE = ['plana', 'tejida', 'cadena', 'cadena_tela']
  const colgada = cors.find((c) => COLGANTE.includes(c.estilo)) ?? null, enArgollas = cors.filter((c) => ARGOLLA.includes(c.estilo)).length

  /* --- cuerpo exterior --- */
  const specs = []; for (let i = 0; i < 6; i++) specs.push([0, i / 6 * Math.PI / 2])
  for (let i = 0; i <= 44; i++) specs.push([i / 44, null])
  const rings = specs.map(([t, an]) => ringAt(B, t, 0, an)), M = rings[0].length, pos = [], uv = [], colr = [], idx = []
  const minY = Math.min(...rings[0].map((q) => q.p.y))
  rings.forEach((P) => { for (let j = 0; j <= M; j++) { const q = P[j % M], y = q.p.y; pos.push(q.p.x, y, q.p.z); uv.push(j < M ? q.arc : P.total, y); const ao = 0.7 + 0.3 * sstep(minY, minY + 4.5, y); colr.push(ao, ao, ao) } })
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, e = c + 1; idx.push(a, b, c, b, e, c) }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); bg.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); bg.setIndex(idx); bg.computeVertexNormals()
  { const nr = bg.attributes.normal; for (let i = 0; i < rings.length; i++) { const a = i * (M + 1), b = a + M, v = new V3().fromBufferAttribute(nr, a).add(new V3().fromBufferAttribute(nr, b)).normalize(); nr.setXYZ(a, v.x, v.y, v.z); nr.setXYZ(b, v.x, v.y, v.z) } }
  g.add(sh(new THREE.Mesh(bg, bodyM)))
  const cap = (P, dy, mat, shade) => {
    const cy = Math.min(...P.map((q) => q.p.y)) + dy, cp = [0, cy, 0], cu = [0, 0], cc = [shade, shade, shade], ci = []
    P.forEach((q) => { cp.push(q.p.x, q.p.y + dy, q.p.z); cu.push(q.p.x, q.p.z); cc.push(shade, shade, shade) })
    for (let j = 0; j < P.length; j++) { const a = j + 1, b = (j + 1) % P.length + 1; ci.push(0, b, a) }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(cu, 2)); cg.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); cg.setIndex(ci); cg.computeVertexNormals(); return sh(new THREE.Mesh(cg, mat))
  }
  g.add(cap(rings[0], 0, bodyM, 0.6))

  /* --- forro --- */
  const lr = []; const linTop = B.pinch > 0.5 ? 0.72 : 0.995; for (let i = 0; i <= 20; i++) lr.push(ringAt(B, lerp(0.02, linTop, i / 20), 0.3))
  const lp = [], lu = [], lc = [], li = []
  lr.forEach((P, ri) => { const dy = ri === 0 ? 0.35 : 0; for (let j = 0; j <= M; j++) { const q = P[j % M]; lp.push(q.p.x, q.p.y + dy, q.p.z); lu.push(j < M ? q.arc : P.total, q.p.y); const c = 0.16 + 0.84 * Math.pow(Math.max(0, q.p.y - minY) / B.h, 1.6); lc.push(c, c, c) } })
  for (let i = 0; i < lr.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, e = c + 1; li.push(a, b, c, b, e, c) }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('uv', new THREE.Float32BufferAttribute(lu, 2)); lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3)); lg.setIndex(li); lg.computeVertexNormals()
  g.add(new THREE.Mesh(lg, linM)); g.add(cap(lr[0], 0.35, linM, 0.14))

  /* --- ribete, vivos y pespuntes --- */
  const top = ringAt(B, 1, 0.14)
  g.add(tubeAlong(top.map((q) => q.p.clone()), true, 0.2, edgeM))
  const CSt = cornerStarts()
  if (B.rc < 0.35) CSt.forEach((cs) => { const pts = []; rings.forEach((P, ri) => { if (ri < 3) return; const q = P[cs + NC / 2]; pts.push(q.p.clone().addScaledVector(q.n, 0.06)) }); g.add(tubeAlong(pts, false, 0.16, trimM)) })
  { const P = ringAt(B, 0, 0, Math.PI / 4); g.add(tubeAlong(P.map((q) => q.p.clone().addScaledVector(new V3(q.nx, -1, q.nz).normalize(), 0.08)), true, 0.12, trimM)) }
  const ringLine = (t) => { const P = ringAt(B, t), pts = P.map((q) => q.p), n = P.map((q) => q.n); pts.push(P[0].p); n.push(P[0].n); st.line(pts, n) }
  ringLine(1 - 0.65 / (B.h - B.rb)); ringLine(0.55 / (B.h - B.rb))
  if (B.rc < 0.8) CSt.forEach((cs, k) => {
    const A = [], An = [], Bp = [], Bn = []
    for (let t = 0.9 / B.h; t <= 1 - 1.05 / B.h; t += 0.8 / B.h) { const P = ringAt(B, t), a = atArc(P, P[cs].arc - 0.42), b = atArc(P, (k < 3 ? P[cs + NC].arc : P.total) + 0.42); A.push(a.p); An.push(a.n); Bp.push(b.p); Bn.push(b.n) }
    st.line(A, An); st.line(Bp, Bn)
  })
  if (B.pies) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const fg = new THREE.Group(), c = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.22, 28), GOLD)); c.position.y = -0.11; fg.add(c)
    const d = sh(new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), GOLD_POL)); d.scale.y = 0.35; d.rotation.x = Math.PI; d.position.y = -0.22; fg.add(d)
    const r = Math.min(B.db / 2 - 1.2, 2.4); fg.position.set(sx * (B.wb / 2 - Math.max(2, r * 1.5)), 0, sz * (B.db / 2 - r)); g.add(fg)
  })

  /* --- laterales: lengüeta + argolla D (estándar modular) --- */
  const k = B.chico ? 0.78 : 1, sideTops = []
  const sides = !enArgollas ? [] : cors.every((c) => c.estilo === 'munequera' || !ARGOLLA.includes(c.estilo)) ? [1] : [1, -1] // solo las argollas que usa la correa elegida
  sides.forEach((sx) => {
    const sg = new THREE.Group(), sst = new Stitches(), tilt = Math.atan((B.wb - B.wt) / (2 * B.h)), t = 1 - 1.9 * k / (B.h - B.rb), P = ringAt(B, t), q = P[NF + NC + NS / 2]
    const tab = sh(new THREE.Mesh(rbox(0.22, 3.0 * k, 2.5 * k, 2, 0.08), trimM)); tab.position.set(q.p.x + 0.13, q.p.y, q.p.z); tab.rotation.z = tilt; sg.add(tab); tab.updateMatrix()
    const rp = [[1.25, 1.0], [1.25, -1.0], [-1.25, -1.0], [-1.25, 1.0], [1.25, 1.0]].map(([yy, z]) => new V3(0.12, yy * k, z * k).applyMatrix4(tab.matrix)); sst.line(rp, rp.map(() => new V3(1, 0, 0)), 0.34)
    const topY = ringAt(B, 1)[NF + NC + NS / 2].p.y, dr = dRing(2.5 * k, 2.0 * k, 0.15 * k); dr.rotation.order = 'YXZ'; dr.rotation.y = Math.PI / 2; dr.rotation.x = -0.18
    const xr = q.p.x + 0.3 - Math.tan(tilt) * 1.6; dr.position.set(xr, topY - 0.45, q.p.z); sg.add(dr)
    sideTops.push(new V3(sx * (xr + 0.35), topY - 0.45 + 2.0 * k - 0.05, q.p.z)); sg.add(sst.mesh(threadM)); sg.scale.x = sx; g.add(sg)
  })

  /* --- solapa (bandolera, satchel, pocket, clutch) --- */
  let solapaTip = null
  if (B.solapa) {
    const tipo = B.solapa.tipo, L = B.solapa.largo * B.h, P1 = ringAt(B, 1), W = Math.max(...P1.map((q) => Math.abs(q.p.x))) * 2 + 0.5
    const R = tipo === 'curva' ? Math.min(W / 2, L) * 0.9 : 1.2
    const hw = (v) => {
      if (tipo === 'sobre') return Math.max(0.35, W / 2 * (1 - Math.pow(Math.max(0, v) / L, 1.15)))
      if (v < L - R) return W / 2
      return Math.max(0.2, W / 2 - R + Math.sqrt(Math.max(0, R * R - Math.pow(v - (L - R), 2))))
    }
    const topAt = (x) => faceOfRing(P1, x, 1).p.y, backZ = (x) => faceOfRing(P1, x, -1).p.z, frontTop = (x) => faceOfRing(P1, x, 1).p.z
    const rowsFront = []; for (let v = 0.4; v < L; v += 0.5) rowsFront.push(v); rowsFront.push(L)
    const frontRing = {}; const fz = (x, v) => { const key = v.toFixed(2); if (!frontRing[key]) frontRing[key] = ringAt(B, tAtY(B, 0, topAt(0) - v)); return faceOfRing(frontRing[key], x, 1) }
    const posAt = (x, row) => {
      if (row.k != null) return new V3(x, topAt(x) + 0.34, lerp(backZ(x) + 0.1, frontTop(x) + 0.05, row.k))
      if (row.roll) return new V3(x, topAt(x) + 0.12, frontTop(x) + 0.3)
      const f = fz(x, row.v); return new V3(x, topAt(x) - row.v, f.p.z + 0.3)
    }
    const rows = [0, 0.2, 0.4, 0.6, 0.8, 1].map((kk) => ({ k: kk, hw: W / 2 })).concat([{ roll: true, hw: W / 2 }], rowsFront.map((v) => ({ v, hw: hw(v) })))
    const NX = 28, fp = [], fu = [], fi = []; let acc = 0, prev = null
    rows.forEach((row, j) => {
      const c = posAt(0, row); if (prev) acc += c.distanceTo(prev); prev = c
      for (let i = 0; i <= NX; i++) { const x = -row.hw + 2 * row.hw * i / NX, p = posAt(x, row); fp.push(p.x, p.y, p.z); fu.push(x, -acc) }
      if (j > 0) for (let i = 0; i < NX; i++) { const a = (j - 1) * (NX + 1) + i, b = a + 1, c2 = a + NX + 1, d = c2 + 1; fi.push(a, c2, b, b, c2, d) }
    })
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(fu, 2)); fg.setIndex(fi); fg.computeVertexNormals()
    const flapM = fm.clone(); flapM.side = THREE.DoubleSide; g.add(sh(new THREE.Mesh(fg, flapM)))
    // canto pintado alrededor
    const left = rows.map((r) => posAt(-r.hw, r)), right = rows.map((r) => posAt(r.hw, r)).reverse(), last = rows.at(-1), bottom = []
    for (let i = 1; i < 12; i++) { const x = -last.hw + 2 * last.hw * i / 12; bottom.push(posAt(x, last)) }
    g.add(tubeAlong(left.concat(bottom, right), false, 0.15, edgeM))
    // pespunte
    const fs = new Stitches(), sp = [], n = new V3(0, 0.12, 1).normalize(), vend = L - 0.5
    for (let v = 0.6; v <= vend; v += 0.3) { const h2 = hw(v) - 0.5; if (h2 > 0.3) sp.push(posAt(-h2, { v })) }
    if (hw(vend) - 0.5 > 0.6) for (let i = 1; i < 10; i++) { const h2 = hw(vend) - 0.5; sp.push(posAt(-h2 + 2 * h2 * i / 10, { v: vend })) }
    for (let v = vend; v >= 0.6; v -= 0.3) { const h2 = hw(v) - 0.5; if (h2 > 0.3) sp.push(posAt(h2, { v })) }
    fs.line(sp.map((p) => p.addScaledVector(n, 0.02)), sp.map(() => n)); g.add(fs.mesh(threadM))
    solapaTip = { pos: posAt(0, { v: L - (tipo === 'recta' ? 0.35 : 2.2) }), n }
  }

  let percha = null
  cors.forEach((cor) => {
  // si hay 2 correas en las mismas argollas, cada mosquetón va a un lado de la argolla
  const zo = enArgollas > 1 && ARGOLLA.includes(cor.estilo) ? (cor === colgada ? -0.55 : 0.55) : 0
  const tops = sideTops.map((p) => p.clone().setZ(p.z + zo))
  /* --- asas de mano (2) con pasadores y mosquetón 20 mm --- */
  if (cor.estilo === 'asas') {
    const sx = Math.min(6.6 * B.wb / 32, B.wt / 2 - 2.5), topY = ringAt(B, 1)
    ;[1, -1].forEach((sz) => {
      const hg = new THREE.Group(), hst = new Stitches(), tiltF = Math.atan((B.db - B.dt) / (2 * B.h)); let zTop = 0, yTop = 0
      ;[-sx, sx].forEach((x) => {
        const ty = faceOfRing(topY, x, 1).p.y; yTop = ty
        const fp = surfAt(B, x, ty - 1.55), tab = sh(new THREE.Mesh(rbox(2.2, 3.2, 0.22, 2, 0.08), trimM)); tab.position.copy(fp.p).addScaledVector(fp.n, 0.14); tab.rotation.x = -tiltF; hg.add(tab); tab.updateMatrix()
        const rp = [[-0.82, 1.3], [0.82, 1.3], [0.82, -1.3], [-0.82, -1.3], [-0.82, 1.3]].map(([a, b]) => new V3(a, b, 0.12).applyMatrix4(tab.matrix)); hst.line(rp, rp.map(() => fp.n.clone()), 0.34)
        zTop = faceOfRing(topY, x, 1).p.z + 0.42; const dr = dRing(1.9, 1.5, 0.12); dr.position.set(x, ty - 0.35, zTop); hg.add(dr)
        const lb = lobster(3.1); lb.position.set(x, ty - 0.35 + 1.05, zTop); hg.add(lb)
      })
      const y0 = yTop - 0.35 + 1.05 + 3.15 + 0.25, hh = yTop + 13.5 - y0, lean = 1.8
      const curve = new THREE.CatmullRomCurve3([[-sx, y0, 0], [-sx * 1.02, y0 + 2.4, 0.2], [-sx * 0.93, y0 + hh * 0.62, lean * 0.55], [-sx * 0.5, y0 + hh * 0.94, lean * 0.9], [0, y0 + hh, lean], [sx * 0.5, y0 + hh * 0.94, lean * 0.9], [sx * 0.93, y0 + hh * 0.62, lean * 0.55], [sx * 1.02, y0 + 2.4, 0.2], [sx, y0, 0]].map(([a, b, c]) => new V3(a, b, zTop + c)), false, 'centripetal')
      const prof = (s, L) => { const f = sstep(1.4, 3.0, s) * sstep(L - 1.4, L - 3.0, s); return { w: lerp(2.0, 1.35, f), t: lerp(0.32, 1.0, f), e: lerp(8, 2.4, f) } }
      const sw = sweep(curve, { prof, frame: () => new V3(0, 0, 1), mat: fm, seg: 200 }); hg.add(sw); const L = sw.userData.L, fr = sw.userData.fr
      ;[1, -1].forEach((sd) => { edgeStitches(hst, fr, prof, { from: 0.3, to: 2.3, side: sd, L }); edgeStitches(hst, fr, prof, { from: L - 2.3, to: L - 0.3, side: sd, L }) })
      { const pts = [], nr = []; for (let s = 3.2; s <= L - 3.2; s += 0.2) { const { p, W } = fr(s / L), { w } = prof(s, L); pts.push(p.clone().addScaledVector(W, -w / 2)); nr.push(W.clone().negate()) } hst.line(pts, nr, 0.34) }
      hg.add(hst.mesh(threadM)); hg.scale.z = sz; g.add(hg)
    })
  }

  /* --- asas integradas: cinta cosida al cuerpo de abajo hacia arriba, con tachas --- */
  if (cor.estilo === 'integrada') {
    const sx = Math.min(6.4 * B.wb / 32, B.wt / 2 - 3), topR = ringAt(B, 1), drop = Math.min(24, B.h * 0.95)
    const studGeo = new THREE.SphereGeometry(0.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2)
    ;[1, -1].forEach((sz) => {
      const hg = new THREE.Group(), hst = new Stitches(), side = (x) => { const a = []; for (let y = minY + 1.1; y <= faceOfRing(topR, x, 1).p.y - 0.2; y += 1.2) { const f = surfAt(B, x, y); a.push(f.p.clone().addScaledVector(f.n, 0.24)) } return a }
      const yT = faceOfRing(topR, -sx, 1).p.y, zt = faceOfRing(topR, -sx, 1).p.z + 0.3
      const arch = [[-sx * 1.04, yT + 2.5, zt + 0.4], [-sx * 0.95, yT + drop * 0.6, zt + 1.6], [-sx * 0.5, yT + drop * 0.94, zt + 2.6], [0, yT + drop, zt + 2.9], [sx * 0.5, yT + drop * 0.94, zt + 2.6], [sx * 0.95, yT + drop * 0.6, zt + 1.6], [sx * 1.04, yT + 2.5, zt + 0.4]].map((a) => new V3(...a))
      const pts = side(-sx).concat(arch, side(sx).reverse()), curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
      const prof = () => ({ w: 2.5, t: 0.4, e: 8 }), sw = sweep(curve, { prof, frame: () => new V3(0, 0, 1), mat: fm, seg: 320 }); hg.add(sw)
      const L = sw.userData.L, fr = sw.userData.fr; [1, -1].forEach((sd) => edgeStitches(hst, fr, prof, { from: 0.3, to: L - 0.3, side: sd, L, step: 0.3 }))
      const n = Math.floor((L - 2) / 2.3), studs = new THREE.InstancedMesh(studGeo, GOLD_POL, n), m4 = new THREE.Matrix4()
      for (let i = 0; i < n; i++) { const { p, N } = fr((1 + i * 2.3) / L); m4.compose(p.clone().addScaledVector(N, 0.19), new THREE.Quaternion().setFromUnitVectors(YAX, N), new V3(1, 0.6, 1)); studs.setMatrixAt(i, m4) }
      studs.castShadow = true; hg.add(studs); hg.add(hst.mesh(threadM)); hg.scale.z = sz; g.add(hg)
    })
  }

  /* --- correas en arco entre las argollas laterales --- */
  if (['plana', 'rolliza', 'tejida', 'cadena', 'cadena_tela'].includes(cor.estilo) && sideTops.length === 2) {
    const clasp = B.chico ? 3.1 : 4.2, [rt0, lt0] = tops
    if (cor.estilo === 'rolliza') [rt0, lt0].forEach((p) => { const l = lobster(clasp); l.position.copy(p); g.add(l) })
    const y1 = rt0.y + clasp * 3.45 / 3.4 + 0.3, z1 = rt0.z, ea = rt0.x
    const Lt = cor.largo - 2 * clasp, eb = Math.max(cor.estilo === 'rolliza' ? 7 : 9, Math.sqrt(Math.max(0, 2 * Math.pow(Lt / Math.PI, 2) - ea * ea)))
    const tb = { rolliza: colgada ? -38 : 0, plana: cor.largo < 70 ? 14 : 38, tejida: 38, cadena: 30, cadena_tela: 30 }[cor.estilo] * D2R
    let curve, frame
    if (cor.estilo === 'rolliza') { // asa corta: es rígida, se para sola
      const full = []; for (let i = 0; i <= 48; i++) { const th = Math.PI * i / 48; full.push(new V3(ea * Math.cos(th), y1 + eb * Math.sin(th) * Math.cos(tb), z1 - eb * Math.sin(th) * Math.sin(tb))) }
      curve = new THREE.CatmullRomCurve3(full, false, 'centripetal'); frame = () => new V3(0, Math.sin(tb), Math.cos(tb))
    } else { // correas largas y cadenas: la cartera cuelga de un perchero y la correa cae con su peso
      const th0 = cor.estilo === 'tejida' ? 0.24 : cor.estilo.startsWith('cadena') ? 0.35 : 0.38, Ltot = Lt + 2 * clasp
      const pr = 1.8, re = pr + th0 / 2, px = (rt0.x + lt0.x) / 2 + 0.8
      // altura del perchero: la correa queda casi tirante (98%), con una caída leve en cada tramo
      const largoPor = (cy) => Math.hypot(rt0.x - px - re, cy - rt0.y) + Math.hypot(lt0.x - px + re, cy - lt0.y) + Math.PI * re
      let lo = rt0.y + 2, hi = rt0.y + Ltot; for (let it = 0; it < 40; it++) { const m = (lo + hi) / 2; if (largoPor(m) < Ltot * 0.965) lo = m; else hi = m }
      percha = { c: new V3(px, lo, rt0.z - 1.2), r: pr, re }
      // se simula desde las argollas; el mosquetón queda orientado hacia donde tira la correa
      const full = drape(rt0, lt0, Ltot, { peg: percha, rigidez: cor.estilo.startsWith('cadena') ? 0.02 : cor.estilo === 'tejida' ? 0.08 : 0.14 })
      const pts = full.getSpacedPoints(300), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]))
      const tot = cum.at(-1), cl = clasp * 3.45 / 3.4, i0 = cum.findIndex((c) => c >= cl), i1 = cum.findLastIndex((c) => c <= tot - cl)
      ;[[rt0, pts[i0]], [lt0, pts[i1]]].forEach(([r, q]) => { const l = lobster(clasp); l.position.copy(r); l.quaternion.setFromUnitVectors(YAX, q.clone().sub(r).normalize()); g.add(l) })
      curve = new THREE.CatmullRomCurve3(pts.slice(i0, i1 + 1), false, 'centripetal')
      frame = strapFrame(curve)
    }
    const L = curve.getLength(), sst = new Stitches()
    if (cor.estilo === 'plana') {
      const w = B.chico ? 2 : 2.5, prof = () => ({ w, t: 0.38, e: 8 }), sw = sweep(curve, { prof, frame, mat: fm, seg: 260, wob: 1 }); g.add(sw); const fr = sw.userData.fr
      ;[1, -1].forEach((sd) => edgeStitches(sst, fr, prof, { from: 0.4, to: L - 0.4, side: sd, L, step: 0.3 }))
      if (cor.largo >= 70) {
        const u = 0.3, { p, N, W } = fr(u), bk = new THREE.Group(), a = w + 0.55, b = 0.76 + 0.55
        ;[[0, b / 2, a, 0.22], [0, -b / 2, a, 0.22], [a / 2, 0, 0.22, b], [-a / 2, 0, 0.22, b]].forEach(([x, y, w2, h2]) => { const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w2, h2, 0.32), GOLD)); m.position.set(x, y, 0); bk.add(m) })
        bk.matrix.makeBasis(W, N, fr(u).T).setPosition(p); bk.matrixAutoUpdate = false; g.add(bk)
        const dbl = sweep(curve, { prof, frame, mat: fm, seg: 30, u0: u, u1: u + 0.05, wob: 1 }); dbl.position.copy(N.clone().multiplyScalar(-0.42)); g.add(dbl)
      }
    } else if (cor.estilo === 'rolliza') {
      const prof = (s, Ls) => { const f = sstep(1.4, 3.0, s) * sstep(Ls - 1.4, Ls - 3.0, s); return { w: lerp(2.0, 1.35, f), t: lerp(0.32, 1.0, f), e: lerp(8, 2.4, f) } }
      const sw = sweep(curve, { prof, frame, mat: fm, seg: 200 }); g.add(sw); const fr = sw.userData.fr
      ;[1, -1].forEach((sd) => { edgeStitches(sst, fr, prof, { from: 0.3, to: 2.3, side: sd, L }); edgeStitches(sst, fr, prof, { from: L - 2.3, to: L - 0.3, side: sd, L }) })
    } else if (cor.estilo === 'tejida') {
      const prof = (s, Ls) => { const kk = Math.min(sstep(3.5, 5.5, s), sstep(Ls - 3.5, Ls - 5.5, s)); return { w: lerp(2.5, 4, kk), t: lerp(0.38, 0.24, kk), e: 8 } }
      const jac = new THREE.MeshPhysicalMaterial({ map: jacquardTexture(), normalMap: genFinish('lona').normal, roughness: 0.88, sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color('#fff') })
      const e1 = 5.2 / L; g.add(sweep(curve, { prof, frame, mat: jac, seg: 260, u0: e1, u1: 1 - e1, wob: 1 }))
      ;[[0, e1], [1 - e1, 1]].forEach(([a, b]) => { const s2 = sweep(curve, { prof, frame, mat: fm, seg: 40, u0: a, u1: b, wob: 1 }); g.add(s2); const fr = s2.userData.fr; [1, -1].forEach((sd) => edgeStitches(sst, fr, prof, { from: a * L + 0.3, to: b * L - 0.3, side: sd, L, step: 0.2 })) })
    } else if (cor.estilo === 'cadena_tela') {
      // cadena con una tira de la misma tela que entra y sale de los eslabones
      const n = Math.floor(L / 1.45), geo = new THREE.TorusGeometry(0.55, 0.15, 8, 20); geo.scale(1.45, 1, 1)
      const im = new THREE.InstancedMesh(geo, GOLD_POL, n), m4 = new THREE.Matrix4(), wp = []
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = curve.getPointAt(u), T = curve.getTangentAt(u), N = (() => { const f0 = frame(p, T, u); return f0.addScaledVector(T, -f0.dot(T)).normalize() })(), W = new V3().crossVectors(N, T); i % 2 ? m4.makeBasis(T, W, N) : m4.makeBasis(T, N, W.clone().negate()); m4.setPosition(p); im.setMatrixAt(i, m4) }
      im.castShadow = true; g.add(im)
      for (let i = 0; i <= n * 4; i++) { const u = i / (n * 4), p = curve.getPointAt(u), T = curve.getTangentAt(u), N = (() => { const f0 = frame(p, T, u); return f0.addScaledVector(T, -f0.dot(T)).normalize() })(), W = new V3().crossVectors(N, T), ph = 2 * Math.PI * u * L / 2.9; wp.push(p.clone().addScaledVector(W, 0.3 * Math.sin(ph)).addScaledVector(N, 0.14 * Math.cos(ph))) }
      g.add(sweep(new THREE.CatmullRomCurve3(wp, false, 'centripetal'), { prof: () => ({ w: 0.6, t: 0.3, e: 2.6 }), frame, mat: fm, seg: n * 4, ring: 10 }))
    } else if (cor.estilo === 'cadena') {
      const n = Math.floor(L / 1.45), geo = new THREE.TorusGeometry(0.55, 0.15, 8, 20); geo.scale(1.45, 1, 1)
      const im = new THREE.InstancedMesh(geo, GOLD_POL, n), m4 = new THREE.Matrix4()
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = curve.getPointAt(u), T = curve.getTangentAt(u), N = (() => { const f0 = frame(p, T, u); return f0.addScaledVector(T, -f0.dot(T)).normalize() })(), W = new V3().crossVectors(N, T); i % 2 ? m4.makeBasis(T, W, N) : m4.makeBasis(T, N, W.clone().negate()); m4.setPosition(p); im.setMatrixAt(i, m4) }
      im.castShadow = true; g.add(im)
      const prof = () => ({ w: 3, t: 0.45, e: 6 }), pad = sweep(curve, { prof, frame, mat: fm, seg: 40, u0: 0.4, u1: 0.6 }); g.add(pad); const fr = pad.userData.fr
      ;[1, -1].forEach((sd) => edgeStitches(sst, fr, prof, { from: 0.4 * L + 0.3, to: 0.6 * L - 0.3, side: sd, L, step: 0.2 }))
    }
    g.add(sst.mesh(threadM))
  }

  /* --- muñequera (clutch) --- */
  if (cor.estilo === 'munequera' && sideTops.length) {
    const p0 = tops[0], lb = lobster(3.1), ang = colgada ? -2.85 : -1.75; /* colgada: la muñequera cae junto al lateral */ lb.position.copy(p0); lb.rotation.z = ang; g.add(lb)
    const tip = new V3(0, 3.4, 0).applyAxisAngle(new V3(0, 0, 1), ang).add(p0), y1 = tip.y, a = 2.4, b = (cor.largo - 2 * a) / 2.2, pts = []
    for (let i = 0; i <= 40; i++) { const th = 2 * Math.PI * i / 40; pts.push(new V3(a * Math.sin(th), b - b * Math.cos(th), 0)) }
    const rot = new THREE.Matrix4().makeRotationZ(ang - 0.15); const curve = new THREE.CatmullRomCurve3(pts.map((p) => p.applyMatrix4(rot).add(new V3(tip.x, y1, p0.z))), false, 'centripetal')
    const prof = () => ({ w: 1.2, t: 0.3, e: 8 }), sw = sweep(curve, { prof, frame: () => new V3(0, 0, 1), mat: fm, seg: 120 }); g.add(sw)
    const sst = new Stitches(), L = sw.userData.L; [1, -1].forEach((sd) => edgeStitches(sst, sw.userData.fr, prof, { from: 0.3, to: L - 0.3, side: sd, L, step: 0.2, inset: 0.22 })); g.add(sst.mesh(threadM))
  }

  })

  /* --- cierre metálico n.º 5 con fuelle (respeta la curva de la boca) --- */
  if (hasZip) {
    const topR = ringAt(B, 1, 0.28), K = 8, gp = [], gu = [], gi = [], Mt = topR.length
    for (let kk = 0; kk <= K; kk++) { const q = kk / K * 0.9; topR.forEach((pp) => { const x = pp.p.x * (1 - q * 0.12), z = pp.p.z * (1 - q), y = pp.p.y - 0.3 - 0.3 * Math.sin(q * Math.PI / 2); gp.push(x, y, z); gu.push(x, z) }) }
    for (let kk = 0; kk < K; kk++) for (let j = 0; j < Mt; j++) { const a = kk * Mt + j, b = kk * Mt + (j + 1) % Mt, c = a + Mt, d = b + Mt; gi.push(a, c, b, b, c, d) }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(gu, 2)); gg.setIndex(gi); gg.computeVertexNormals()
    const gm = fm.clone(); gm.side = THREE.DoubleSide; g.add(sh(new THREE.Mesh(gg, gm)))
    const zw = (Math.max(...topR.map((q) => q.p.x)) * 2) * 0.86 * 0.88, zy = (x) => faceOfRing(topR, x, 1).p.y - 0.3 - 0.3 * Math.sin(0.9 * Math.PI / 2)
    const zc = new THREE.CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => { const x = -zw / 2 + zw * i / 20; return new V3(x, zy(x) + 0.02, 0) }))
    g.add(sweep(zc, { prof: () => ({ w: 1.5, t: 0.06, e: 8 }), frame: () => new V3(0, 1, 0), mat: TAPE, seg: 60, ring: 8 }))
    const n = Math.floor((zw - 0.8) / 0.28), teeth = new THREE.InstancedMesh(new RoundedBoxGeometry(0.24, 0.16, 0.5, 1, 0.05), GOLD, n), o = new THREE.Object3D()
    for (let i = 0; i < n; i++) { const u = (0.4 + i * 0.28) / zw, p = zc.getPointAt(u), T = zc.getTangentAt(u); o.position.set(p.x, p.y + 0.09, i % 2 ? 0.11 : -0.11); o.rotation.set(0, 0, Math.atan2(T.y, T.x)); o.updateMatrix(); teeth.setMatrixAt(i, o.matrix) }
    g.add(teeth)
    const us = 1 - 2.2 / zw, ps = zc.getPointAt(us), sl = sh(new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.42, 1.0, 2, 0.12), GOLD_POL)); sl.position.set(ps.x, ps.y + 0.28, 0); g.add(sl)
    const pull = pixelPlate(1.25, 0.18); pull.scale.y = 1.6; pull.rotation.x = -Math.PI / 2 + 0.08; pull.rotation.z = 0.25; pull.position.set(ps.x - 1.9, ps.y + 0.4, 0.15); g.add(pull)
  }

  /* --- broche interior: pestaña corta que pasa por arriba de la boca cerrada, con el broche píxel a la vista --- */
  if (B.interior && !B.solapa) {
    const bs = new Stitches(), P1 = ringAt(B, 1), f0 = faceOfRing(P1, 0, 1), b0 = faceOfRing(P1, 0, -1), yT = Math.max(f0.p.y, b0.p.y), drop = B.chico ? 2.4 : 3.4
    const sf = (y, side) => surfAt(B, 0, y, side).p.z
    const pts = [[0, yT - drop + 0.8, sf(yT - drop + 0.8, -1) - 0.22], [0, yT - 0.6, sf(yT - 0.6, -1) - 0.22], [0, yT + 0.32, b0.p.z * 0.5 - 0.1], [0, yT + 0.36, f0.p.z * 0.5 + 0.1], [0, yT - 0.6, sf(yT - 0.6, 1) + 0.22], [0, yT - drop, sf(yT - drop, 1) + 0.24]]
    const curve = new THREE.CatmullRomCurve3(pts.map((a) => new V3(...a)), false, 'centripetal'), tw = B.chico ? 2 : 2.6
    const prof = (sv, L) => { const tip = tw / 2, kk = sv > L - tip ? Math.sqrt(Math.max(0.05, 1 - Math.pow((sv - (L - tip)) / tip, 2))) : 1; return { w: tw * kk, t: 0.3, e: 7 } }
    const sw = sweep(curve, { prof, frame: (p, T) => new V3().crossVectors(T, new V3(1, 0, 0)), mat: trimM, seg: 120 }); g.add(sw); const L = sw.userData.L, fr = sw.userData.fr
    ;[1, -1].forEach((sd) => edgeStitches(bs, fr, prof, { from: 0.3, to: L - 0.2, side: sd, L, step: 0.12, inset: 0.24 }))
    const { p, N, W } = fr((L - tw * 0.55) / L), pl = pixelPlate(B.chico ? 1.15 : 1.45, 0.28)
    pl.matrix.makeBasis(W, new V3().crossVectors(N, W), N).setPosition(p.clone().addScaledVector(N, 0.26)); pl.matrixAutoUpdate = false; g.add(pl); g.add(bs.mesh(threadM))
  }

  /* --- broche giratorio en la tapa (el broche interior no se ve: se nota en la boca cerrada) --- */
  if (solapaTip && cierre) { // sin cierre elegido (paso cuerpo/tela) no se muestra el broche
    const { pos: p, n } = solapaTip, W = new V3(1, 0, 0), lk = turnLock(B.chico ? 0.72 : 1)
    lk.matrix.makeBasis(W, new V3().crossVectors(n, W), n).setPosition(p.clone().addScaledVector(n, 0.12)); lk.matrixAutoUpdate = false; g.add(lk)
  }

  g.add(st.mesh(threadM))
  g.position.y = lift - (B.base ? minY : 0) + (percha ? 3 : 0) // colgada de la correa: queda apenas en el aire
  return g
}

export function disposeBag(o) { o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material && !m.material.userData.keep) m.material.dispose() }) }
