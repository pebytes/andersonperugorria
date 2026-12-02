import { Code2, Layers, PenTool } from 'lucide-react'
import { Reveal } from './Reveal'
import { SITE } from '../data/site'

const CAPACIDADES = [
  {
    icone: Code2,
    titulo: 'Desenvolvimento web',
    descricao:
      'Front-end, back-end e banco de dados. Sistemas que nascem funcionais, responsivos e escaláveis.',
  },
  {
    icone: Layers,
    titulo: 'Arquitetura de sistemas',
    descricao:
      'Estruturo a solução inteira — dados, integração e fluxos — para que o sistema sustente o crescimento da empresa.',
  },
  {
    icone: PenTool,
    titulo: 'Interface e design visual',
    descricao:
      'Conhecimento em design gráfico (CorelDRAW e Illustrator) aplicado a interfaces limpas e materiais visuais consistentes.',
  },
]

export function Sobre() {
  return (
    <section
      id="sobre"
      className="relative scroll-mt-20 bg-[#0a0c12] py-24"
    >
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Foto / avatar */}
          <Reveal>
            <div className="relative mx-auto max-w-xs">
              <div className="absolute -inset-3 rounded-3xl bg-gradient-to-br from-emerald-500/30 to-cyan-500/20 blur-2xl" />
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f16]">
                {/* Avatar com monograma — troque pela sua foto em src/assets/photo.jpg */}
                <div className="flex aspect-[4/5] w-full items-center justify-center bg-gradient-to-br from-emerald-500/10 to-cyan-500/10">
                  <div className="flex h-28 w-28 items-center justify-center rounded-full border border-white/10 bg-[#08090d] font-mono text-5xl font-bold text-gradient">
                    {SITE.monograma}
                  </div>
                </div>
                <div className="p-4 text-center">
                  <div className="text-lg font-bold text-white">
                    {SITE.nome}
                  </div>
                  <div className="text-sm text-slate-400">{SITE.titulo}</div>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Sobre mim
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Código, design e visão de negócio — no mesmo projeto
            </h2>
            <div className="mt-5 space-y-4 text-slate-400">
              <p>
                Há mais de 6 anos transformo ideias e processos em aplicações
                web rápidas, bonitas e fáceis de usar. Meu trabalho une
                desenvolvimento front-end, estrutura de banco de dados e
                integrações inteligentes.
              </p>
              <p>
                Não entrego apenas código: entendo a rotina de cada negócio e
                construo sistemas que simplificam o dia a dia, organizam dados
                e melhoram a experiência de empresas e clientes.
              </p>
              <p>
                Tenho clientes com sistemas em produção — de lojas online a
                gestão completa de gráficas e assistências técnicas. Já criei
                sistemas que uso e revendo, e também faço soluções totalmente
                sob medida.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {CAPACIDADES.map((c) => (
                <div
                  key={c.titulo}
                  className="rounded-xl border border-white/10 bg-[#0d0f16] p-5"
                >
                  <c.icone className="h-5 w-5 text-emerald-400" />
                  <h3 className="mt-3 text-sm font-bold text-white">
                    {c.titulo}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    {c.descricao}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
