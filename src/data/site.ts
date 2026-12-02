/**
 * ─────────────────────────────────────────────────────────────────────────
 *  CONTEÚDO DO SITE — edite aqui mesmo
 *  Este arquivo concentra todos os textos, clientes, sistemas e links.
 *  Para adicionar um sistema novo, basta copiar um bloco e ajustar.
 * ─────────────────────────────────────────────────────────────────────────
 */

export const SITE = {
  nome: 'Anderson Perugorria',
  sobrenome: 'Perugorria',
  monograma: 'AP',
  titulo: 'Desenvolvedor de Sistemas Web',
  tagline: 'Sistemas web que fazem o seu negócio funcionar.',
  telefone: '(88) 92005-2373',
  whatsapp: 'https://wa.me/5588920052373',
  whatsappMsg:
    'Olá, Anderson! Vi seu site e gostaria de conversar sobre um projeto.',
  email: 'anderson@perugorria.dev.br',
  local: 'Curitiba, Paraná · Atendimento online para todo o Brasil',
  links: {
    linkedin: 'https://br.linkedin.com/in/andyperugorria',
    instagram: 'https://www.instagram.com/andersonperugorria',
    github: 'https://github.com/pebytes',
  },
}

/** Dados do painel da landing (abaixo do hero) */
export const PAINEL = {
  rotador: [
    {
      label: 'Produção mensal',
      valor: '+42%',
      sub: 'automatização de processos',
    },
    {
      label: 'Processos automatizados',
      valor: '24',
      sub: 'rotinas eliminadas manualmente',
    },
    {
      label: 'Sistemas em produção',
      valor: '6',
      sub: 'com clientes reais, em uso',
    },
    {
      label: 'Tempo de entrega',
      valor: '15 dias',
      sub: 'da aprovação ao deploy',
    },
  ],
}

/** Sistemas que você vende — o coração do site */
export interface Sistema {
  slug: string
  nome: string
  icone: string // nome do ícone do lucide-react
  blurb: string // frase de impacto abaixo do título
  descricao: string
  tags: string[]
  funcionalidades: string[]
  demoUrl?: string // link da demo pública — o sistema já está em deploy no Vercel
  demoLabel?: string // texto do botão de demonstração (default: "Abrir demonstração")
  highlights: { label: string; valor: string }[]
}

export const SISTEMAS: Sistema[] = [
  {
    slug: 'loja-online',
    nome: 'Loja Online',
    icone: 'ShoppingBag',
    blurb: 'Seu comércio funcionando 24 h, vendendo enquanto você dorme.',
    descricao:
      'Loja virtual completa com catálogo, carrinho, pagamentos (Pix e cartão), estoque sincronizado e painel de vendas. Entrega pronta para o público e fácil de administrar.',
    tags: ['Pix', 'Cartão', 'Estoque', 'Painel de vendas', 'Responsivo'],
    funcionalidades: [
      'Catálogo com imagens, variações e categorias',
      'Pagamento via Pix e cartão com taxa só do gateway',
      'Controle de estoque por produto e variante',
      'Painel com vendas, métricas e clientes',
      'Integração com transportadoras e códigos de rastreio',
      'SEO básico e performance otimizada',
    ],
    demoUrl: 'https://sistema-flax-two.vercel.app',
    highlights: [
      { label: 'Aprovação', valor: '24 h' },
      { label: 'Páginas', valor: 'Infinitas' },
      { label: 'Dispositivo', valor: 'Mobile + Desktop' },
    ],
  },
  {
    slug: 'sistema-mercado',
    nome: 'Sistema para Mercado Livre',
    icone: 'Store',
    blurb: 'Gesture suas vendas no Mercado Livre sem perder o controle do estoque.',
    descricao:
      'Sistema de gestão pensado para vendedores do Mercado Livre: cadastro de anúncios, pedidos, fretes, estoque unificado e acompanhamento de métricas — tudo em um único lugar.',
    tags: ['Anúncios', 'Pedidos', 'Frete', 'Estoque', 'Métricas'],
    funcionalidades: [
      'Cadastro e edição de anúncios em massa',
      'Recebimento de pedidos centralizado',
      'Sincronização de estoque por anúncio',
      'Cálculo automático de frete e prazos',
      'Histórico de vendas e desempenho por produto',
      'Notificações em tempo real',
    ],
    demoUrl: 'https://comerciosp.vercel.app',
    highlights: [
      { label: 'Anúncios', valor: 'Em massa' },
      { label: 'Estoque', valor: 'Unificado' },
      { label: 'Fretes', valor: 'Automáticos' },
    ],
  },
  {
    slug: 'sistema-grafica',
    nome: 'Sistema para Gráfica e Comunicação Visual',
    icone: 'Palette',
    blurb: 'Orçamentos, pedidos e produção sob controle — nada se perde.',
    descricao:
      'Sistema completo para gráficas e comunicação visual: orçamentos, pedidos, controle de produção, prazos, arquivos de clientes e faturamento. Feito para a rotina que gera confusão quando é manual.',
    tags: ['Orçamentos', 'Produção', 'Prazos', 'Arquivos', 'Faturamento'],
    funcionalidades: [
      'Criação de orçamentos por quantidade e acabamento',
      'Controle de pedidos com status de produção',
      'Cronograma de prazos e entregas',
      'Armazenamento de arquivos e versões por cliente',
      'Faturamento e baixa de pagamentos',
      'Relatório de produtividade por equipe',
    ],
    demoUrl: 'https://garagem-saas-react.vercel.app',
    highlights: [
      { label: 'Orçamentos', valor: 'Em minutos' },
      { label: 'Status', valor: 'Vizível' },
      { label: 'Arquivos', valor: 'Organizados' },
    ],
  },
  {
    slug: 'sistema-fotógrafo',
    nome: 'Sistema para Fotógrafo',
    icone: 'Camera',
    blurb: 'Agendamento, cobrança e entrega de fotos no mesmo sistema.',
    descricao:
      'Plataforma para fotógrafos e estúdios: agenda de sessões, contratos, cobrança, galeria de entrega de fotos e lembretes automáticos. O cliente acompanha tudo sem precisar de telefonema.',
    tags: ['Agenda', 'Contratos', 'Galeria', 'Cobrança', 'Lembretes'],
    funcionalidades: [
      'Agendamento com bloqueio de horários',
      'Contratos e propostas digitais',
      'Galeria privada com entrega seletiva de fotos',
      'Cobrança com boleto e cartão',
      'Lembretes automáticos por e-mail/WhatsApp',
      'Histórico completo por cliente',
    ],
    demoUrl: 'https://studioray.vercel.app',
    highlights: [
      { label: 'Agenda', valor: 'Online' },
      { label: 'Entrega', valor: 'Galeria' },
      { label: 'Lembretes', valor: 'Automáticos' },
    ],
  },
  {
    slug: 'landing-pages',
    nome: 'Landing Pages',
    icone: 'Rocket',
    blurb: 'Páginas focadas em conversão — do clique ao cadastro.',
    descricao:
      'Landing pages rápidas, responsivas e focadas em conversão: formulários, integração com automação, análise de métricas e deploy instantâneo. Para lançamentos, campanhas e captação de contatos.',
    tags: ['Conversão', 'Formulários', 'Automação', 'Rápido', 'SEO'],
    funcionalidades: [
      'Design focado em conversão e hierarquia clara',
      'Formulários com integração a CRM e automação',
      'Telas otimizadas para mobile',
      'Tempo de carregamento prémio',
      'Relatórios de conversão',
      'Deploy em minutos',
    ],
    demoUrl: 'https://rodrigo-adv-gamma.vercel.app',
    demoLabel: 'Ver exemplo entregue',
    highlights: [
      { label: 'Carregamento', valor: 'Prémio' },
      { label: 'Formulário', valor: 'Integrado' },
      { label: 'Deploy', valor: 'Minutos' },
    ],
  },
  {
    slug: 'sistema-assistencia',
    nome: 'Sistema para Assistência Técnica',
    icone: 'Wrench',
    blurb: 'Chamados, agenda e histórico de clientes com tudo documentado.',
    descricao:
      'Sistema para assistências técnicas de equipamentos e eletrodomésticos: abertura de chamados, agendamento, histórico de atendimentos, controle de garantias e comunicação clara com o cliente.',
    tags: ['Chamados', 'Agendamento', 'Garantias', 'Histórico', 'Relatórios'],
    funcionalidades: [
      'Abertura de chamados por web ou link',
      'Agendamento com calendarário interno',
      'Histórico de atendimentos por equipamento',
      'Controle de garantias e prazos',
      'Status por etapa: aberto, em análise, resolvido',
      'Relatórios de desempenho da equipe',
    ],
    demoUrl: undefined,
    highlights: [
      { label: 'Chamados', valor: 'Web' },
      { label: 'Status', valor: 'Acompanhável' },
      { label: 'Garantias', valor: 'Controladas' },
    ],
  },
  {
    slug: 'sistema-lojista',
    nome: 'Sistema para Lojista',
    icone: 'Boxes',
    blurb: 'Gestão de estoque, vendas e clientes sem complicação.',
    descricao:
      'ERP leve para lojistas: estoque, vendas, compras, clientes e financeiro em uma única tela. Intuitivo para quem não é de TI e estruturado para crescer com o negócio.',
    tags: ['Estoque', 'Vendas', 'Financeiro', 'Clientes', 'Compras'],
    funcionalidades: [
      'Cadastro de produtos com variações e lotes',
      'Movimentação de estoque por entrada e saída',
      'Registro de vendas e emissão de notas',
      'Controle financeiro: entradas, saídas e lucros',
      'Ficha de clientes com histórico',
      'Relatórios de estoque e vendas',
    ],
    demoUrl: 'https://atacadocuritiba.vercel.app',
    highlights: [
      { label: 'Estoque', valor: 'Controlado' },
      { label: 'Financeiro', valor: 'Simples' },
      { label: 'Relatórios', valor: 'Em tempo real' },
    ],
  },
]

/** Clientes em produção — a prova social */
export interface Cliente {
  nome: string
  segmento: string
  descricao: string
  sistema: string
}

export const CLIENTES: Cliente[] = [
  {
    nome: 'Mercado SP',
    segmento: 'Comércio online',
    descricao: 'Gestão de anúncios e pedidos no Mercado Livre.',
    sistema: 'Sistema para Mercado',
  },
  {
    nome: 'Atacadão Curitiba',
    segmento: 'Comércio varejista',
    descricao: 'Gestão de estoque, vendas e compras.',
    sistema: 'Sistema para Lojista',
  },
  {
    nome: 'Garagem Comunicação Visual',
    segmento: 'Gráfica / CV',
    descricao: 'Orçamentos, pedidos e controle de produção.',
    sistema: 'Sistema para Gráfica',
  },
  {
    nome: 'Rcell',
    segmento: 'Comércio eletrônico',
    descricao: 'Loja online com pagamentos e estoque.',
    sistema: 'Loja Online',
  },
  {
    nome: 'Homeshop',
    segmento: 'Comércio online',
    descricao: 'Loja virtual completa e painel de vendas.',
    sistema: 'Loja Online',
  },
  {
    nome: 'Ray Studio de Fotografia',
    segmento: 'Fotografia',
    descricao: 'Agenda, contratos e galeria de entrega.',
    sistema: 'Sistema para Fotógrafo',
  },
  {
    nome: 'Rodrigo Pereira do Ó',
    segmento: 'Advocacia',
    descricao: 'Landing page profissional e responsável entregue.',
    sistema: 'Landing Pages',
  },
]

/** Processo de trabalho */
export const PROCESSO = [
  {
    passo: '01',
    titulo: 'Entender',
    descricao:
      'Mapeio sua necessidade, sua rotina e o resultado esperado. Sei exatamente o que vai ser útil no dia a dia.',
  },
  {
    passo: '02',
    titulo: 'Projetar',
    descricao:
      'Organizo a experiência, a interface e a arquitetura da solução. Você vê o jeito do sistema antes de qualquer código.',
  },
  {
    passo: '03',
    titulo: 'Desenvolver',
    descricao:
      'Transformo o projeto em aplicação funcional, responsiva e integrada. Sistema entregue pronto para usar.',
  },
  {
    passo: '04',
    titulo: 'Evoluir',
    descricao:
      'Acompanho o uso, ajuste o que for necessário e preparo o sistema para crescer com a sua empresa.',
  },
]

/** Stack */
export const STACK = [
  'React',
  'TypeScript',
  'Tailwind CSS',
  'Supabase',
  'Vite',
  'APIs Rest',
  'Banco de dados',
  'Vercel',
  'IA',
  'Design Gráfico',
]

/** Destaques do hero */
export const DESTAQUES = [
  {
    valor: '6+',
    label: 'anos desenvolvendo sistemas',
  },
  {
    valor: '6',
    label: 'empresas com sistemas em produção',
  },
  {
    valor: '100%',
    label: 'soluções sob medida',
  },
]
