import { CORREAS } from '../data/products'
import { useBagStore, getCuerpo, getCorrea, correaPermitida, piezaDisponible, segundaPosible } from '../store/bagStore'
import { Titulo, Opcion } from './ui'

export default function StrapSelector() {
  const sel = useBagStore((s) => s.seleccion)
  const elegir = useBagStore((s) => s.elegir)
  const cuerpo = getCuerpo(sel.cuerpo)
  const ops = CORREAS.filter((c) => cuerpo.correas.includes(c.id))
  const principal = getCorrea(sel.correa)
  // opciones para sumar una segunda correa: las del otro grupo (corta de mano / larga)
  const extras = principal?.grupo ? ops.filter((c) => c.grupo && c.grupo !== principal.grupo) : []
  return (
    <section>
      <Titulo paso="04" titulo="Elegí la" cursiva="correa" texto="Todas se enganchan con mosquetón: después podés sumar otras y cambiarlas." />
      <div className="grid gap-3">
        {ops.map((c) => {
          const ok = correaPermitida(cuerpo, c.id, sel.talle) && piezaDisponible(c.id)
          return (
            <Opcion key={c.id} activo={sel.correa === c.id} disabled={!ok} onClick={() => elegir('correa', c.id)} precio={c.precio} provisorio={c.provisorio}
              nota={ok ? null : piezaDisponible(c.id) ? `solo talle ${cuerpo.restricciones[c.id].join(' / ')}` : 'sin stock'}>
              <p className="text-sm font-medium text-[#3b2a20]">{c.nombre}</p>
              <p className="text-xs text-[#3b2a20]/55">{c.detalle}</p>
            </Opcion>
          )
        })}
      </div>
      {extras.length > 0 && (
        <div className="mt-6">
          <p className="font-serif text-xl text-[#3b2a20]">¿Sumás una <em className="text-[#9c6a3c]">segunda correa</em>?</p>
          <p className="mt-1 text-xs text-[#3b2a20]/55">
            Opcional. {principal.grupo === 'corta' ? 'Una larga para llevarla al hombro o cruzada.' : 'Una corta para llevarla en la mano.'} Suma su precio al total.
          </p>
          <div className="mt-3 grid gap-3">
            <Opcion activo={!sel.correa2} onClick={() => elegir('correa2', null)}>
              <p className="text-sm font-medium text-[#3b2a20]">Solo una correa</p>
            </Opcion>
            {extras.map((c) => {
              const ok = segundaPosible(cuerpo, sel.correa, c.id, sel.talle)
              return (
                <Opcion key={c.id} activo={sel.correa2 === c.id} disabled={!ok} onClick={() => elegir('correa2', c.id)} precio={c.precio} provisorio={c.provisorio}
                  nota={ok ? null : piezaDisponible(c.id) ? 'no disponible en este talle' : 'sin stock'}>
                  <p className="text-sm font-medium text-[#3b2a20]">+ {c.nombre}</p>
                  <p className="text-xs text-[#3b2a20]/55">{c.detalle}</p>
                </Opcion>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
