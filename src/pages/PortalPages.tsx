import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  ChevronRight,
  CircleHelp,
  Clock3,
  LockKeyhole,
  LogOut,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Logo } from '../components/Brand'
import { sectorFromSlug, sectors, type Sector } from '../data/sectors'
import { supabase, supabaseConfigured } from '../lib/supabase'

type AccessContextValue = {
  userId: string
  userName: string
  organizationId: string
  graceEndsAt: string | null
}

const AccessContext = createContext<AccessContextValue | null>(null)

function SetupNotice({ title = 'Backend ainda não conectado', children }: { title?: string; children: ReactNode }) {
  return <div className="setup-notice"><span><ShieldCheck size={19} /></span><div><b>{title}</b><p>{children}</p></div></div>
}

function useAccess() {
  const value = useContext(AccessContext)
  if (!value) throw new Error('useAccess precisa estar dentro do RequireAccess')
  return value
}

export function RequireAccess({ children }: { children: ReactNode }) {
  const [state, setState] = useState<'loading' | 'setup' | 'login' | 'company' | 'billing' | 'blocked' | 'closed' | 'active'>('loading')
  const [context, setContext] = useState<AccessContextValue | null>(null)

  useEffect(() => {
    let cancelled = false
    async function check() {
      if (!supabase || !supabaseConfigured) { if (!cancelled) setState('setup'); return }
      const { data: auth, error: authError } = await supabase.auth.getUser()
      if (authError || !auth.user) { if (!cancelled) setState('login'); return }

      const { data: membership, error: membershipError } = await supabase
        .from('organization_memberships')
        .select('organization_id')
        .eq('user_id', auth.user.id)
        .limit(1)
        .maybeSingle()
      if (membershipError) { if (!cancelled) setState('setup'); return }
      if (!membership) { if (!cancelled) setState('company'); return }

      const { data: accessRows, error: accessError } = await supabase.rpc('get_organization_access_state', {
        p_organization_id: membership.organization_id,
      })
      if (accessError) { if (!cancelled) setState('setup'); return }
      const accessState = Array.isArray(accessRows) ? accessRows[0] : accessRows
      if (accessState?.organization_status === 'blocked') { if (!cancelled) setState('blocked'); return }
      if (accessState?.organization_status === 'cancelled') { if (!cancelled) setState('closed'); return }
      if (!accessState?.subscription_status) { if (!cancelled) setState('billing'); return }

      if (!cancelled) {
        if (accessState.access_allowed) {
          const graceDate = accessState.subscription_status === 'past_due' ? accessState.grace_period_ends_at : null
          setContext({
            userId: auth.user.id,
            userName: String(auth.user.user_metadata?.full_name ?? auth.user.email ?? 'Sua conta'),
            organizationId: membership.organization_id,
            graceEndsAt: graceDate ? String(graceDate) : null,
          })
          setState('active')
        } else setState('billing')
      }
    }
    void check()
    return () => { cancelled = true }
  }, [])

  if (state === 'loading') return <div className="loading-screen"><span className="spinner" /> Verificando conta e assinatura…</div>
  if (state === 'login') return <Navigate to="/login" replace />
  if (state === 'company') return <Navigate to="/cadastro/empresa" replace />
  if (state === 'billing') return <Navigate to="/assinatura" replace />
  if (state === 'blocked' || state === 'closed') return <main className="portal-page"><PortalTopbar /><div className="container portal-content"><SetupNotice title={state === 'blocked' ? 'Conta temporariamente bloqueada' : 'Conta encerrada'}>{state === 'blocked' ? 'O acesso foi suspenso por um administrador PeBytes. Se acredita que isso é um engano, fale com o responsável pela conta ou com o suporte.' : 'Esta empresa está encerrada. Entre em contato com o responsável pela conta para obter orientações.'}</SetupNotice><Link className="text-link" to="/login">Voltar ao login <ArrowRight size={15} /></Link></div></main>
  if (state === 'setup') return <main className="portal-page"><PortalTopbar /><div className="container portal-content"><SetupNotice>Configure as Edge Functions, migrations e variáveis de ambiente no projeto PeBytes para habilitar o acesso real. Nenhum acesso é simulado nesta prévia.</SetupNotice><Link className="text-link" to="/">Voltar ao site <ArrowRight size={15} /></Link></div></main>
  if (!context) return <div className="loading-screen">Verificando autorização…</div>
  return <AccessContext.Provider value={context}>{children}</AccessContext.Provider>
}

function PortalTopbar({ userName }: { userName?: string }) {
  const isSignedIn = Boolean(userName)
  async function signOut() {
    await supabase?.auth.signOut()
    window.location.assign('/login')
  }
  return <header className="portal-topbar"><Logo /><div className="portal-top-actions">{userName && <span className="portal-user"><span className="user-avatar">{userName.trim().slice(0, 1).toUpperCase()}</span><span>{userName}</span></span>}{isSignedIn && <button className="icon-link" type="button" onClick={signOut} aria-label="Sair"><LogOut size={16} /><span>Sair</span></button>}</div></header>
}

function GraceBanner({ endsAt }: { endsAt: string | null }) {
  if (!endsAt) return null
  const date = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long' }).format(new Date(endsAt))
  return <div className="grace-banner"><Clock3 size={16} /><span>Pagamento em análise. A tolerância aprovada vai até <b>{date}</b>; regularize a assinatura para evitar a interrupção.</span><Link to="/assinatura">Ver cobrança</Link></div>
}

export function CustomerHubPage() {
  const access = useAccess()
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [selecting, setSelecting] = useState<string | null>(null)

  async function chooseSector(sector: Sector) {
    if (!supabase) return
    setMessage('')
    setSelecting(sector.key)
    const { error } = await supabase.rpc('set_last_active_sector', {
      p_organization_id: access.organizationId,
      p_sector: sector.key,
    })
    setSelecting(null)
    if (error) {
      setMessage('Não foi possível registrar a escolha do setor. Tente novamente ou fale com o suporte.')
      return
    }
    navigate(`/app/${sector.slug}`)
  }

  return <main className="portal-page"><PortalTopbar userName={access.userName} /><div className="container portal-content">
    <GraceBanner endsAt={access.graceEndsAt} />
    <div className="portal-heading"><span className="eyebrow">CENTRAL PEBytes</span><h1>Onde você quer entrar?</h1><p>Escolha o setor de trabalho da sua empresa.</p></div>
    {message && <div className="form-message">{message}</div>}
    <div className="hub-grid">{sectors.map((sector) => { const Icon = sector.icon; return <button key={sector.key} type="button" className={`hub-card ${sector.color}`} onClick={() => void chooseSector(sector)} disabled={selecting !== null}><span className="hub-icon"><Icon size={21} /></span><span className="hub-copy"><b>{sector.name}</b><small>{sector.description}</small><span className="hub-action">{selecting === sector.key ? 'Abrindo…' : 'Entrar nesta área'} <ArrowRight size={14} /></span></span><ChevronRight className="hub-chevron" size={17} /></button> })}</div>
    <div className="portal-security"><ShieldCheck size={16} /><span>O acesso aos dados depende das permissões da sua empresa e do status da assinatura.</span></div>
  </div></main>
}

export function DemoHubPage() {
  const [selected, setSelected] = useState<Sector | null>(null)
  if (selected) return <SectorPreview sector={selected} onBack={() => setSelected(null)} demo />
  return <main className="portal-page"><PortalTopbar /><div className="container portal-content"><div className="preview-callout"><Sparkles size={15} /><span>Prévia visual — sem conta conectada e sem dados reais</span></div><div className="portal-heading"><span className="eyebrow">CENTRAL PEBytes</span><h1>Onde você quer entrar?</h1><p>Escolha um setor para visualizar a organização dos menus planejados.</p></div><div className="hub-grid">{sectors.map((sector) => { const Icon = sector.icon; return <button className={`hub-card ${sector.color}`} key={sector.key} onClick={() => setSelected(sector)}><span className="hub-icon"><Icon size={21} /></span><span className="hub-copy"><b>{sector.name}</b><small>{sector.description}</small><span className="hub-action">Ver prévia <ArrowRight size={14} /></span></span><ChevronRight className="hub-chevron" size={17} /></button> })}</div><div className="portal-security"><ShieldCheck size={16} /><span>A prévia não carrega dados de outros sistemas nem cria registros de demonstração.</span></div></div></main>
}

function SectorPreview({ sector, onBack, demo = false }: { sector: Sector; onBack: () => void; demo?: boolean }) {
  const [openModule, setOpenModule] = useState<string | null>(null)
  const Icon = sector.icon
  return <main className="portal-page"><header className="portal-topbar"><Logo /><button className="icon-link" type="button" onClick={onBack}><ArrowLeft size={15} /> Todos os setores</button></header><div className="container workspace-content">
    {demo && <div className="preview-callout"><Sparkles size={15} /><span>Demonstração visual • módulos não conectados</span></div>}
    <div className="workspace-heading"><span className={`workspace-icon ${sector.color}`}><Icon size={22} /></span><div><span className="eyebrow">ÁREA DE TRABALHO</span><h1>{sector.name}</h1><p>{sector.description}</p></div></div>
    <div className="workspace-subhead"><div><b>Módulos do setor</b><small>Escopo planejado — em migração e validação</small></div><span className="planned-badge">EM CONSTRUÇÃO</span></div>
    <div className="module-grid">{sector.modules.map((module) => { const ModuleIcon = module.icon; return <button className="module-card" type="button" key={module.name} onClick={() => setOpenModule(openModule === module.name ? null : module.name)} aria-expanded={openModule === module.name}><span className={`module-icon ${sector.color}`}><ModuleIcon size={18} /></span><span className="module-copy"><b>{module.name}</b><small>{module.description}</small></span><ArrowUpRight className="module-arrow" size={15} /></button> })}</div>
    {openModule && <div className="module-detail"><CircleHelp size={17} /><div><b>{openModule}</b><p>Este módulo ainda não está conectado. A migração das funcionalidades existentes será feita por etapas, preservando os projetos de origem.</p></div></div>}
    <div className="workspace-note"><ShieldCheck size={17} /><span>Esta tela mostra apenas a organização planejada do setor. Ainda não há cadastros, vendas, ordens ou arquivos reais conectados.</span></div>
  </div></main>
}

export function SectorRoutePage() {
  const { sector: slug } = useParams()
  const sector = sectorFromSlug(slug)
  if (!sector) return <Navigate to="/app" replace />
  return <RequireAccess><RealSectorPage sector={sector} /></RequireAccess>
}

function RealSectorPage({ sector }: { sector: Sector }) {
  const navigate = useNavigate()
  const access = useAccess()
  async function recordAndReturn() {
    if (supabase) await supabase.rpc('set_last_active_sector', { p_organization_id: access.organizationId, p_sector: sector.key })
    navigate('/app')
  }
  const Icon = sector.icon
  return <main className="portal-page"><PortalTopbar userName={access.userName} /><div className="container workspace-content"><GraceBanner endsAt={access.graceEndsAt} /><div className="workspace-back"><button className="icon-link" onClick={() => void recordAndReturn()}><ArrowLeft size={15} /> Todos os setores</button></div><div className="workspace-heading"><span className={`workspace-icon ${sector.color}`}><Icon size={22} /></span><div><span className="eyebrow">ÁREA DE TRABALHO</span><h1>{sector.name}</h1><p>{sector.description}</p></div></div><div className="workspace-live-notice"><BadgeCheck size={17} /><span>Conta autenticada. Os módulos de negócio estão em migração; esta etapa não grava cadastros ou movimentações.</span></div><div className="workspace-subhead"><div><b>Módulos do setor</b><small>Escopo planejado — em migração e validação</small></div><span className="planned-badge">EM CONSTRUÇÃO</span></div><div className="module-grid">{sector.modules.map((module) => { const ModuleIcon = module.icon; return <div className="module-card static" key={module.name}><span className={`module-icon ${sector.color}`}><ModuleIcon size={18} /></span><span className="module-copy"><b>{module.name}</b><small>{module.description}</small></span><span className="module-status">Planejado</span></div> })}</div></div></main>
}

type AccountRow = {
  organization_id: string
  company_name: string
  preferred_sector: string | null
  organization_status: string
  subscription_status: string
  amount: number
  last_paid_at: string | null
  grace_period_ends_at: string | null
  created_at: string
}

export function AdminPage() {
  const [state, setState] = useState<'loading' | 'setup' | 'login' | 'denied' | 'ready' | 'error'>('loading')
  const [accounts, setAccounts] = useState<AccountRow[]>([])
  const [message, setMessage] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  async function loadAccounts() {
    setMessage('')
    if (!supabase) { setState('setup'); return }
    const { data: auth } = await supabase.auth.getUser()
    if (!auth.user) { setState('login'); return }
    const { data: allowed, error: roleError } = await supabase.rpc('is_pebytes_superadmin')
    if (roleError) { setState('setup'); return }
    if (!allowed) { setState('denied'); return }
    const { data, error } = await supabase.functions.invoke('admin-overview')
    if (error) { setState('error'); setMessage('A função administrativa ainda não está disponível.'); return }
    setAccounts(Array.isArray(data?.accounts) ? data.accounts : [])
    setState('ready')
  }

  useEffect(() => { void loadAccounts() }, [])

  async function updateStatus(organizationId: string, nextStatus: 'active' | 'blocked') {
    if (!supabase) return
    setBusyId(organizationId)
    const { data, error } = await supabase.functions.invoke('admin-set-organization-status', { body: { organization_id: organizationId, status: nextStatus } })
    setBusyId(null)
    if (error || !data?.success) { setMessage('Não foi possível salvar a alteração. Verifique a função administrativa.'); return }
    await loadAccounts()
  }

  function formatDate(date: string | null) {
    if (!date) return '—'
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date))
  }

  return <main className="portal-page"><header className="portal-topbar"><Logo /><div className="portal-top-actions"><span className="admin-privacy"><LockKeyhole size={13} /> Acesso restrito</span><Link className="icon-link" to="/">Site PeBytes</Link></div></header><div className="container admin-content">
    <div className="admin-heading"><div><span className="eyebrow">SUPERADMINISTRADOR</span><h1>Painel de controle</h1><p>Contas e assinaturas PeBytes. Dados pessoais não são exibidos nesta listagem.</p></div><span className="admin-shield"><ShieldCheck size={15} /> Área privada</span></div>
    {state === 'loading' && <div className="loading-screen inline-loading"><span className="spinner" /> Verificando permissão…</div>}
    {state === 'setup' && <SetupNotice>O Supabase ou a função administrativa ainda não está configurado. Nenhum dado de demonstração será exibido.</SetupNotice>}
    {state === 'login' && <SetupNotice title="Acesso necessário">Entre com sua conta PeBytes. O painel exige que o usuário tenha sido provisionado como superadministrador no backend.</SetupNotice>}
    {state === 'denied' && <SetupNotice title="Acesso negado">Esta conta não está autorizada para o painel de superadmin.</SetupNotice>}
    {state === 'error' && <SetupNotice title="Não foi possível carregar o painel">{message}</SetupNotice>}
    {message && state === 'ready' && <div className="form-message admin-message">{message}</div>}
    {state === 'ready' && <>
      <div className="admin-summary"><div><span>CONTAS</span><b>{accounts.length}</b><small>Empresas cadastradas</small></div><div><span>ASSINATURAS ATIVAS</span><b>{accounts.filter((row) => row.organization_status === 'active' && row.subscription_status === 'authorized' && Boolean(row.last_paid_at) || row.organization_status === 'active' && row.subscription_status === 'past_due' && Boolean(row.last_paid_at) && Boolean(row.grace_period_ends_at) && new Date(String(row.grace_period_ends_at)).getTime() > Date.now()).length}</b><small>Após confirmação de pagamento</small></div><div><span>PLANO MENSAL</span><b>R$ 49,90</b><small>Todos os setores previstos</small></div></div>
      {accounts.length === 0 ? <div className="empty-state"><Users size={20} /><b>Nenhuma empresa cadastrada</b><span>Contas reais aparecerão após o backend ser conectado.</span></div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Empresa</th><th>Setor</th><th>Assinatura</th><th>Último pagamento</th><th>Criada</th><th>Ação</th></tr></thead><tbody>{accounts.map((row) => <tr key={row.organization_id}><td><b>{row.company_name}</b><small>{row.organization_id.slice(0, 8)}…</small></td><td>{row.preferred_sector ?? '—'}</td><td><span className={`status-pill ${row.subscription_status}`}>{row.subscription_status}</span></td><td>{formatDate(row.last_paid_at)}{row.grace_period_ends_at && <small>tolerância até {formatDate(row.grace_period_ends_at)}</small>}</td><td>{formatDate(row.created_at)}</td><td><button className="table-action" disabled={busyId === row.organization_id} onClick={() => void updateStatus(row.organization_id, row.organization_status === 'blocked' ? 'active' : 'blocked')}>{busyId === row.organization_id ? 'Salvando…' : row.organization_status === 'blocked' ? 'Desbloquear' : 'Bloquear'}</button></td></tr>)}</tbody></table></div>}
      <button className="refresh-button" onClick={() => void loadAccounts()}>Atualizar lista <ArrowRight size={14} /></button>
    </>}
    <div className="admin-footnote"><ShieldCheck size={15} /> CPF/CNPJ, endereço, e-mail e dados de pagamento não são incluídos neste painel.</div>
  </div></main>
}
