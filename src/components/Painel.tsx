import { useEffect, useState } from 'react'
import { PAINEL } from '../data/site'

/** Painel de métricas com valor rotativo — contém o "senso de produto em uso" */
export function Painel() {
  const [i, setI] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % PAINEL.rotador.length), 3000)
    return () => clearInterval(id)
  }, [])

  const atual = PAINEL.rotador[i]

  return (
    <section className="relative mx-auto -mt-6 max-w-6xl px-5">
      <div className="rounded-2xl border border-white/10 bg-[#0d0f16]/90 p-6 shadow-2xl shadow-black/50 backdrop-blur sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              painel.anderson.dev
            </div>
            <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
              {atual.label}
            </h2>
            <p className="mt-1 text-sm text-slate-400">{atual.sub}</p>
          </div>
          <div className="text-right">
            <div className="font-mono text-4xl font-bold text-gradient sm:text-5xl">
              {atual.valor}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {PAINEL.rotador.map((item, idx) => (
            <div
              key={item.label}
              className={`rounded-xl border px-4 py-3 transition-colors ${
                idx === i
                  ? 'border-emerald-500/40 bg-emerald-500/5'
                  : 'border-white/5 bg-white/[0.02]'
              }`}
            >
              <div className="font-mono text-lg font-semibold text-slate-200">
                {item.valor}
              </div>
              <div className="mt-0.5 text-xs text-slate-500">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
