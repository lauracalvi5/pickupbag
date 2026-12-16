import { Check, ShoppingBag, Heart } from 'lucide-react'
import { PASOS } from '../data/products'
import { useBagStore } from '../store/bagStore'

export default function Header() {
  const paso = useBagStore((s) => s.paso)
  const setPaso = useBagStore((s) => s.setPaso)
  return (
    <header className="flex items-center gap-4 border-b border-[#3b2a20]/10 px-4 py-3 lg:px-8">
      <a href="#" className="flex shrink-0 items-center gap-2 font-serif text-xl text-[#3b2a20]">
        <ShoppingBag size={22} className="text-[#3b2a20]" /> <span className="hidden sm:inline">pick <i>up</i> bag<span className="text-[#6b7348]">_</span></span>
      </a>
      <nav className="flex flex-1 justify-center gap-1 overflow-x-auto" aria-label="Pasos">
        {PASOS.map((p, i) => (
          <button key={p.id} onClick={() => setPaso(i)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-2 py-1.5 text-sm lg:px-3 ${i === paso ? 'bg-[#b88a5a]/15 text-[#3b2a20] ring-1 ring-[#b88a5a]/40' : 'text-[#3b2a20]/55'}`}>
            <span className={`grid h-7 w-7 place-items-center rounded-full font-mono text-[11px] ${i < paso ? 'bg-[#6b7348] text-white' : i === paso ? 'bg-[#b88a5a] text-white' : 'ring-1 ring-[#3b2a20]/25'}`}>
              {i < paso ? <Check size={14} /> : String(i + 1).padStart(2, '0')}
            </span>
            <span className={i === paso ? '' : 'hidden lg:inline'}>{p.nombre}</span>
          </button>
        ))}
      </nav>
      <button className="hidden h-10 items-center gap-2 rounded-full border border-[#3b2a20]/15 px-4 text-sm text-[#3b2a20]/85 md:flex"><Heart size={15} /> Guardar</button>
    </header>
  )
}
