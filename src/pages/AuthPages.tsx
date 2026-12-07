import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowRight, Check, ChevronLeft, CreditCard, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '../components/Brand'
import { sectors } from '../data/sectors'
import { supabase, supabaseConfigured } from '../lib/supabase'

type AuthFrameProps = {
  title: string
  description: string
  sideTitle: string
  sideDescription: string
  children: ReactNode
}

function AuthFrame({ title, description, sideTitle, sideDescription, children }: AuthFrameProps) {
  return (
    <div className="auth-layout">
      <aside className="auth-visual">
        <Logo />
        <div className="auth-visual-copy"><span className="eyebrow">PEBytes • GESTÃO POR SETOR</span><h2>{sideTitle}</h2><p>{sideDescription}</p>
          <div className="auth-sector-list">{sectors.map((sector) => { const Icon = sector.icon; return <div key={sector.key}><Icon size={15} /><span>{sector.name}</span></div> })}</div>
        </div>
        <span className="auth-bottom-note">Base PeBytes em construção • sem dados de negócio de demonstração</span>
      </aside>
      <main className="auth-main">
        <div className="auth-mobile-brand"><Logo /></div>
        <div className="auth-card"><Link className="back-link" to="/"><ChevronLeft size={15} /> Voltar ao site</Link>
          <div className="auth-title"><span className="auth-title-icon"><LockKeyhole size={18} /></span><h1>{title}</h1><p>{description}</p></div>
          {children}
        </div>
      </main>
    </div>
  )
}

function FormMessage({ children }: { children: ReactNode }) {
  return <div className="form-message" role="status">{children}</div>
}

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    if (!supabase || !supabaseConfigured) {
      setMessage('O acesso real ainda não está conectado. Esta prévia não armazena seu e-mail nem sua senha.')
      return
    }
    setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) {
      setMessage('Não foi possível entrar. Confira seus dados e, se necessário, use a recuperação de senha.')
      return
    }
    navigate('/app', { replace: true })
  }

  async function resetPassword() {
    setMessage('')
    if (!supabase || !email.trim()) {
      setMessage('Informe seu e-mail. A recuperação só ficará disponível quando o Supabase estiver conectado.')
      return
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/login` })
    setMessage(error ? 'Não foi possível iniciar a recuperação agora.' : 'Se o e-mail estiver cadastrado, o link de recuperação será enviado.')
  }

  return (
    <AuthFrame title="Acesse sua conta" description="Entre para continuar na central PeBytes." sideTitle="Bom ter você de volta." sideDescription="Acesse a empresa e escolha o setor que deseja usar.">
      <form className="auth-form" onSubmit={submit}>
        <label>E-mail<input type="email" autoComplete="email" placeholder="voce@empresa.com.br" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label>Senha<input type="password" autoComplete="current-password" placeholder="Sua senha" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        <button className="forgot-link" type="button" onClick={resetPassword}>Esqueci minha senha</button>
        {message && <FormMessage>{message}</FormMessage>}
        <button className="button button-primary button-wide" type="submit" disabled={busy}>{busy ? 'Entrando…' : 'Entrar no PeBytes'} <ArrowRight size={16} /></button>
      </form>
      <div className="auth-switch">Ainda não tem conta? <Link to="/cadastro">Criar conta</Link></div>
    </AuthFrame>
  )
}

export function RegisterPage() {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    if (!accepted) { setMessage('Leia e aceite os termos de uso e a política de privacidade para continuar.'); return }
    if (password.length < 8) { setMessage('A senha deve ter pelo menos 8 caracteres.'); return }
    if (password !== confirmPassword) { setMessage('As senhas não coincidem.'); return }
    if (!supabase || !supabaseConfigured) {
      setMessage('O cadastro real ainda não está conectado. Esta prévia não envia nem armazena seus dados.')
      return
    }

    setBusy(true)
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    })
    setBusy(false)
    if (error) {
      setMessage('Não foi possível criar a conta. Confira os dados ou tente entrar se já possui cadastro.')
      return
    }
    if (data.session) {
      navigate('/cadastro/empresa', { replace: true })
    } else {
      setMessage('Conta iniciada. Confirme seu e-mail pelo link enviado; depois, entre para cadastrar a empresa.')
    }
  }

  return (
    <AuthFrame title="Crie sua conta PeBytes" description="Comece com os dados necessários para o acesso." sideTitle="Sua empresa, seu espaço." sideDescription="A base do produto começa vazia, com contas e dados separados por empresa.">
      <form className="auth-form" onSubmit={submit}>
        <label>Nome completo<input autoComplete="name" placeholder="Seu nome" value={fullName} onChange={(event) => setFullName(event.target.value)} required /></label>
        <label>E-mail<input type="email" autoComplete="email" placeholder="voce@empresa.com.br" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label>Senha<input type="password" autoComplete="new-password" placeholder="Mínimo de 8 caracteres" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        <label>Confirme sua senha<input type="password" autoComplete="new-password" placeholder="Repita a senha" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /></label>
        <label className="terms-check"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} /><span>Li e aceito os <Link to="/termos">termos</Link> e a <Link to="/privacidade">política de privacidade</Link>.</span></label>
        {message && <FormMessage>{message}</FormMessage>}
        <button className="button button-primary button-wide" type="submit" disabled={busy}>{busy ? 'Criando conta…' : 'Continuar'} <ArrowRight size={16} /></button>
      </form>
      <div className="auth-switch">Já tem conta? <Link to="/login">Acessar sistema</Link></div>
      <div className="privacy-mini"><ShieldCheck size={14} /> Não coletamos CPF, endereço ou data de nascimento nesta etapa.</div>
    </AuthFrame>
  )
}

export function CompanySetupPage() {
  const navigate = useNavigate()
  const [companyName, setCompanyName] = useState('')
  const [message, setMessage] = useState('')
  const [organizationId, setOrganizationId] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    async function verifySession() {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (active && !data.user) navigate('/login', { replace: true })
    }
    void verifySession()
    return () => { active = false }
  }, [navigate])

  async function beginCheckout(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    setMessage('')
    if (!supabase || !supabaseConfigured) {
      setMessage('O projeto Supabase ainda não está conectado. Nenhum cadastro foi enviado.')
      return
    }
    setBusy(true)
    const { data: auth, error: authError } = await supabase.auth.getUser()
    if (authError || !auth.user) {
      setBusy(false)
      navigate('/login', { replace: true })
      return
    }

    let id = organizationId
    if (!id) {
      const { data: created, error } = await supabase.rpc('create_organization_for_current_user', {
        p_name: companyName.trim(),
        p_full_name: String(auth.user.user_metadata?.full_name ?? ''),
      })
      const result = Array.isArray(created) ? created[0] : created
      if (error || !result?.organization_id) {
        setBusy(false)
        setMessage('Não foi possível preparar a empresa. Confira se as migrations PeBytes foram aplicadas no projeto.')
        return
      }
      id = String(result.organization_id)
      setOrganizationId(id)
    }

    const { data: checkout, error: checkoutError } = await supabase.functions.invoke('create-subscription-checkout', {
      body: { organization_id: id },
    })
    setBusy(false)
    if (checkoutError || !checkout?.checkout_url) {
      setMessage('A empresa está registrada como pendente, mas o checkout não está disponível. Nenhum acesso foi liberado. Você poderá tentar novamente quando a cobrança estiver configurada.')
      return
    }
    try {
      const checkoutUrl = new URL(checkout.checkout_url)
      const validDomain = checkoutUrl.protocol === 'https:' && (
        checkoutUrl.hostname === 'mercadopago.com.br' || checkoutUrl.hostname.endsWith('.mercadopago.com.br') ||
        checkoutUrl.hostname === 'mercadopago.com' || checkoutUrl.hostname.endsWith('.mercadopago.com') ||
        checkoutUrl.hostname === 'mpago.la'
      )
      if (!validDomain) throw new Error('invalid_checkout_domain')
      window.location.assign(checkoutUrl.toString())
    } catch {
      setMessage('O servidor retornou um link de checkout inválido. O acesso continua pendente; fale com o suporte PeBytes.')
    }
  }

  return (
    <AuthFrame title="Cadastre sua empresa" description="O ambiente começa vazio e privado para a sua empresa." sideTitle="Um espaço só seu." sideDescription="Nenhum cadastro ou dado de negócio dos sistemas antigos será copiado para esta conta.">
      <form className="auth-form" onSubmit={beginCheckout}>
        <label>Nome da empresa<input autoComplete="organization" placeholder="Ex.: Minha Empresa" value={companyName} onChange={(event) => setCompanyName(event.target.value)} required minLength={2} /></label>
        <div className="price-summary"><span>Plano mensal proposto</span><b>R$ 49,90 <small>/ mês</small></b></div>
        <div className="safe-note"><ShieldCheck size={15} /> A assinatura será criada no servidor. O acesso só será liberado após confirmação do pagamento.</div>
        {message && <FormMessage>{message}</FormMessage>}
        <button className="button button-primary button-wide" type="submit" disabled={busy}>{busy ? 'Preparando…' : organizationId ? 'Tentar abrir checkout' : 'Criar empresa e continuar'} <ArrowRight size={16} /></button>
      </form>
      <div className="privacy-mini"><Check size={14} /> Sem cobrança ativa nesta prévia.</div>
    </AuthFrame>
  )
}

async function startCheckoutForCurrentOwner() {
  if (!supabase) return { error: 'not_configured' as const }
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return { error: 'not_signed_in' as const }
  const { data: membership, error: membershipError } = await supabase
    .from('organization_memberships')
    .select('organization_id')
    .eq('user_id', auth.user.id)
    .eq('role', 'owner')
    .limit(1)
    .maybeSingle()
  if (membershipError || !membership) return { error: 'company_missing' as const }
  const { data, error } = await supabase.functions.invoke('create-subscription-checkout', {
    body: { organization_id: membership.organization_id },
  })
  if (error || !data?.checkout_url) return { error: 'checkout_unavailable' as const }
  return { url: String(data.checkout_url) }
}

export function SubscriptionPage() {
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function continueToPayment() {
    setBusy(true)
    setMessage('')
    const result = await startCheckoutForCurrentOwner()
    setBusy(false)
    if ('error' in result) {
      if (result.error === 'not_signed_in') { navigate('/login'); return }
      if (result.error === 'company_missing') { navigate('/cadastro/empresa'); return }
      setMessage(result.error === 'not_configured' ? 'O checkout real ainda não está conectado.' : 'Não foi possível abrir a cobrança. O acesso permanece pendente.')
      return
    }
    try {
      const url = new URL(result.url)
      if (url.protocol !== 'https:' || !/(^|\.)mercadopago\.com(\.br)?$/.test(url.hostname) && url.hostname !== 'mpago.la') throw new Error()
      window.location.assign(url.toString())
    } catch {
      setMessage('O servidor retornou um link de pagamento inválido. O acesso não foi liberado.')
    }
  }

  return (
    <AuthFrame title="Ative sua assinatura" description="A conta ainda não tem uma assinatura confirmada." sideTitle="A confirmação é segura." sideDescription="O status é verificado no backend. Voltar do checkout não libera acesso por si só.">
      <div className="subscription-card"><span><CreditCard size={19} /></span><div><b>Plano PeBytes</b><small>R$ 49,90 por mês • todos os setores previstos</small></div><strong>Pendente</strong></div>
      <div className="safe-note"><ShieldCheck size={15} /> A confirmação chega pelo Mercado Pago e é validada no servidor.</div>
      {message && <FormMessage>{message}</FormMessage>}
      <button className="button button-primary button-wide" type="button" onClick={continueToPayment} disabled={busy}>{busy ? 'Abrindo…' : 'Continuar para pagamento'} <ArrowRight size={16} /></button>
      <div className="auth-switch"><Link to="/login">Voltar ao login</Link></div>
    </AuthFrame>
  )
}

export function PaymentReturnPage() {
  return (
    <AuthFrame title="Estamos conferindo a assinatura" description="Não envie comprovantes ou dados de cartão por esta página." sideTitle="Só mais um passo." sideDescription="O Mercado Pago notificará o PeBytes pelo servidor. A confirmação do navegador não ativa a conta.">
      <div className="subscription-card"><span><CreditCard size={19} /></span><div><b>Confirmação em andamento</b><small>O sistema consultará o status real da assinatura.</small></div></div>
      <div className="safe-note"><ShieldCheck size={15} /> Se o pagamento for aprovado, entre novamente para abrir o hub de setores.</div>
      <Link className="button button-primary button-wide" to="/app">Ver status da conta <ArrowRight size={16} /></Link>
      <div className="auth-switch"><Link to="/login">Acessar conta</Link></div>
    </AuthFrame>
  )
}
