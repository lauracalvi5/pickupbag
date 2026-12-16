import { Check, ArrowRight } from 'lucide-react'
import { PASOS } from '../data/products'
import { useBagStore, desglose, fmt } from '../store/bagStore'

export default function PriceSummary({ compacto = false }) {
  const sel = useBagStore((s) => s.seleccion)
  const paso = useBagStore((s) => s.paso)
  const { siguiente, anterior } = useBagStore.getState()
  const { items, total } = desglose(sel)
  const hechos = Math.min(paso + 1, 4)
  const ultimo = paso === PASOS.length - 1
  const boton = (
    <button onClick={ultimo ? undefined : siguiente}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#3b2a20] font-medium text-[#f3ece2] hover:bg-[#2a1d15]">
      {ultimo ? 'Agregar al carrito' : `Siguiente: ${PASOS[paso + 1].nombre}`} <ArrowRight size={16} />
    </button>
  )
  if (compacto) return (
    <div className="flex items-center gap-3 border-t border-[#3b2a20]/10 bg-[#f3ece2]/95 px-4 py-3 backdrop-blur" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
      <div className="shrink-0"><p className="font-mono text-[10px] uppercase text-[#3b2a20]/50">Total</p><p className="font-mono text-xl text-[#6b7348]">{fmt(total)}</p></div>
      {boton}
    </div>
  )
  return (
    <aside className="flex h-full flex-col rounded-3xl border border-[#3b2a20]/10 bg-white p-5">
      <p className="font-mono text-[11px] uppercase tracking-widest text-[#9c6a3c]">Tu combinación</p>
      <h3 className="mt-1 font-serif text-2xl text-[#3b2a20]">Mi Pick Up Bag<span className="text-[#6b7348]">_</span></h3>
      <ul className="mt-4 divide-y divide-white/10">
        {items.map((it, i) => (
          <li key={it.paso} className="flex items-center gap-3 py-3">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${i <= paso ? 'bg-[#6b7348]/15 text-[#6b7348]' : 'bg-[#3b2a20]/5 text-[#3b2a20]/45'}`}><Check size={15} /></span>
            <div className="min-w-0 flex-1"><p className="text-sm text-[#3b2a20]">{it.nombre}</p><p className="truncate text-xs text-[#3b2a20]/50">{i <= paso ? it.detalle : 'pendiente…'}</p></div>
            <span className={`font-mono text-sm ${i <= paso ? 'text-[#3b2a20]' : 'text-[#3b2a20]/45'}`}>{i <= paso ? fmt(it.precio) : '—'}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-2xl border border-[#3b2a20]/10 bg-[#f3ece2] p-4">
        <p className="text-sm text-[#3b2a20]/60">Acumulado</p>
        <p className="font-mono text-4xl text-[#6b7348]">{fmt(items.slice(0, hechos).reduce((a, i) => a + i.precio, 0))}</p>
        <div className="mt-3 h-1.5 rounded-full bg-[#3b2a20]/10"><div className="h-full rounded-full bg-gradient-to-r from-[#6b7348] to-[#b88a5a]" style={{ width: `${(hechos / 4) * 100}%` }} /></div>
        <p className="mt-2 font-mono text-[11px] text-[#3b2a20]/50">{hechos}/4 piezas · final {fmt(total)} · 3 cuotas sin interés de {fmt(Math.round(total / 3))}</p>
      </div>
      <div className="mt-auto pt-5">{boton}{paso > 0 && <button onClick={anterior} className="mt-3 w-full text-sm text-[#3b2a20]/55">← Volver</button>}</div>
    </aside>
  )
}
