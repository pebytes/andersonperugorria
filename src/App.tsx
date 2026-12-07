import { ArrowRight } from 'lucide-react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { Logo } from './components/Brand'
import { CompanySetupPage, LoginPage, PaymentReturnPage, RegisterPage, SubscriptionPage } from './pages/AuthPages'
import { LegalPage, MarketingPage } from './pages/MarketingPage'
import { AdminPage, CustomerHubPage, DemoHubPage, RequireAccess, SectorRoutePage } from './pages/PortalPages'

function NotFoundPage() {
  return <main className="not-found"><Logo /><span className="eyebrow">404 • PÁGINA NÃO ENCONTRADA</span><h1>Este caminho não existe.</h1><Link className="button button-primary" to="/">Voltar ao PeBytes <ArrowRight size={15} /></Link></main>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<MarketingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<RegisterPage />} />
      <Route path="/cadastro/empresa" element={<CompanySetupPage />} />
      <Route path="/assinatura" element={<SubscriptionPage />} />
      <Route path="/pagamento/retorno" element={<PaymentReturnPage />} />
      <Route path="/app" element={<RequireAccess><CustomerHubPage /></RequireAccess>} />
      <Route path="/app/:sector" element={<SectorRoutePage />} />
      <Route path="/demo/setores" element={<DemoHubPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/privacidade" element={<LegalPage type="privacy" />} />
      <Route path="/termos" element={<LegalPage type="terms" />} />
      <Route path="/dashboard" element={<Navigate to="/app" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
