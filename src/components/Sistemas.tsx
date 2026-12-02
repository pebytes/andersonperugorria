import { ArrowUpRight, MessageCircle, Play } from 'lucide-react'
import { Reveal } from './Reveal'
import { SISTEMAS, SITE, type Sistema } from '../data/site'
import { ICONES } from '../lib/icons'

export function Sistemas() {
  return (
    <section id="sistemas" className="relative scroll-mt-20 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Sistemas prontos
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Sistemas que já existem.{' '}
            <span className="text-gradient">Prontos para usar.</span>
          </h2>
          <p className="mt-4 text-slate-400">
            Não começo do zero a cada cliente. Tenho sistemas já desenvolvidos
            e em produção — escolha o que encaixa no seu negócio, ou peça algo
            sob medida.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {SISTEMAS.map((s, idx) => (
            <Reveal key={s.slug} delay={idx * 0.06}>
              <SistemaCard s={s} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-12 text-center" delay={0.1}>
          <p className="text-sm text-slate-500">
            Não encontrou o que precisa?{' '}
            <a
              href={`${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappMsg)}`}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-emerald-400 underline-offset-4 hover:underline"
            >
              Conte-me a sua necessidade
            </a>{' '}
            — faço sistemas sob medida também.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

function SistemaCard({ s }: { s: Sistema }) {
  const Icon = ICONES[s.icone] ?? Play
  const temDemo = Boolean(s.demoUrl)
  const demoLabel = s.demoLabel ?? 'Abrir demonstração'

  return (
    <article className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f16] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/30 hover:shadow-2xl hover:shadow-emerald-500/5 sm:p-7">
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-500/5 blur-2xl transition-opacity duration-300 group-hover:bg-emerald-500/10" />

      <div className="relative flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
          <Icon className="h-6 w-6" />
        </div>
        {temDemo && (
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
            Ver demo
          </span>
        )}
      </div>

      <h3 className="relative mt-5 text-lg font-bold text-white">{s.nome}</h3>
      <p className="relative mt-1.5 text-sm font-medium text-slate-400">
        {s.blurb}
      </p>
      <p className="relative mt-3 text-sm leading-relaxed text-slate-500">
        {s.descricao}
      </p>

      <ul className="relative mt-4 flex flex-wrap gap-1.5">
        {s.tags.slice(0, 5).map((tag) => (
          <li
            key={tag}
            className="rounded-md bg-white/5 px-2.5 py-1 text-xs text-slate-400"
          >
            {tag}
          </li>
        ))}
      </ul>

      <div className="relative mt-5 flex flex-wrap gap-2">
        {temDemo && (
          <a
            href={s.demoUrl!}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
          >
            <Play className="h-3.5 w-3.5" />
            {demoLabel}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        )}
        <a
          href={`${SITE.whatsapp}?text=${encodeURIComponent(`Olá, Anderson! Gostaria de saber mais sobre o sistema: ${s.nome}.`)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-black transition-colors hover:bg-emerald-400"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          Consultar preço
        </a>
      </div>
    </article>
  )
}
