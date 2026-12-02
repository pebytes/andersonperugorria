# Anderson Perugorria — Site de Sistemas Web

Site portfolio/comercial para vender sistemas prontos e sous-measure, com
foco em conversão (consulta de preço via WhatsApp) e prova social (clientes em
produção).

**Stack:** React 19 · TypeScript · Tailwind CSS 4 · Supabase · Vite · Vercel

## Estrutura

- `src/data/site.ts` — **todo o conteúdo do site**: sistemas, clientes,
  processo, stack, contato. Edite aqui.
- `src/components/` — seções do site (Hero, Painel, Sistemas, Clientes,
  Trabalho, Sobre, Contato, Footer).
- `src/lib/supabase.ts` — cliente Supabase.
- `supabase/migration.sql` — cria a tabela `contatos`.

## Como rodar localmente

```bash
npm install
npm run dev
```

## Como colocar no Vercel

1. Faça upload do repositório para o GitHub (repo `pebytes/andersonperugorria`
   ou um novo).
2. Em [vercel.com/new](https://vercel.com/new), importe o repo. O Vercel
   detecta o Vite automaticamente — clique em **Deploy**.
3. Depois do deploy, o site vai em `https://seu-projeto.vercel.app`.

## Configurar o formulário de contato (Supabase)

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Copie a **URL** e a **anon key** (Settings → API).
3. No Vercel, em **Project → Settings → Environment Variables**, adicione:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
4. No SQL Editor do Supabase, execute o conteúdo de
   `supabase/migration.sql` (cria a tabela `contatos`).
5. Redeploye. Pronto — as mensagens do formulário são salvas no Supabase.

> Sem o Supabase configurado, o formulário abre o WhatsApp com a mensagem
> preenchida. O site funciona em qualquer caso.

## Como ativar as demonstrações dos sistemas

Cada sistema em `src/data/site.ts` tem um campo `demoUrl`. Quando você
disponibilizar o clone/demo pública de cada repo (ex.: via Vercel ou GitHub
Pages), basta colar o link no `demoUrl` daquele sistema — o botão
**"Abrir demonstração"** aparece automaticamente no site.

## Personalização rápida

- **Avatar:** troque o bloco com o monograma em `src/components/Sobre.tsx`
  pela sua foto (coloque-a em `src/assets/` e importe).
- **WhatsApp:** edite `whatsapp`, `telefone` e `whatsappMsg` em
  `SITE`, no `src/data/site.ts`.
- **Clientes/sistemas:** adicione ou edite em `SISTEMAS` e `CLIENTES`.

## Build

```bash
npm run build   # gera o dist/ para deploy
npm run preview # pré-visualiza o build local
```
