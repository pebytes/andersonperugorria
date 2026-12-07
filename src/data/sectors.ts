import type { LucideIcon } from 'lucide-react'
import {
  Camera,
  CalendarDays,
  FileText,
  LayoutDashboard,
  Package,
  Palette,
  ShoppingCart,
  Store,
  Truck,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react'

export type SectorKey =
  | 'commerce_physical'
  | 'technical_assistance'
  | 'visual_communication'
  | 'photography_studio'

export type SectorModule = {
  name: string
  description: string
  icon: LucideIcon
}

export type Sector = {
  key: SectorKey
  slug: string
  name: string
  shortName: string
  description: string
  color: 'green' | 'blue' | 'amber' | 'violet'
  icon: LucideIcon
  modules: SectorModule[]
}

export const sectors: Sector[] = [
  {
    key: 'commerce_physical',
    slug: 'comercio',
    name: 'Comércio físico',
    shortName: 'Comércio',
    description: 'Caixa, vendas, estoque e clientes organizados para a rotina de uma loja.',
    color: 'green',
    icon: Store,
    modules: [
      { name: 'PDV e vendas', description: 'Fluxo de venda e fechamento de caixa', icon: ShoppingCart },
      { name: 'Caixa e financeiro', description: 'Entradas, saídas e contas', icon: Wallet },
      { name: 'Produtos e estoque', description: 'Catálogo e movimentações', icon: Package },
      { name: 'Clientes', description: 'Cadastro, compras e histórico', icon: Users },
      { name: 'Romaneios', description: 'Separação e saída de pedidos', icon: Truck },
      { name: 'Relatórios', description: 'Visões da operação e documentos', icon: FileText },
    ],
  },
  {
    key: 'technical_assistance',
    slug: 'assistencia',
    name: 'Assistência técnica',
    shortName: 'Assistência',
    description: 'Acompanhe atendimentos, orçamentos, peças e ordens de serviço.',
    color: 'blue',
    icon: Wrench,
    modules: [
      { name: 'Ordens de serviço', description: 'Abertura, status e conclusão', icon: Wrench },
      { name: 'Orçamentos', description: 'Serviços, peças e aprovação', icon: FileText },
      { name: 'Clientes e histórico', description: 'Atendimentos anteriores', icon: Users },
      { name: 'Peças e estoque', description: 'Materiais usados nas ordens', icon: Package },
      { name: 'Kanban', description: 'Acompanhamento do trabalho', icon: LayoutDashboard },
      { name: 'Financeiro', description: 'Contas, pagamentos e resumo', icon: Wallet },
    ],
  },
  {
    key: 'visual_communication',
    slug: 'comunicacao-visual',
    name: 'Comunicação visual',
    shortName: 'Comunicação visual',
    description: 'Organize orçamento, produção, instalação e entrega em um fluxo.',
    color: 'amber',
    icon: Palette,
    modules: [
      { name: 'Leads e orçamentos', description: 'Do primeiro contato à aprovação', icon: Users },
      { name: 'Precificação', description: 'Custos e composição de preço', icon: Wallet },
      { name: 'Produção e Kanban', description: 'Etapas, prazos e responsáveis', icon: LayoutDashboard },
      { name: 'Materiais e estoque', description: 'Insumos e movimentações', icon: Package },
      { name: 'Entrega e instalação', description: 'Agenda, equipe e andamento', icon: Truck },
      { name: 'Ordens de produção', description: 'Pedidos e etapas de execução', icon: FileText },
    ],
  },
  {
    key: 'photography_studio',
    slug: 'fotografia',
    name: 'Estúdio de fotografia',
    shortName: 'Fotografia',
    description: 'Agenda, projetos, contratos, financeiro e entrega de fotos.',
    color: 'violet',
    icon: Camera,
    modules: [
      { name: 'Clientes e projetos', description: 'Cadastro e histórico do trabalho', icon: Users },
      { name: 'Agenda', description: 'Sessões, prazos e compromissos', icon: CalendarDays },
      { name: 'Contratos e catálogo', description: 'Serviços, produtos e documentos', icon: FileText },
      { name: 'Financeiro', description: 'A receber, a pagar e projeções', icon: Wallet },
      { name: 'Galerias e seleção', description: 'Escolha de fotos pelo cliente', icon: Camera },
      { name: 'Entrega de fotos', description: 'Área de entrega e arquivos', icon: Package },
    ],
  },
]

export function sectorFromSlug(slug?: string) {
  return sectors.find((sector) => sector.slug === slug)
}
