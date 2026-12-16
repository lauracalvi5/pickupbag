import { useEffect, useRef } from 'react'
import Header from './components/Header'
import BagViewer from './components/BagViewer'
import BodySelector from './components/BodySelector'
import MaterialSelector from './components/MaterialSelector'
import ClosureSelector from './components/ClosureSelector'
import StrapSelector from './components/StrapSelector'
import PriceSummary from './components/PriceSummary'
import { useBagStore, desglose, fmt } from './store/bagStore'

function Resumen() {
  const sel = useBagStore((s) => s.seleccion)
  const { items, total } = desglose(sel)
  return (
    <section>
      <p className="font-mono text-[11px] uppercase tracking-widest text-[#9c6a3c]">Paso 05 / 05</p>
      <h2 className="mt-1 font-serif text-3xl text-[#3b2a20]">Tu cartera <i className="text-[#a5705c]">única</i></h2>
      <ul className="mt-4 divide-y divide-white/10">
        {items.map((it) => <li key={it.paso} className="flex justify-between gap-3 py-3 text-sm"><span className="text-[#3b2a20]/80">{it.detalle}</span><span className="font-mono text-[#3b2a20]">{fmt(it.precio)}</span></li>)}
      </ul>
      <p className="mt-3 flex justify-between border-t border-[#3b2a20]/20 pt-3 font-mono text-lg text-[#6b7348]"><span>Total</span><span>{fmt(total)}</span></p>
      <p className="mt-2 text-xs text-[#3b2a20]/50">Se fabrica a pedido con piezas de nuestro stock. Envío: se calcula al final.</p>
    </section>
  )
}

const PANELES = [BodySelector, MaterialSelector, ClosureSelector, StrapSelector, Resumen]

export default function App() {
  const paso = useBagStore((s) => s.paso)
  const Panel = PANELES[paso]
  const panelRef = useRef(null)
  useEffect(() => { panelRef.current?.scrollTo({ top: 0 }) }, [paso])
  return (
    <div className="flex h-dvh flex-col bg-[#f3ece2] text-[#3b2a20]">
      <Header />
      <main className="flex min-h-0 flex-1 flex-col gap-3 lg:grid lg:grid-cols-[380px_minmax(0,1fr)_340px] lg:gap-4 lg:p-6">
        <div className="order-1 h-[44dvh] shrink-0 px-3 pt-3 lg:order-2 lg:h-auto lg:p-0"><BagViewer /></div>
        <div ref={panelRef} className="order-2 min-h-0 flex-1 overflow-y-auto px-4 pb-4 lg:order-1 lg:rounded-3xl lg:border lg:border-[#3b2a20]/10 lg:bg-white lg:p-6"><Panel /></div>
        <div className="order-3 hidden lg:block"><PriceSummary /></div>
      </main>
      <div className="lg:hidden"><PriceSummary compacto /></div>
    </div>
  )
}
