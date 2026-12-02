import { Building2 } from 'lucide-react'
import { Reveal } from './Reveal'
import { CLIENTES } from '../data/site'

export function Clientes() {
  return (
    <section
      id="clientes"
      className="relative scroll-mt-20 bg-[#0a0c12] py-24"
    >
      <div className="mx-auto max-w-6xl px-5">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Em produção
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Empresas que já confiam nos meus sistemas
          </h2>
          <p className="mt-4 text-slate-400">
            Estes sistemas não são ideias — eles estão rodando, atendendo
            clientes e gerando resultado.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CLIENTES.map((c, idx) => (
            <Reveal key={c.nome} delay={idx * 0.05}>
              <div className="group h-full rounded-2xl border border-white/10 bg-[#0d0f16] p-5 transition-colors hover:border-emerald-500/30">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 text-xs font-bold text-emerald-300">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">{c.nome}</h3>
                    <p className="text-xs text-slate-500">{c.segmento}</p>
                  </div>
                </div>
                <p className="mt-3.5 text-sm leading-relaxed text-slate-400">
                  {c.descricao}
                </p>
                <div className="mt-3 inline-flex rounded-md bg-white/5 px-2.5 py-1 text-xs text-slate-400">
                  {c.sistema}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
