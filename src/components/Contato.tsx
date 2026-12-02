import { useState } from 'react'
import { CheckCircle2, Loader2, MessageCircle, Send } from 'lucide-react'
import { Reveal } from './Reveal'
import { SISTEMAS, SITE } from '../data/site'
import { SUPABASE_CONFIGURED, supabase } from '../lib/supabase'

export function Contato() {
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const dados = {
      nome: String(fd.get('nome') ?? ''),
      email: String(fd.get('email') ?? ''),
      sistema: String(fd.get('sistema') ?? ''),
      mensagem: String(fd.get('mensagem') ?? ''),
    }
    setEnviando(true)
    setErro(null)

    try {
      if (supabase) {
        const { error } = await supabase.from('contatos').insert(dados)
        if (error) throw error
      } else {
        // Sem Supabase configurado: abre o WhatsApp com a mensagem preenchida.
        window.open(
          `${SITE.whatsapp}?text=${encodeURIComponent(
            `Olá, Anderson! ${dados.mensagem}`,
          )}`,
          '_blank',
          'noopener',
        )
      }
      setEnviado(true)
    } catch {
      setErro('Não consegui enviar agora. Tente pelo WhatsApp ao lado.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section
      id="contato"
      className="relative scroll-mt-20 bg-radial-fade bg-grid py-24"
    >
      <div className="mx-auto max-w-6xl px-5">
        <Reveal className="rounded-3xl border border-white/10 bg-[#0d0f16] p-8 sm:p-12">
          <div className="grid gap-10 lg:grid-cols-2">
            {/* Lado esquerdo */}
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Vamos criar algo juntos?
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Seu próximo sistema começa com uma conversa
              </h2>
              <p className="mt-4 text-slate-400">
                Conte o que sua empresa precisa — seja um sistema pronto de
                minha lista ou algo sob medida. Eu respondo rápido.
              </p>

              <div className="mt-8 flex flex-col gap-4">
                <a
                  href={`${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappMsg)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 transition-colors hover:bg-emerald-500/15"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-black">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-xs text-slate-400">
                      WhatsApp
                    </span>
                    <span className="block font-semibold text-white">
                      {SITE.telefone}
                    </span>
                  </span>
                </a>
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <span className="block text-xs text-slate-400">E-mail</span>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="font-semibold text-white hover:text-emerald-300"
                  >
                    {SITE.email}
                  </a>
                  <span className="mt-2 block text-xs text-slate-500">
                    {SITE.local}
                  </span>
                </div>
              </div>
            </div>

            {/* Formulário */}
            <div className="rounded-2xl border border-white/10 bg-[#0a0c12] p-6 sm:p-7">
              {enviado ? (
                <div className="flex h-full min-h-[20rem] flex-col items-center justify-center text-center">
                  <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                  <h3 className="mt-4 text-lg font-bold text-white">
                    Mensagem enviada!
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Vou responder o mais rápido possível pelo WhatsApp.
                  </p>
                </div>
              ) : (
                <form onSubmit={enviar} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-medium text-slate-400">
                        Nome
                      </span>
                      <input
                        name="nome"
                        required
                        placeholder="Seu nome"
                        className="w-full rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-medium text-slate-400">
                        E-mail
                      </span>
                      <input
                        name="email"
                        required
                        type="email"
                        placeholder="voce@empresa.com"
                        className="w-full rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-slate-400">
                      Sistema de interesse
                    </span>
                    <select
                      name="sistema"
                      className="w-full rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                    >
                      <option className="bg-[#0d0f16]">
                        Não sei ainda — quero conversar
                      </option>
                      {SISTEMAS.map((s) => (
                        <option key={s.slug} className="bg-[#0d0f16]">
                          {s.nome}
                        </option>
                      ))}
                      <option className="bg-[#0d0f16]">
                        Sistema sob medida
                      </option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-slate-400">
                      Mensagem
                    </span>
                    <textarea
                      name="mensagem"
                      required
                      rows={4}
                      placeholder="Conte sobre seu negócio e o que precisa..."
                      className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                    />
                  </label>

                  {erro && (
                    <p className="text-xs text-red-400">{erro}</p>
                  )}

                  {!SUPABASE_CONFIGURED && (
                    <p className="text-[11px] text-slate-500">
                      Configurando o Supabase, o formulário grava as
                      mensagens. Sem ele, o contato é redirecionado para o
                      WhatsApp.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={enviando}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-emerald-400 disabled:opacity-60"
                  >
                    {enviando ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Enviar mensagem
                  </button>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
