import { ArrowDown, MessageCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { DESTAQUES, SITE } from '../data/site'
import { GithubIcon, InstagramIcon, LinkedinIcon } from './BrandIcons'

export function Hero() {
  return (
    <section
      id="topo"
      className="relative overflow-hidden bg-radial-fade bg-grid pt-36 pb-20 sm:pt-44"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#08090d]" />
      <div className="relative mx-auto max-w-6xl px-5">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="mx-auto max-w-3xl text-center"
        >
          <a
            href={`${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappMsg)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-300"
          >
            <span className="relative flex h-2 w-2">
              <span className="pulse-ring absolute inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Disponível para novos projetos
          </a>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl">
            Sistemas web que fazem o seu
            <br />
            <span className="text-gradient">negócio funcionar</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg text-slate-400">
            Eu sou {SITE.nome}. Desenvolvo sistemas prontos e sob medida —
            de lojas online a gestão completa — que já estão em produção com
            clientes reais.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#sistemas"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-black shadow-xl shadow-emerald-500/20 transition-all hover:shadow-emerald-500/40 sm:w-auto"
            >
              Ver meus sistemas
              <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
            </a>
            <a
              href={`${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappMsg)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              Falar no WhatsApp
            </a>
          </div>

          <div className="mt-8 flex items-center justify-center gap-3">
            <a
              href={SITE.links.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="rounded-lg border border-white/10 bg-white/5 p-2.5 text-slate-400 transition-colors hover:border-white/20 hover:text-white"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
            <a
              href={SITE.links.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="rounded-lg border border-white/10 bg-white/5 p-2.5 text-slate-400 transition-colors hover:border-white/20 hover:text-white"
            >
              <LinkedinIcon className="h-4 w-4" />
            </a>
            <a
              href={SITE.links.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="rounded-lg border border-white/10 bg-white/5 p-2.5 text-slate-400 transition-colors hover:border-white/20 hover:text-white"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
          </div>
        </motion.div>

        {/* Destaques */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.25 }}
          className="mx-auto mt-16 grid max-w-4xl grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/5 sm:gap-8"
        >
          {DESTAQUES.map((d) => (
            <div key={d.label} className="px-4 py-6 text-center sm:px-6">
              <div className="text-3xl font-extrabold text-gradient sm:text-4xl">
                {d.valor}
              </div>
              <div className="mt-1.5 text-xs leading-snug text-slate-400 sm:text-sm">
                {d.label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
