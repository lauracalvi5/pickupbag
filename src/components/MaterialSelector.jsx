import { TELAS, COLORES } from '../data/products'
import { useBagStore, stockTela, telaDisponible } from '../store/bagStore'
import { Titulo, Opcion } from './ui'

const MUESTRA = { lona: 'repeating-linear-gradient(45deg,#0002 0 2px,#fff1 2px 4px)', pu: 'radial-gradient(#0001 1px,transparent 1.5px) 0 0/5px 5px', gamuza: 'linear-gradient(160deg,#fff2,#0001)', napa: 'radial-gradient(#0002 1px,transparent 2px) 0 0/7px 7px', jean: 'repeating-linear-gradient(-45deg,#fff3 0 1px,transparent 1px 3px)', rafia: 'repeating-linear-gradient(0deg,#0002 0 3px,transparent 3px 7px),repeating-linear-gradient(90deg,#0002 0 3px,transparent 3px 7px)' }

export default function MaterialSelector() {
  const sel = useBagStore((s) => s.seleccion)
  const elegir = useBagStore((s) => s.elegir)
  const tela = TELAS.find((t) => t.id === sel.tela)
  return (
    <section>
      <Titulo paso="02" titulo="Tela y" cursiva="color" texto="Telas de nuestro stock. Solo ves lo que hay disponible." />
      <div className="grid grid-cols-2 gap-3">
        {TELAS.map((t) => {
          const disp = telaDisponible(t), hex = COLORES[t.colores[0]].hex
          return (
            <Opcion key={t.id} activo={sel.tela === t.id} disabled={!disp} onClick={() => elegir('tela', t.id)} precio={t.precio} provisorio={t.provisorio}
              nota={disp ? `stock: ${t.colores.reduce((a, c) => a + stockTela(t.id, c), 0)}` : 'sin stock'}>
              <div className="mb-2 h-12 rounded-xl" style={{ background: `${MUESTRA[t.acabado || 'gamuza']}, ${hex}` }} />
              <p className="text-sm font-medium text-[#3b2a20]">{t.nombre}</p>
              <p className="text-xs text-[#3b2a20]/55">{t.detalle}</p>
            </Opcion>
          )
        })}
      </div>
      <p className="mb-2 mt-5 flex justify-between font-mono text-[11px] uppercase tracking-widest text-[#3b2a20]/50">
        <span>Color · {tela.nombre}</span><span className="text-[#a5705c]">{COLORES[sel.color].nombre}{tela.acabados ? ` · ${tela.acabados[sel.color]}` : ''}</span>
      </p>
      <div className="flex flex-wrap gap-3">
        {tela.colores.map((c) => {
          const n = stockTela(tela.id, c)
          return (
            <button key={c} disabled={n <= 0} onClick={() => elegir('color', c)} title={`${COLORES[c].nombre}${n <= 0 ? ' (sin stock)' : ''}`} aria-label={COLORES[c].nombre}
              className={`relative h-11 w-11 rounded-full border-2 border-white ${sel.color === c ? 'ring-2 ring-[#b88a5a] ring-offset-2 ring-offset-[#f3ece2]' : 'ring-1 ring-[#3b2a20]/15'} ${n <= 0 ? 'cursor-not-allowed opacity-40' : ''}`}
              style={{ background: COLORES[c].hex }}>
              {n <= 0 && <span className="absolute inset-0 m-auto h-0.5 w-12 -rotate-45 bg-[#a5705c]" />}
            </button>
          )
        })}
      </div>
      <p className="mt-2 font-mono text-[10px] text-[#3b2a20]/45">
        {tela.colores.map((c) => `${COLORES[c].nombre.toLowerCase()}: ${stockTela(tela.id, c) > 0 ? (stockTela(tela.id, c) <= 5 ? `quedan ${stockTela(tela.id, c)}` : 'disponible') : 'sin stock'}`).join(' · ')}
      </p>
    </section>
  )
}
