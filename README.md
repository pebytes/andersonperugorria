# PeBytes — plataforma em construção

Projeto isolado criado para desenvolver o novo SaaS PeBytes sem alterar os quatro repositórios de origem. A base Supabase escolhida pelo proprietário é um projeto novo e vazio na conta atual; **ele ainda não foi criado, conectado nem migrado**.

## O que existe nesta etapa

- Site público responsivo com os quatro setores e preço proposto de R$ 49,90/mês.
- Formulários de login/cadastro e início do cadastro de uma empresa; a autenticação real depende de configurar Supabase.
- Hub de escolha de setor e prévia visual dos menus planejados.
- Tela de superadmin separada, protegida por verificação de papel no backend.
- Migration inicial de perfis, empresas, membros, assinatura, pagamentos, eventos de webhook e auditoria, com RLS e helpers de autorização.
- Edge Functions de checkout recorrente do Mercado Pago, webhook HMAC/idempotente e administração de contas.
- Tolerância aprovada de **7 dias** após uma falha confirmada em renovação. A primeira cobrança pendente/recusada não concede acesso. A autorização é verificada também no banco por `can_access_organization`.

Os módulos de PDV, ordens, estoque, CRM, fotografia e demais rotinas ainda **não foram portados**. As telas desses módulos são marcadas como escopo em construção e não gravam dados reais.

## Desenvolvimento local

Requisitos sugeridos: Node.js 20.19+ e npm.

```bash
npm install
npm run dev
```

Validação local atual:

```bash
npm run typecheck
npm run build
npm audit
```

Nesta etapa, as quatro Edge Functions passaram por `deno check`. A migration também foi executada em um PostgreSQL WASM isolado com stubs mínimos de `auth`; testes pontuais cobriram isolamento entre duas empresas, privilégios por coluna, negação de acesso sem pagamento, tolerância de 7 dias, reserva/idempotência do checkout e auditoria de superadmin. Isso valida a lógica local, mas **não substitui** execução no Supabase real nem teste de integração do Mercado Pago.

A aplicação não exige `.env.local` para abrir a prévia. Sem Supabase configurado, os formulários explicam que não armazenam dados. Para configurar o frontend, copie `.env.example` para `.env.local` e preencha somente:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Nunca coloque `SUPABASE_SERVICE_ROLE_KEY`, `MP_ACCESS_TOKEN` ou `MP_WEBHOOK_SECRET` em variáveis `VITE_`, no frontend ou no repositório.

## Supabase e Mercado Pago — não configurados

A migration `supabase/migrations/202612070001_pebytes_core.sql` é destinada apenas ao novo projeto PeBytes. Ela não deve ser aplicada nos bancos antigos. Antes de qualquer aplicação remota, revisar a migration e testar RLS com pelo menos duas contas/empresas isoladas.

Os secrets das Edge Functions devem ser configurados somente no ambiente seguro do Supabase. O checkout usa assinatura sem plano associado com pagamento pendente e cria uma pré-aprovação mensal no servidor por R$ 49,90. O Access Token e o segredo HMAC nunca são entregues ao navegador.

A função de webhook tem `verify_jwt = false` porque o Mercado Pago não envia JWT do Supabase; ela exige `x-signature` HMAC-SHA256, timestamp recente e ID do recurso, consulta a API autenticada e só libera após o status final do pagamento. O handler contempla `subscription_preapproval`, `subscription_authorized_payment` e `payment`. A documentação oficial recomenda, para assinaturas sem plano, `subscription_preapproval` e/ou `subscription_authorized_payment`, além do tópico `payments`; consulte [Webhooks de Assinaturas](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/additional-content/your-integrations/notifications/webhooks) e [informações adicionais](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/additional-content/your-integrations/notifications/additional-info). A configuração exata de `notification_url`, assinatura HMAC em eventos de assinatura e timestamp em retentativas ainda precisa ser comprovada em sandbox antes de conectar o projeto. O link curto `https://mpago.la/2kPb1iE` não está configurado nem validado como assinatura recorrente individual.

O primeiro superadministrador deve ser provisionado manualmente pelo proprietário no SQL Editor seguro do projeto, após criar e confirmar a conta de autenticação. Não existe cadastro público de superadmins.

## Pendências antes de dados reais ou produção

1. Criar e conectar o projeto Supabase novo, com autorização separada; aplicar migration após revisão.
2. Configurar URLs de redirect/CORS e secrets no ambiente remoto sem compartilhá-los no frontend.
3. Provisionar o primeiro superadmin por procedimento seguro.
4. Validar a criação de assinatura, status pendente/aprovado, assinatura HMAC, repetição de eventos e falha de pagamento em sandbox do Mercado Pago.
5. Testar as policies com empresas A/B e perfis owner/admin/operator; confirmar que todos os módulos futuros usam `can_access_organization(organization_id)` além do isolamento por tenant.
6. Portar gradualmente as funcionalidades reais dos sistemas antigos, corrigindo políticas antigas em vez de copiá-las. Nenhum dado de negócio será importado sem autorização.
7. Definir e testar a política para estornos/chargebacks e falhas não finais; a tolerância de 7 dias implementada é somente para renovação recusada/cancelada confirmada.
8. Revisar termos e política de privacidade com o tratamento real de dados antes de abrir cadastro público.
9. Revisar backups, retenção, exclusão, auditoria, monitoramento e estratégia de recuperação antes de produção.

Não há deploy, projeto remoto, conexão a uma conta de pagamento ou dados de negócio nesta etapa.
