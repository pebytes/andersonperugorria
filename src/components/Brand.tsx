import { Link } from 'react-router-dom'

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link className="brand" to="/" aria-label="PeBytes — página inicial">
      <span className="brand-mark" aria-hidden="true"><span>P</span></span>
      {!compact && <span className="brand-word">pe<span>bytes</span></span>}
    </Link>
  )
}

export function PreviewBanner() {
  return (
    <div className="preview-banner">
      <span className="banner-pulse" />
      <span>Prévia de desenvolvimento</span>
      <span className="banner-divider">·</span>
      <span>recursos e integrações ainda em construção</span>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Logo />
        <span>© {new Date().getFullYear()} PeBytes</span>
        <div><Link to="/privacidade">Privacidade</Link><Link to="/termos">Termos</Link></div>
      </div>
    </footer>
  )
}
