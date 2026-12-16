import { CIERRES } from '../data/products'
import { useBagStore, getCuerpo, piezaDisponible, precioCierre } from '../store/bagStore'
import { Titulo, Opcion } from './ui'

export default function ClosureSelector() {
  const sel = useBagStore((s) => s.seleccion)
  const elegir = useBagStore((s) => s.elegir)
  const cuerpo = getCuerpo(sel.cuerpo)
  const ops = CIERRES.filter((c) => cuerpo.cierres.includes(c.id))
  return (
    <section>
      <Titulo paso="03" titulo="Elegí el" cursiva="cierre" texto={cuerpo.forma.solapa ? 'Tu cuerpo tiene solapa: elegí si suma cierre por dentro.' : 'Todas dejan la cartera cerrada. Se pueden combinar con cierre.'} />
      <div className="grid gap-3">
        {ops.map((c) => (
          <Opcion key={c.id} activo={sel.cierre === c.id} disabled={!piezaDisponible(c.id)} onClick={() => elegir('cierre', c.id)} precio={precioCierre(c, cuerpo)} provisorio={c.provisorio} nota={piezaDisponible(c.id) ? null : 'sin stock'}>
            <p className="text-sm font-medium text-[#3b2a20]">{c.nombre}</p>
            <p className="text-xs text-[#3b2a20]/55">{c.detalle}</p>
          </Opcion>
        ))}
      </div>
    </section>
  )
}
