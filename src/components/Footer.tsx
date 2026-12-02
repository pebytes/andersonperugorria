import { MessageCircle } from 'lucide-react'
import { SITE } from '../data/site'
import { GithubIcon, InstagramIcon, LinkedinIcon } from './BrandIcons'

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#08090d] py-12">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row md:items-start">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center gap-2.5 md:justify-start">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 font-mono text-sm font-bold text-black">
                {SITE.monograma}
              </span>
              <span className="text-sm font-semibold text-white">
                {SITE.nome}
              </span>
            </div>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-500">
              {SITE.titulo}. Sistemas web que fazem o seu negócio funcionar —
              de lojas online a gestão completa.
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 md:items-end">
            <div className="flex gap-2">
              <a
                href={`${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappMsg)}`}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="rounded-lg border border-white/10 bg-white/5 p-2.5 text-slate-400 transition-colors hover:border-emerald-500/30 hover:text-emerald-300"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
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
            <p className="text-xs text-slate-500">{SITE.local}</p>
          </div>
        </div>

        <div className="mt-8 border-t border-white/5 pt-6 text-center">
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} {SITE.nome} · Desenvolvido com React,
            TypeScript e Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  )
}
