// Materiales PBR de las telas y los herrajes.
// Hoy las texturas se generan por código (simulación). Cuando estén las fotos escaneadas
// de las telas del stock, se cargan en TEXTURAS_REALES y reemplazan la simulación.
import * as THREE from 'three'
import { COLORES } from '../data/products'

/* Clave: "<acabado>" o "<acabado>_<color>". Si hay foto por color se usa tal cual (sin teñir).
   tileCm = cuántos cm reales cubre la foto (medir con regla al sacarla). Ejemplo:
   pu_camel: { map: 'texturas/pu_camel_color.jpg', normal: 'texturas/pu_normal.jpg', rough: 'texturas/pu_rugosidad.jpg', tileCm: 10 }, */
export const TEXTURAS_REALES = {}

/* ---------- ruido ---------- */
export const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export const lerp = (a, b, t) => a + (b - a) * t
export const mulberry = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const hashStr = (s) => { let h = 7; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h }
export function hash3(i, j, k) { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967295 }
export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf); let r = 0
  for (let c = 0; c < 8; c++) { const dx = c & 1, dy = c >> 1 & 1, dz = c >> 2 & 1; r += hash3(xi + dx, yi + dy, zi + dz) * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w) }
  return r * 2 - 1
}
function vnoise(P, rnd) {
  const g = new Float32Array(P * P); for (let i = 0; i < g.length; i++) g[i] = rnd(); const m = (v) => (v % P + P) % P
  return (x, y) => {
    const fx = x * P, fy = y * P, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty)
    const x0 = m(ix), x1 = m(ix + 1), y0 = m(iy), y1 = m(iy + 1), a = g[y0 * P + x0], b = g[y0 * P + x1], c = g[y1 * P + x0], d = g[y1 * P + x1]
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
  }
}
function fbm(rnd, base, oct) { const ns = []; for (let o = 0; o < oct; o++) ns.push(vnoise(base << o, rnd)); return (x, y) => { let s = 0, a = 1, t = 0; for (const n of ns) { s += n(x, y) * a; t += a; a *= 0.5 } return s / t } }
function worley(n, rnd, jit = 1, ax = 1) {
  const p = new Float32Array(n * n * 2); for (let i = 0; i < n * n; i++) { p[2 * i] = 0.5 + (rnd() - 0.5) * jit; p[2 * i + 1] = 0.5 + (rnd() - 0.5) * jit }
  return (x, y, o) => {
    const fx = x * n, fy = y * n, ix = Math.floor(fx), iy = Math.floor(fy); let f1 = 9, f2 = 9, id = 0
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const cx = ix + i, cy = iy + j, k = ((cy % n + n) % n) * n + ((cx % n + n) % n)
      const dx = (cx + p[2 * k] - fx) * ax, dy = cy + p[2 * k + 1] - fy, d = Math.sqrt(dx * dx + dy * dy)
      if (d < f1) { f2 = f1; f1 = d; id = k } else if (d < f2) f2 = d
    }
    o[0] = f1; o[1] = f2; o[2] = id
  }
}
const stripes = (rnd) => { const t = []; for (let i = 0; i < 6; i++) t.push([40 + Math.floor(rnd() * 90), rnd() * 6.28, 0.3 + rnd()]); return (x) => { let s = 0; for (const [f, p, a] of t) s += Math.sin(6.2832 * f * x + p) * a; return s / 3 } }

/* ---------- texturas por acabado ---------- */
let ANISO = 4
export const setAnisotropy = (a) => { ANISO = Math.min(8, a) }
function dataTex(arr, S, srgb, tile) {
  const t = new THREE.DataTexture(arr, S, S, THREE.RGBAFormat)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter
  t.anisotropy = ANISO; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / tile, 1 / tile); t.needsUpdate = true; return t
}
const TEX = {}
export function genFinish(kind) {
  if (TEX[kind]) return TEX[kind]
  const S = 512, N = S * S, H = new Float32Array(N), A = new Float32Array(N).fill(1), Rg = new Float32Array(N).fill(0.5), rnd = mulberry(hashStr(kind)), o = new Float32Array(3)
  let tile = 4, str = 4
  const each = (f) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) f(x / S, y / S, y * S + x) }
  if (kind === 'pu') {
    tile = 3; str = 2.6; const w = worley(36, rnd, 0.9), m = fbm(rnd, 3, 3), f = fbm(rnd, 48, 2)
    each((u, v, i) => { w(u, v, o); const e = sstep(0, 0.32, o[1] - o[0]); H[i] = e * 0.85 + f(u, v) * 0.15; A[i] = 0.95 + 0.05 * m(u, v) - 0.06 * (1 - e); Rg[i] = 0.3 + 0.16 * (1 - e) })
  } else if (kind === 'napa') {
    tile = 6; str = 4; const w = worley(26, rnd, 1), cr = fbm(rnd, 6, 4), m = fbm(rnd, 2, 3)
    each((u, v, i) => { w(u, v, o); const e = sstep(0, 0.45, o[1] - o[0]); const c = Math.pow(1 - Math.abs(cr(u, v) * 2 - 1), 7); H[i] = e * 0.6 - c * 0.4 + 0.3; A[i] = 0.9 + 0.1 * m(u, v) - 0.06 * c; Rg[i] = 0.48 + 0.14 * (1 - e) + 0.1 * c })
  } else if (kind === 'gamuza') {
    tile = 3; str = 1.4; const f = fbm(rnd, 96, 2), m = fbm(rnd, 3, 3), nap = fbm(rnd, 5, 3)
    each((u, v, i) => { H[i] = f(u, v); A[i] = 0.93 + 0.05 * m(u, v) + 0.04 * (nap(u, v) - 0.5); Rg[i] = 0.95 })
  } else if (kind === 'croco') {
    tile = 14; str = 6; const n = 8, mi = worley(70, rnd, 1), m = fbm(rnd, 4, 2), o2 = new Float32Array(3), jit = []
    for (let j = 0; j < n; j++) { const row = [], nc = n - 1 + Math.floor(rnd() * 3); for (let i = 0; i < nc; i++) row.push((i + (i ? (rnd() - 0.5) * 0.8 : 0)) / nc); jit.push({ b: row, off: rnd() }) }
    each((u, v, i) => {
      const fy = v * n + 0.12 * Math.sin(2 * Math.PI * u * 2) + 0.05 * Math.sin(2 * Math.PI * (u * 3 + v)), j = Math.floor(fy), dy = Math.min(fy - j, j + 1 - fy), R = jit[((j % n) + n) % n], nc = R.b.length
      const x = (u + R.off) % 1; let k = 0; while (k < nc - 1 && R.b[k + 1] <= x) k++
      const x0 = R.b[k], x1 = k < nc - 1 ? R.b[k + 1] : 1, dx = Math.min(x - x0, x1 - x) * nc * 0.8, d = Math.min(dx, dy)
      const pl = sstep(0.01, 0.09, d), dome = Math.sqrt(sstep(0, 0.5, d)), tint = 0.84 + 0.16 * hash3(j, k, 3); mi(u, v, o2)
      H[i] = pl * (0.6 + 0.4 * dome) + sstep(0, 0.3, o2[1] - o2[0]) * 0.05; A[i] = (0.58 + 0.42 * pl) * tint * (0.95 + 0.05 * m(u, v)); Rg[i] = 0.24 + 0.4 * (1 - pl) + 0.1 * (1 - dome)
    })
  } else if (kind === 'lona') {
    tile = 1.5; str = 3.5; const T = 24, n = fbm(rnd, 24, 2), sl = fbm(rnd, 4, 3)
    each((u, v, i) => {
      const fi = Math.floor(u * T), fj = Math.floor(v * T), fu = u * T - fi, fv = v * T - fj, over = (fi + fj) % 3 !== 0
      const h = over ? 0.45 + 0.55 * Math.sin(Math.PI * fu) : 0.45 + 0.55 * Math.sin(Math.PI * fv); H[i] = h * (0.9 + 0.1 * n(u, v)); A[i] = 0.9 + 0.07 * h + 0.08 * (sl(u, v) - 0.5); Rg[i] = 0.9
    })
  } else if (kind === 'rafia') {
    // tejido cesta: tiras de 0,75 cm que pasan por arriba y por abajo, con fibras
    tile = 6; str = 7; const T = 8, sx = stripes(rnd), sy = stripes(rnd), m = fbm(rnd, 4, 2)
    each((u, v, i) => {
      const fi = Math.floor(u * T), fj = Math.floor(v * T), fu = u * T - fi, fv = v * T - fj, hor = (fi + fj) % 2 === 0
      const across = hor ? fv : fu, along = hor ? fu : fv, strand = Math.pow(Math.sin(Math.PI * across), 0.6), hump = 0.75 + 0.25 * Math.sin(Math.PI * along)
      const fib = hor ? sy(v) : sx(u), tint = 0.86 + 0.14 * hash3(hor ? fj : fi, hor ? 1 : 2, 5)
      H[i] = strand * hump * (0.92 + 0.08 * fib); A[i] = (0.55 + 0.45 * sstep(0, 0.35, strand)) * tint * (0.94 + 0.06 * fib) * (0.96 + 0.04 * m(u, v)); Rg[i] = 0.8 + 0.1 * (1 - strand)
    })
  }
  const nm = new Uint8Array(N * 4), am = new Uint8Array(N * 4), rm = new Uint8Array(N * 4)
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, l = H[y * S + (x + S - 1) % S], r = H[y * S + (x + 1) % S], dn = H[((y + S - 1) % S) * S + x], up = H[((y + 1) % S) * S + x]
    const nx = (l - r) * str, ny = (dn - up) * str, k = 1 / Math.hypot(nx, ny, 1)
    nm[4 * i] = (nx * k * 0.5 + 0.5) * 255; nm[4 * i + 1] = (ny * k * 0.5 + 0.5) * 255; nm[4 * i + 2] = (k * 0.5 + 0.5) * 255; nm[4 * i + 3] = 255
    const a = Math.min(1, A[i]) * 255; am[4 * i] = am[4 * i + 1] = am[4 * i + 2] = a; am[4 * i + 3] = 255
    const g = Rg[i] * 255; rm[4 * i] = rm[4 * i + 1] = rm[4 * i + 2] = g; rm[4 * i + 3] = 255
  }
  return (TEX[kind] = { map: dataTex(am, S, true, tile), normal: dataTex(nm, S, false, tile), rough: dataTex(rm, S, false, tile), tile })
}

// jean: sarga 3/1 con urdimbre índigo y trama blanca; el color va en la textura (por eso se genera por color)
const JEAN = {}
function genJean(hex) {
  if (JEAN[hex]) return JEAN[hex]
  const S = 512, N = S * S, H = new Float32Array(N), rnd = mulberry(hashStr(hex)), am = new Uint8Array(N * 4), fade = fbm(rnd, 3, 4), sl = fbm(rnd, 16, 2)
  const ind = new THREE.Color(hex), wh = new THREE.Color('#e9e6dc'), c = new THREE.Color(), T = 40, tile = 2
  const toS = (v) => Math.round(Math.min(1, Math.max(0, v)) * 255)
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, fi = Math.floor(u * T), fj = Math.floor(v * T), fu = u * T - fi, fv = v * T - fj, warp = ((fi - fj) % 4 + 4) % 4 !== 0, i = y * S + x
    H[i] = warp ? 0.45 + 0.55 * Math.sin(Math.PI * fu) : 0.4 + 0.5 * Math.sin(Math.PI * fv)
    const slub = 0.9 + 0.1 * hash3(fi, 3, 9) + 0.08 * (sl(u, v) - 0.5), fd = Math.max(0, fade(u, v) - 0.5) * 0.25
    c.copy(ind).multiplyScalar(slub).lerp(wh, fd * 0.45); if (!warp) c.lerp(wh, 0.3)
    am[4 * i] = toS(c.r); am[4 * i + 1] = toS(c.g); am[4 * i + 2] = toS(c.b); am[4 * i + 3] = 255 // c está en lineal: se marca abajo como lineal
  }
  const nm = new Uint8Array(N * 4); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x, l = H[y * S + (x + S - 1) % S], r = H[y * S + (x + 1) % S], dn = H[((y + S - 1) % S) * S + x], up = H[((y + 1) % S) * S + x], nx = (l - r) * 3, ny = (dn - up) * 3, k = 1 / Math.hypot(nx, ny, 1); nm[4 * i] = (nx * k * 0.5 + 0.5) * 255; nm[4 * i + 1] = (ny * k * 0.5 + 0.5) * 255; nm[4 * i + 2] = (k * 0.5 + 0.5) * 255; nm[4 * i + 3] = 255 }
  return (JEAN[hex] = { map: dataTex(am, S, false, tile), normal: dataTex(nm, S, false, tile), rough: genFinish('lona').rough })
}

const loader = new THREE.TextureLoader()
const REAL = {}
function realTex(key, def, onLoad) {
  if (REAL[key]) return REAL[key]
  const L = (src, srgb) => { if (!src) return null; const t = loader.load(src, onLoad); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / def.tileCm, 1 / def.tileCm); t.anisotropy = ANISO; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t }
  return (REAL[key] = { map: L(def.map, true), normal: L(def.normal), rough: L(def.rough) })
}

export const isLeather = (f) => f === 'pu' || f === 'napa' || f === 'croco'

export function fabricMaterial(finish, colorId, onLoad) {
  const col = new THREE.Color(COLORES[colorId].hex)
  const perColor = TEXTURAS_REALES[`${finish}_${colorId}`], real = perColor || TEXTURAS_REALES[finish]
  const T = real ? realTex(perColor ? `${finish}_${colorId}` : finish, real, onLoad) : finish === 'jean' ? genJean(COLORES[colorId].hex) : genFinish(finish)
  const m = new THREE.MeshPhysicalMaterial({ color: perColor || (finish === 'jean' && !real) ? 0xffffff : col, map: T.map, normalMap: T.normal, roughnessMap: T.rough, roughness: 1 })
  const light = col.clone().lerp(new THREE.Color('#ffffff'), 0.35)
  if (finish === 'pu') Object.assign(m, { clearcoat: 0.3, clearcoatRoughness: 0.35 })
  if (finish === 'napa') Object.assign(m, { sheen: 0.3, sheenRoughness: 0.5, sheenColor: light, clearcoat: 0.12, clearcoatRoughness: 0.5 })
  if (finish === 'gamuza') Object.assign(m, { sheen: 1, sheenRoughness: 0.45, sheenColor: light })
  if (finish === 'croco') Object.assign(m, { clearcoat: 0.55, clearcoatRoughness: 0.22 })
  if (finish === 'jean') Object.assign(m, { sheen: 0.18, sheenRoughness: 0.8, sheenColor: new THREE.Color('#c9d3e6') })
  if (finish === 'lona' || finish === 'rafia') Object.assign(m, { sheen: 0.4, sheenRoughness: 0.85, sheenColor: light })
  m.userData.finish = finish
  return m
}

/* ---------- forro y cinta jacquard ---------- */
let LINING = null, JAC = null
export function liningTexture() {
  if (LINING) return LINING
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#ebe2cf'; g.fillRect(0, 0, 256, 256)
  const r = mulberry(9); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(120,100,70,${r() * 0.06})`; g.fillRect(r() * 256, r() * 256, 1, 2) }
  const px = [[1, 0, 1], [1, 1, 1], [0, 1, 0]]
  ;[[30, 30, '#9b87f5'], [160, 90, '#56c9a6'], [80, 180, '#e79ab0'], [210, 210, '#9b87f5']].forEach(([x, y, cl]) => { g.fillStyle = cl; px.forEach((row, j) => row.forEach((b, i) => { if (b) g.fillRect(x + i * 7, y + j * 7, 6, 6) })) })
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 10, 1 / 10); t.anisotropy = ANISO
  return (LINING = t)
}
export function jacquardTexture() {
  if (JAC) return JAC
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d')
  const cols = ['#efe6d4', '#b88a5a', '#efe6d4', '#3b2a20', '#efe6d4', '#6b7348', '#efe6d4'], bw = [18, 14, 10, 22, 10, 14, 40]
  let y = 0; cols.forEach((cl, i) => { g.fillStyle = cl; g.fillRect(0, y, 512, bw[i]); y += bw[i] })
  for (let x = 0; x < 512; x += 4) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(x, 0, 2, 128) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 6, 1 / 4); t.anisotropy = ANISO
  return (JAC = t)
}

/* ---------- herrajes: dorado envejecido ---------- */
export const GOLD = new THREE.MeshPhysicalMaterial({ color: '#d4ad62', metalness: 1, roughness: 0.3 })
export const GOLD_POL = new THREE.MeshPhysicalMaterial({ color: '#e2be72', metalness: 1, roughness: 0.16 })
export const TAPE = new THREE.MeshStandardMaterial({ color: '#2b231e', roughness: 0.92 })
;[GOLD, GOLD_POL, TAPE].forEach((m) => { m.userData.keep = true })

/* ---------- estudio fotográfico virtual (hace de HDRI, 0 KB) ---------- */
export function studioScene() {
  const s = new THREE.Scene(), geo = new THREE.SphereGeometry(60, 48, 24), p = geo.attributes.position, cols = [], c = new THREE.Color()
  const top = new THREE.Color('#fbf4ea'), mid = new THREE.Color('#b9ad9f'), bot = new THREE.Color('#5a5048')
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 60; if (y > 0) c.copy(mid).lerp(top, Math.pow(y, 0.7)); else c.copy(mid).lerp(bot, Math.pow(-y, 0.5)); cols.push(c.r * 0.85, c.g * 0.85, c.b * 0.85) }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })))
  const box = (w, h, pos, k, col = '#ffffff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m) }
  box(50, 50, [0, 46, 0], 2.2) // softbox cenital
  box(22, 34, [-38, 18, 32], 5, '#fff3e4') // principal
  box(20, 26, [40, 12, 22], 1.5, '#f1f3ff') // relleno
  box(46, 6, [0, 26, -42], 4) // contraluz
  box(36, 12, [0, -4, 42], 0.7) // rebote del piso
  return s
}
