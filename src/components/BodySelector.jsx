import { CUERPOS, RECARGO_TALLE } from '../data/products'
import { useBagStore } from '../store/bagStore'
import { Titulo, Opcion } from './ui'

// siluetas de línea (24x24) para cada cuerpo
const ICONOS = {
  tote: 'M5 9h14l-1.5 12h-11zM8.5 9V7a3.5 3.5 0 0 1 7 0v2',
  mini: 'M7 11h10v9H7zM9.5 11V9.5a2.5 2.5 0 0 1 5 0V11',
  pocket: 'M8 8h8v13H8zM8 8c0 3 8 3 8 0M8 8 5 2M16 8l3-6',
  hobo: 'M4 9c2 9 14 9 16 0-4 2-12 2-16 0zM4 9c2-6 14-6 16 0',
  baguette: 'M3 12h18v6H3zM7 12c0-4 10-4 10 0',
  shoulder: 'M5 10h14v5c0 4-14 4-14 0zM7 10c0-6 10-6 10 0',
  bandolera: 'M6 10h12v10H6zM6 10h12v4c0 3-12 3-12 0zM6 10 3 3M18 10l3-7',
  satchel: 'M4 10h16v10H4zM4 10h16v5H4zM10 10V8h4v2',
  bucket: 'M6 8h12l-1 12H7zM6 8c2 2 10 2 12 0M9 8c0-5 6-5 6 0',
  clutch: 'M3 8h18v10H3zM3 8l9 7 9-7',
}
export const IconoCuerpo = ({ id, className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={ICONOS[id]} /></svg>
)

export default function BodySelector() {
  const sel = useBagStore((s) => s.seleccion)
  const elegir = useBagStore((s) => s.elegir)
  const cuerpo = CUERPOS.find((c) => c.id === sel.cuerpo)
  return (
    <section>
      <Titulo paso="01" titulo="Elegí tu" cursiva="cuerpo" texto="La forma base de tu cartera. Después le elegís tela, cierre y correa." />
      <div className="grid grid-cols-2 gap-3">
        {CUERPOS.map((c) => (
          <Opcion key={c.id} activo={sel.cuerpo === c.id} onClick={() => elegir('cuerpo', c.id)} precio={c.precio} provisorio={c.provisorio}>
            <IconoCuerpo id={c.id} className="mb-2 h-10 w-10 text-[#a5705c]" />
            <p className="text-sm font-medium text-[#3b2a20]">{c.nombre}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-[#3b2a20]/55">{c.descripcion}</p>
          </Opcion>
        ))}
      </div>
      <p className="mb-2 mt-5 font-mono text-[11px] uppercase tracking-widest text-[#3b2a20]/50">Talle · {cuerpo.nombre}</p>
      <div className="grid grid-cols-3 gap-2">
        {Object.entries(cuerpo.talles).map(([t, m]) => (
          <Opcion key={t} activo={sel.talle === t} onClick={() => elegir('talle', t)} precio={RECARGO_TALLE[t]}>
            <p className="text-sm text-[#3b2a20]">{t}</p>
            <p className="font-mono text-[11px] text-[#3b2a20]/55">{m.ancho}×{m.alto}×{m.fuelle} cm</p>
          </Opcion>
        ))}
      </div>
    </section>
  )
}
