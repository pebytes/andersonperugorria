const whatsappUrl =
  "https://wa.me/5541987463669?text=Ol%C3%A1%2C%20Anderson!%20Vi%20seu%20portf%C3%B3lio%20e%20gostaria%20de%20conversar%20sobre%20um%20projeto.";

const services = [
  {
    number: "01",
    title: "Landing pages",
    description:
      "Páginas rápidas, responsivas e pensadas para transformar visitas em oportunidades.",
    tags: ["Conversão", "Responsivo"],
  },
  {
    number: "02",
    title: "Sistemas ERP",
    description:
      "Controle de operação, financeiro, estoque, clientes e produção em um só lugar.",
    tags: ["Gestão", "Automação"],
  },
  {
    number: "03",
    title: "CRM",
    description:
      "Organização do relacionamento comercial, histórico e oportunidades de venda.",
    tags: ["Clientes", "Vendas"],
  },
  {
    number: "04",
    title: "PDV",
    description:
      "Experiências de venda simples e eficientes, conectadas ao estoque e ao financeiro.",
    tags: ["Varejo", "Controle"],
  },
  {
    number: "05",
    title: "Sites institucionais",
    description:
      "Presença digital profissional que comunica o valor da sua empresa com clareza.",
    tags: ["Marca", "Credibilidade"],
  },
  {
    number: "06",
    title: "Sistemas personalizados",
    description:
      "Soluções sob medida, integrações com APIs e recursos de inteligência artificial.",
    tags: ["APIs", "IA"],
  },
];

const technologies = [
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Supabase",
  "APIs",
  "Inteligência Artificial",
  "CorelDRAW",
  "Adobe Illustrator",
];

const clients = [
  {
    name: "Home Shop",
    src: "/clients/home-shop.png",
    className: "client-logo client-logo-square",
  },
  {
    name: "Garagem Comunicação Visual",
    src: "/clients/garagem.png",
    className: "client-logo client-logo-wide",
  },
  {
    name: "Código 01 Eletrônicos",
    src: "/clients/codigo01.png",
    className: "client-logo client-logo-square",
  },
  {
    name: "Pão Nosso",
    src: "/clients/pao-nosso.png",
    className: "client-logo client-logo-wide",
  },
  {
    name: "Bahôche Eletrônicos",
    src: "/clients/bahoche.png",
    className: "client-logo client-logo-square",
  },
];

function ArrowUpRight() {
  return <span aria-hidden="true">↗</span>;
}

export default function App() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Ir para o início">
          <span className="brand-mark">AP</span>
          <span className="brand-name">
            Anderson <strong>Perugorria</strong>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="Navegação principal">
          <a href="#sobre">Sobre</a>
          <a href="#servicos">Serviços</a>
          <a href="#clientes">Clientes</a>
        </nav>

        <a
          className="header-contact"
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
        >
          Vamos conversar <ArrowUpRight />
        </a>
      </header>

      <section id="inicio" className="hero section-shell">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />

        <div className="hero-copy">
          <div className="availability-pill">
            <span className="availability-dot" />
            Disponível para novos projetos
          </div>

          <p className="hero-kicker">Especialista em sistemas web</p>
          <h1>
            Tecnologia que faz seu negócio <span>avançar.</span>
          </h1>
          <p className="hero-description">
            Olá, sou <strong>Anderson Perugorria</strong>. Há mais de 6 anos
            transformo ideias e processos em aplicações web rápidas, bonitas e
            fáceis de usar.
          </p>

          <div className="hero-actions">
            <a
              className="primary-button"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              Falar pelo WhatsApp <ArrowUpRight />
            </a>
            <a className="secondary-button" href="#servicos">
              Conhecer meu trabalho
            </a>
          </div>

          <div className="social-row" aria-label="Redes sociais">
            <span>Acompanhe</span>
            <a
              href="https://br.linkedin.com/in/andyperugorria"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn <ArrowUpRight />
            </a>
            <a
              href="https://www.instagram.com/andersonperugorria"
              target="_blank"
              rel="noreferrer"
            >
              Instagram <ArrowUpRight />
            </a>
          </div>
        </div>

        <div className="hero-visual" aria-label="Representação de um sistema web">
          <div className="browser-card">
            <div className="browser-topbar">
              <div className="browser-dots">
                <i />
                <i />
                <i />
              </div>
              <span>painel.anderson.dev</span>
              <div className="secure-dot" />
            </div>

            <div className="dashboard-shell">
              <aside className="dashboard-sidebar">
                <span className="mini-logo">AP</span>
                <span className="side-line active" />
                <span className="side-line" />
                <span className="side-line short" />
                <span className="side-line" />
              </aside>

              <div className="dashboard-main">
                <div className="dashboard-heading">
                  <div>
                    <span>Visão geral</span>
                    <strong>Seu negócio em movimento</strong>
                  </div>
                  <div className="avatar">AP</div>
                </div>

                <div className="metric-grid">
                  <div className="metric-card">
                    <span>Produtividade</span>
                    <strong>+42%</strong>
                    <small>↗ este mês</small>
                  </div>
                  <div className="metric-card accent-card">
                    <span>Processos</span>
                    <strong>24</strong>
                    <small>automatizados</small>
                  </div>
                  <div className="metric-card compact-card">
                    <span>Status</span>
                    <strong>Online</strong>
                    <small>● estável</small>
                  </div>
                </div>

                <div className="chart-card">
                  <div className="chart-header">
                    <div>
                      <span>Performance</span>
                      <strong>Resultados que crescem</strong>
                    </div>
                    <small>Últimos 6 meses</small>
                  </div>
                  <div className="chart-bars" aria-hidden="true">
                    <i style={{ height: "28%" }} />
                    <i style={{ height: "42%" }} />
                    <i style={{ height: "37%" }} />
                    <i style={{ height: "61%" }} />
                    <i style={{ height: "72%" }} />
                    <i className="highlight" style={{ height: "92%" }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="floating-code-card">
            <span className="code-symbol">&lt;/&gt;</span>
            <div>
              <strong>Ideia → Produto</strong>
              <small>Design e desenvolvimento</small>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-band" aria-label="Experiência em números">
        <div>
          <strong>6+</strong>
          <span>anos de experiência</span>
        </div>
        <div>
          <strong>6</strong>
          <span>empresas atendidas</span>
        </div>
        <div>
          <strong>100%</strong>
          <span>soluções sob medida</span>
        </div>
        <p>
          Da primeira ideia à aplicação funcionando: estratégia, interface e
          desenvolvimento no mesmo projeto.
        </p>
      </section>

      <section id="sobre" className="about section-shell">
        <div className="section-label">Sobre mim</div>
        <div className="about-grid">
          <div>
            <h2>
              Código, design e visão de <span>negócio.</span>
            </h2>
          </div>
          <div className="about-copy">
            <p>
              Desenvolvo sistemas web que simplificam rotinas, organizam dados
              e melhoram a experiência de empresas e clientes. Meu trabalho une
              desenvolvimento front-end, estrutura de banco de dados e
              integrações inteligentes.
            </p>
            <p>
              Também possuo conhecimento em Design Gráfico com CorelDRAW e
              Adobe Illustrator, aplicado à criação de interfaces e materiais
              visuais para experiências digitais mais consistentes.
            </p>
            <div className="profile-signature">
              <span className="signature-mark">AP</span>
              <div>
                <strong>Anderson Perugorria</strong>
                <small>Especialista em Sistemas Web</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="servicos" className="services section-shell">
        <div className="section-heading">
          <div>
            <div className="section-label">O que eu desenvolvo</div>
            <h2>Soluções digitais do seu jeito.</h2>
          </div>
          <p>
            Cada projeto começa entendendo a rotina real da empresa para criar
            uma solução útil, escalável e simples de operar.
          </p>
        </div>

        <div className="services-grid">
          {services.map((service) => (
            <article className="service-card" key={service.number}>
              <div className="service-top">
                <span>{service.number}</span>
                <i aria-hidden="true">↗</i>
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <div className="tag-row">
                {service.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="process section-shell">
        <div className="process-card">
          <div className="process-copy">
            <div className="section-label">Como eu trabalho</div>
            <h2>Da necessidade à solução.</h2>
            <p>
              Um processo direto, com comunicação clara e entregas focadas no
              que realmente gera valor para o seu negócio.
            </p>
            <a
              className="text-link"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              Conte sua ideia <ArrowUpRight />
            </a>
          </div>

          <div className="process-steps">
            <article>
              <span>01</span>
              <div>
                <h3>Entender</h3>
                <p>Mapeio sua necessidade, seus processos e o resultado esperado.</p>
              </div>
            </article>
            <article>
              <span>02</span>
              <div>
                <h3>Projetar</h3>
                <p>Organizo a experiência, o visual e a arquitetura da solução.</p>
              </div>
            </article>
            <article>
              <span>03</span>
              <div>
                <h3>Desenvolver</h3>
                <p>Transformo o projeto em uma aplicação funcional e responsiva.</p>
              </div>
            </article>
            <article>
              <span>04</span>
              <div>
                <h3>Evoluir</h3>
                <p>Acompanho o uso e preparo o produto para crescer com a empresa.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="stack section-shell">
        <div className="section-heading stack-heading">
          <div>
            <div className="section-label">Tecnologias e ferramentas</div>
            <h2>Uma stack moderna para produtos reais.</h2>
          </div>
          <p>
            Tecnologia escolhida com propósito: performance, segurança,
            manutenção simples e uma ótima experiência para o usuário.
          </p>
        </div>
        <div className="technology-cloud">
          {technologies.map((technology, index) => (
            <span key={technology} className={index < 6 ? "tech-primary" : ""}>
              <i aria-hidden="true" />
              {technology}
            </span>
          ))}
        </div>
      </section>

      <section id="clientes" className="clients section-shell">
        <div className="clients-intro">
          <div className="section-label">Clientes</div>
          <h2>Empresas que já confiaram no meu trabalho.</h2>
        </div>

        <div className="client-grid">
          {clients.map((client) => (
            <article className="client-card" key={client.name}>
              <img className={client.className} src={client.src} alt={client.name} />
              <span>{client.name}</span>
            </article>
          ))}
          <article className="client-card rcell-card">
            <div className="rcell-logo" aria-label="RCELL">
              <span>R</span>CELL
            </div>
            <span>RCELL</span>
          </article>
        </div>
      </section>

      <section id="contato" className="contact section-shell">
        <div className="contact-card">
          <div className="contact-noise" />
          <div className="section-label light-label">Vamos criar algo juntos?</div>
          <h2>Seu próximo sistema começa com uma conversa.</h2>
          <p>
            Conte o que sua empresa precisa. Eu ajudo a transformar sua ideia em
            uma solução web clara, bonita e funcional.
          </p>
          <a
            className="contact-button"
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
          >
            Chamar Anderson no WhatsApp <ArrowUpRight />
          </a>
          <div className="contact-details">
            <span>Curitiba e região • Atendimento online</span>
            <span>WhatsApp: (41) 98746-3669</span>
          </div>
        </div>
      </section>

      <footer className="footer section-shell">
        <a className="brand footer-brand" href="#inicio">
          <span className="brand-mark">AP</span>
          <span className="brand-name">
            Anderson <strong>Perugorria</strong>
          </span>
        </a>
        <p>Design e desenvolvimento de sistemas web.</p>
        <div>
          <a
            href="https://br.linkedin.com/in/andyperugorria"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
          <a
            href="https://www.instagram.com/andersonperugorria"
            target="_blank"
            rel="noreferrer"
          >
            Instagram
          </a>
        </div>
      </footer>

      <a
        className="floating-whatsapp"
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Conversar com Anderson pelo WhatsApp"
      >
        <span>W</span>
        <strong>WhatsApp</strong>
      </a>
    </main>
  );
}
