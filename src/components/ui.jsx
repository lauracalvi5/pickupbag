import { fmt } from '../store/bagStore'

export function Titulo({ paso, titulo, cursiva, texto }) {
  return (
    <div className="mb-4">
      <p className="font-mono text-[11px] uppercase tracking-widest text-[#9c6a3c]">Paso {paso} / 05</p>
      <h2 className="mt-1 font-serif text-3xl leading-tight text-[#3b2a20]">{titulo} <i className="text-[#a5705c]">{cursiva}</i></h2>
      {texto && <p className="mt-1 text-sm text-[#3b2a20]/60">{texto}</p>}
    </div>
  )
}

export function Opcion({ activo, disabled, onClick, children, precio, nota, provisorio }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`relative w-full rounded-2xl border p-3 text-left transition ${activo ? 'border-[#b88a5a] bg-[#b88a5a]/15 ring-2 ring-[#b88a5a]/40' : 'border-[#3b2a20]/10 bg-white hover:border-[#3b2a20]/25'} ${disabled ? 'cursor-not-allowed opacity-40' : ''}`}>
      {children}
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        {precio != null && <span className="whitespace-nowrap rounded-md bg-[#6b7348]/12 px-2 py-0.5 font-mono text-xs text-[#6b7348]">{precio ? '+ ' + fmt(precio) : 'incluido'}</span>}
        {provisorio && <span className="whitespace-nowrap font-mono text-[10px] text-[#a0662f]" title="Precio sugerido, falta confirmarlo en la hoja de precios">a confirmar</span>}
      </div>
      {nota && <p className="mt-1 font-mono text-[10px] text-[#3b2a20]/45">{nota}</p>}
    </button>
  )
}
