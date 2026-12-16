import { create } from 'zustand'
import { CUERPOS, TELAS, CIERRES, CORREAS, COLORES, RECARGO_TALLE, STOCK_TELAS, STOCK_PIEZAS, PASOS } from '../data/products'

export const getCuerpo = (id) => CUERPOS.find((c) => c.id === id)
export const getTela = (id) => TELAS.find((t) => t.id === id)
export const getCierre = (id) => CIERRES.find((c) => c.id === id)
export const getCorrea = (id) => CORREAS.find((c) => c.id === id)
export const acabadoDe = (telaId, colorId) => { const t = getTela(telaId); return t.acabados ? t.acabados[colorId] : t.acabado }

export const stockTela = (tela, color) => STOCK_TELAS[`${tela}:${color}`] ?? 0
export const telaDisponible = (t) => t.colores.some((c) => stockTela(t.id, c) > 0)
export const correaPermitida = (cuerpo, correaId, talle) => {
  if (!cuerpo.correas.includes(correaId)) return false
  const r = cuerpo.restricciones?.[correaId]
  return !r || r.includes(talle)
}
export const piezaDisponible = (id) => (STOCK_PIEZAS[id] ?? 0) > 0
// segunda correa: tiene que ser del otro grupo (una corta de mano + una larga), permitida y con stock
export const segundaPosible = (cuerpo, principal, id, talle) => {
  const a = getCorrea(principal), b = getCorrea(id)
  return !!(a?.grupo && b?.grupo && a.grupo !== b.grupo && correaPermitida(cuerpo, id, talle) && piezaDisponible(id))
}

// corrige la selección para que siempre sea una combinación posible y con stock
function normalizar(s) {
  const cuerpo = getCuerpo(s.cuerpo)
  const n = { ...s }
  let tela = getTela(n.tela)
  if (!telaDisponible(tela)) { tela = TELAS.find(telaDisponible); n.tela = tela.id }
  if (!tela.colores.includes(n.color) || stockTela(n.tela, n.color) <= 0) n.color = tela.colores.find((c) => stockTela(n.tela, c) > 0)
  if (!cuerpo.cierres.includes(n.cierre) || !piezaDisponible(n.cierre)) n.cierre = cuerpo.cierres.find(piezaDisponible)
  if (!correaPermitida(cuerpo, n.correa, n.talle) || !piezaDisponible(n.correa)) n.correa = cuerpo.correas.find((c) => correaPermitida(cuerpo, c, n.talle) && piezaDisponible(c))
  if (n.correa2 && !segundaPosible(cuerpo, n.correa, n.correa2, n.talle)) n.correa2 = null
  return n
}

export const useBagStore = create((set, get) => ({
  paso: 0,
  seleccion: normalizar({ cuerpo: 'tote', talle: 'M', tela: 'pu', color: 'camel', cierre: 'interior', correa: 'mano', correa2: null }),
  elegidos: { cuerpo: true }, // qué pasos ya eligió la clienta (para el resumen)
  setPaso: (paso) => set({ paso: Math.max(0, Math.min(PASOS.length - 1, paso)) }),
  siguiente: () => get().setPaso(get().paso + 1),
  anterior: () => get().setPaso(get().paso - 1),
  elegir: (clave, valor) => set((st) => ({
    seleccion: normalizar({ ...st.seleccion, [clave]: valor }),
    elegidos: { ...st.elegidos, [clave === 'talle' ? 'cuerpo' : clave === 'color' ? 'tela' : clave === 'correa2' ? 'correa' : clave]: true },
  })),
}))

export const precioCierre = (c, cuerpo) => (cuerpo.forma.solapa && c.precioConSolapa != null ? c.precioConSolapa : c.precio)

export function desglose(s) {
  const cuerpo = getCuerpo(s.cuerpo), tela = getTela(s.tela), cierre = getCierre(s.cierre), correa = getCorrea(s.correa), extra = s.correa2 ? getCorrea(s.correa2) : null
  const items = [
    { paso: 'cuerpo', nombre: 'Cuerpo', detalle: `${cuerpo.nombre} · talle ${s.talle}`, precio: cuerpo.precio + RECARGO_TALLE[s.talle] },
    { paso: 'tela', nombre: 'Tela', detalle: `${tela.nombre} · ${COLORES[s.color].nombre}`, precio: tela.precio },
    { paso: 'cierre', nombre: 'Cierre', detalle: cierre.nombre, precio: precioCierre(cierre, cuerpo) },
    { paso: 'correa', nombre: extra ? 'Correas (2)' : 'Correa', detalle: extra ? `${correa.nombre} + ${extra.nombre}` : correa.nombre, precio: correa.precio + (extra?.precio ?? 0) },
  ]
  return { items, total: items.reduce((a, i) => a + i.precio, 0) }
}

export const fmt = (n) => '$' + n.toLocaleString('es-AR')
