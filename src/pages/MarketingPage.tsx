import { useState } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  CreditCard,
  FileText,
  LockKeyhole,
  Menu,
  Package,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Footer, Logo, PreviewBanner } from '../components/Brand'
import { sectors } from '../data/sectors'

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />
        <nav className={`site-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Navegação principal">
          <a href="/#setores" onClick={() => setMenuOpen(false)}>Setores</a>
          <a href="/#recursos" onClick={() => setMenuOpen(false)}>Recursos</a>
          <a href="/#planos" onClick={() => setMenuOpen(false)}>Planos</a>
          <Link className="mobile-menu-link" to="/demo/setores" onClick={() => setMenuOpen(false)}>Ver prévia do hub</Link>
        </nav>
        <div className="header-actions">
          <Link className="button button-quiet header-login" to="/login">Acessar sistema</Link>
          <Link className="button button-primary header-signup" to="/cadastro">Criar conta <ArrowRight size={15} /></Link>
        </div>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
    </header>
  )
}

function ProductPreview() {
  return (
    <div className="product-preview" aria-label="Ilustração da central PeBytes">
      <div className="browser-bar">
        <div className="browser-dots"><i /><i /><i /></div>
        <span>Central PeBytes</span>
        <span className="browser-state"><i /> interface ilustrativa</span>
      </div>
      <div className="preview-app">
        <aside className="preview-sidebar">
          <div className="preview-brand"><Logo compact /></div>
          <span className="sidebar-caption">ÁREAS DE TRABALHO</span>
          {sectors.map((sector, index) => {
            const Icon = sector.icon
            return <div className={`preview-nav-item ${index === 0 ? 'selected' : ''}`} key={sector.key}><Icon size={14} /><span>{sector.shortName}</span></div>
          })}
          <div className="preview-side-bottom"><ShieldCheck size={14} /><span>Conta protegida</span></div>
        </aside>
        <div className="preview-content">
          <div className="preview-greeting">
            <div><span className="preview-eyebrow">SUA CENTRAL</span><h3>Qual setor você quer abrir?</h3><p>Escolha a área da sua empresa para continuar.</p></div>
            <div className="preview-avatar">PB</div>
          </div>
          <div className="preview-sector-list">
            {sectors.map((sector) => {
              const Icon = sector.icon
              return <div className={`mini-sector ${sector.color}`} key={sector.key}><span className="mini-sector-icon"><Icon size={16} /></span><b>{sector.shortName}</b><span className="mini-sector-open">Acessar <ChevronRight size={12} /></span></div>
            })}
          </div>
          <div className="preview-bottom-card">
            <div className="preview-bottom-head"><span>ROTINA ORGANIZADA</span><span>VISÃO ILUSTRATIVA</span></div>
            <div className="process-flow">
              <div><span>01</span><b>Cliente</b><small>Cadastro</small></div><ChevronRight size={14} />
              <div><span>02</span><b>Orçamento</b><small>Planejamento</small></div><ChevronRight size={14} />
              <div><span>03</span><b>Execução</b><small>Acompanhamento</small></div><ChevronRight size={14} />
              <div><span>04</span><b>Entrega</b><small>Conclusão</small></div>
            </div>
          </div>
          <div className="preview-caption">Demonstração visual — sem dados reais</div>
        </div>
      </div>
    </div>
  )
}

const faqs = [
  { question: 'O plano proposto inclui todos os setores?', answer: 'Sim. A proposta recebida para o PeBytes é um plano de R$ 49,90 por mês com acesso aos quatro setores: Comércio Físico, Assistência Técnica, Comunicação Visual e Fotografia. A contratação só deve ser habilitada depois que o fluxo de assinatura for validado.' },
  { question: 'Meus dados ficam separados dos dados de outras empresas?', answer: 'O produto está sendo estruturado para separar os dados por empresa com autorização no banco. A implementação e os testes de RLS ainda são necessários antes de usar dados reais.' },
  { question: 'Como o pagamento libera o acesso?', answer: 'O acesso foi planejado para ser liberado somente após a confirmação do status pelo backend e pelo webhook do Mercado Pago — não apenas pelo retorno do navegador.' },
  { question: 'Posso escolher outro setor depois?', answer: 'O hub do cliente foi incluído na experiência para escolher a área de trabalho. As regras de dados, troca de setor e módulos serão finalizadas durante a implementação.' },
]

export function MarketingPage() {
  const [faqOpen, setFaqOpen] = useState<number | null>(0)
  return (
    <div className="marketing-page">
      <PreviewBanner />
      <Header />
      <main>
        <section className="hero-section">
          <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-kicker"><span><Sparkles size={14} /></span> GESTÃO POR SETOR, EM UMA SÓ CENTRAL</div>
              <h1>O trabalho do dia a dia,<br /><em>mais bem organizado.</em></h1>
              <p>Uma nova plataforma PeBytes está sendo construída para conectar rotinas de comércio físico, assistência técnica, comunicação visual e fotografia.</p>
              <div className="hero-buttons">
                <Link className="button button-primary button-lg" to="/cadastro">Conhecer o PeBytes <ArrowRight size={17} /></Link>
                <Link className="button button-outline button-lg" to="/demo/setores">Ver prévia <ArrowUpRight size={16} /></Link>
              </div>
              <div className="hero-points"><span><Check size={14} /> Quatro setores planejados</span><span><Check size={14} /> Um plano mensal proposto</span><span><Check size={14} /> Dados por empresa</span></div>
            </div>
            <div className="hero-visual"><ProductPreview /></div>
          </div>
          <a className="hero-scroll" href="#setores"><span>Conheça os setores</span><ArrowDownRight size={15} /></a>
        </section>

        <section className="section sectors-section" id="setores">
          <div className="container">
            <div className="section-title centered">
              <span className="eyebrow">UMA CENTRAL. QUATRO ROTINAS.</span>
              <h2>Escolha a área que conversa<br className="desktop-only" /> com o seu negócio.</h2>
              <p>O hub PeBytes foi planejado para levar cada cliente ao setor que deseja acessar.</p>
            </div>
            <div className="sector-grid">
              {sectors.map((sector, index) => {
                const Icon = sector.icon
                return (
                  <article className={`sector-card ${sector.color}`} key={sector.key}>
                    <div className="sector-top"><span className="sector-icon"><Icon size={21} /></span><span className="sector-number">0{index + 1}</span></div>
                    <h3>{sector.name}</h3><p>{sector.description}</p>
                    <div className="sector-chips">{sector.modules.slice(0, 3).map((module) => <span key={module.name}>{module.name}</span>)}</div>
                    <span className="planned-note">Módulos em migração</span>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section className="section workflow-section" id="recursos">
          <div className="container workflow-grid">
            <div className="workflow-intro"><span className="eyebrow">DA PRIMEIRA CONVERSA À ENTREGA</span><h2>Mais contexto<br />em cada etapa.</h2><p>O PeBytes está sendo planejado para acompanhar o fluxo do trabalho, sem misturar os menus dos diferentes setores.</p><Link className="text-link" to="/demo/setores">Explorar a prévia do hub <ArrowRight size={15} /></Link></div>
            <div className="workflow-points">
              <div className="workflow-point"><span><Users size={18} /></span><div><small>01</small><b>Clientes e histórico</b><p>Informações organizadas no contexto da empresa.</p></div></div>
              <div className="workflow-point"><span><FileText size={18} /></span><div><small>02</small><b>Orçamentos e ordens</b><p>O combinado e os próximos passos em um só fluxo.</p></div></div>
              <div className="workflow-point"><span><Package size={18} /></span><div><small>03</small><b>Produtos e materiais</b><p>Estoque e recursos conforme a rotina de cada setor.</p></div></div>
              <div className="workflow-point"><span><BarChart3 size={18} /></span><div><small>04</small><b>Visão da operação</b><p>Relatórios vinculados aos dados da própria empresa.</p></div></div>
            </div>
          </div>
        </section>

        <section className="section features-section">
          <div className="container">
            <div className="section-title split-title"><div><span className="eyebrow">BASE COMPARTILHADA, MENUS POR SETOR</span><h2>O essencial à vista.<br />O restante no contexto certo.</h2></div><p>As áreas terão menus próprios. Os módulos abaixo descrevem o escopo planejado, não funcionalidades já liberadas.</p></div>
            <div className="feature-grid">
              <div className="feature-card"><span><ShoppingCart size={19} /></span><b>Vendas e caixa</b><p>Fluxos de ponto de venda e movimentação para o comércio físico.</p></div>
              <div className="feature-card"><span><Wrench size={19} /></span><b>Ordens de serviço</b><p>Acompanhamento de atendimento, orçamento e execução técnica.</p></div>
              <div className="feature-card"><span><Wallet size={19} /></span><b>Financeiro</b><p>Contas e pagamentos com acesso limitado por empresa.</p></div>
              <div className="feature-card"><span><ShieldCheck size={19} /></span><b>Privacidade por padrão</b><p>RLS e autorização no servidor fazem parte da fundação do produto.</p></div>
            </div>
            <div className="privacy-ribbon"><span><LockKeyhole size={18} /></span><div><b>Sem dados de negócio compartilhados</b><p>A base nova começa vazia. Não serão importados cadastros dos sistemas antigos sem uma autorização específica.</p></div><i>REQUISITO DO PRODUTO</i></div>
          </div>
        </section>

        <section className="section pricing-section" id="planos">
          <div className="container pricing-grid">
            <div className="pricing-copy"><span className="eyebrow">UM PLANO MENSAL</span><h2>Quatro setores.<br /><em>Um valor proposto.</em></h2><p>A decisão de produto é manter todos os setores no plano mensal de R$ 49,90. A cobrança ainda precisa ser integrada e validada antes da contratação.</p><ul><li><Check size={16} /> Comércio físico, assistência, comunicação visual e fotografia</li><li><Check size={16} /> Assinatura recorrente pelo Mercado Pago</li><li><Check size={16} /> Acesso após confirmação do pagamento no servidor</li></ul></div>
            <div className="price-card"><div className="price-card-head"><span>PLANO PEBytes</span><span className="price-tag">PROPOSTA</span></div><div className="price-amount"><strong>R$ 49,90</strong><span>/ mês</span></div><p>Todos os setores previstos em uma assinatura mensal.</p><Link className="button button-primary button-wide" to="/cadastro">Criar conta <ArrowRight size={16} /></Link><div className="secure-foot"><LockKeyhole size={13} /> Checkout ainda não habilitado</div><div className="price-divider" /><div className="price-login"><CircleHelp size={14} /> Já tem cadastro? <Link to="/login">Acessar conta</Link></div></div>
          </div>
        </section>

        <section className="section faq-section">
          <div className="container faq-grid"><div className="section-title"><span className="eyebrow">DÚVIDAS FREQUENTES</span><h2>Antes de começar.</h2><p>Transparência sobre o que está planejado e o que ainda precisa ser implementado.</p></div><div className="faq-list">{faqs.map((faq, index) => <div className={`faq-item ${faqOpen === index ? 'expanded' : ''}`} key={faq.question}><button type="button" onClick={() => setFaqOpen(faqOpen === index ? null : index)} aria-expanded={faqOpen === index}><span>{faq.question}</span><ChevronDown size={17} /></button>{faqOpen === index && <p>{faq.answer}</p>}</div>)}</div></div>
        </section>

        <section className="closing-cta"><div className="container closing-inner"><div><span className="eyebrow">PEBytes</span><h2>Uma operação mais clara<br />começa por aqui.</h2><p>Explore a prévia visual enquanto o produto é construído.</p></div><div className="closing-actions"><Link className="button button-light" to="/demo/setores">Explorar a prévia <ArrowRight size={16} /></Link><Link className="closing-login" to="/login">Já tenho conta</Link></div></div></section>
      </main>
      <Footer />
    </div>
  )
}

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const isPrivacy = type === 'privacy'
  return <div className="marketing-page"><PreviewBanner /><Header /><main className="container legal-page"><span className="eyebrow">PEBytes • DOCUMENTO EM PREPARAÇÃO</span><h1>{isPrivacy ? 'Política de privacidade' : 'Termos de uso'}</h1><div className="legal-warning"><ShieldCheck size={19} /><p>Este texto ainda não foi finalizado. Antes de receber clientes, será necessário revisar os dados coletados, as finalidades, os períodos de retenção, os fornecedores (incluindo Mercado Pago) e os direitos previstos na LGPD. Esta página não substitui um documento jurídico.</p></div><Link className="text-link" to="/">Voltar ao início <ArrowRight size={15} /></Link></main><Footer /></div>
}
