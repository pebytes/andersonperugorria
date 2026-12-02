import { Reveal } from './Reveal'
import { PROCESSO, STACK } from '../data/site'

export function Trabalho() {
  return (
    <section id="trabalho" className="relative scroll-mt-20 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Como eu trabalho
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Da necessidade à solução — de forma clara e previsível
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PROCESSO.map((p, idx) => (
            <Reveal key={p.passo} delay={idx * 0.08}>
              <div className="relative h-full rounded-2xl border border-white/10 bg-[#0d0f16] p-6">
                <div className="font-mono text-3xl font-bold text-white/15">
                  {p.passo}
                </div>
                <h3 className="mt-3 text-lg font-bold text-white">
                  {p.titulo}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {p.descricao}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14" delay={0.1}>
          <div className="rounded-2xl border border-white/10 bg-[#0d0f16] p-8">
            <h3 className="text-lg font-bold text-white">
              Stack que uso em todos os projetos
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Escolho tecnologias com propósito: performance, segurança e uma
              manutenção simples a longo prazo.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {STACK.map((t) => (
                <span
                  key={t}
                  className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-slate-300 transition-colors hover:border-emerald-500/30 hover:text-emerald-300"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
