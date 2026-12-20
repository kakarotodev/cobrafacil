# CobraFácil — controle de mensalidades e cobranças

Painel para pequenos negócios (academias, professores particulares, escolas pequenas, prestadores de serviços):
cadastro de clientes, mensalidades geradas todo mês, vencimentos, inadimplência e lembretes pelo WhatsApp.

Stack: React + Vite + TypeScript + Tailwind, Supabase (login e banco com RLS), GitHub Pages.
Não há backend próprio nem chaves secretas: a segurança vem do RLS do Supabase.

## O que o sistema faz
- Login real (cadastro, confirmação de e-mail, recuperação de senha)
- Clientes: nome, WhatsApp, valor da mensalidade, dia do vencimento (1–28), ativo/inativo
- "Gerar cobranças do mês" (1 clique, sem duplicar) e cobranças avulsas (matrícula, material etc.)
- Painel: a receber no mês, recebido no mês, em atraso (quem e há quantos dias), vencem em 7 dias
- Cobrar pelo WhatsApp: abre a conversa com a mensagem pronta (valor, vencimento, Pix). **Não envia sozinho.**
- Marcar como paga / desfazer, filtros por mês e status, exportar CSV
- Limite de clientes por plano aplicado no banco: Básico 30 (R$ 29,90), Pro 100 (R$ 49,90), Plus ilimitado (R$ 69,90)

## O que NÃO faz (ainda)
- Não recebe dinheiro dos clientes finais (você recebe como já faz e marca como paga)
- Não envia WhatsApp/e-mail automático (exigiria API paga de WhatsApp e um backend agendado)
- Não cobra a assinatura do SEU cliente: no começo, receba por Pix e troque o plano dele pelo SQL (abaixo).
  Dá para integrar o Mercado Pago depois, como no projeto Nexa IA.

## Passo 1 — Supabase (grátis)
1. Crie um projeto em https://supabase.com (plano Free).
2. **SQL Editor → New query**: cole `supabase/migrations/001_schema.sql` e clique em **Run**.
3. **Authentication → URL Configuration**:
   - Site URL: `https://SEU-USUARIO.github.io/NOME-DO-REPO/`
   - Redirect URLs: `https://SEU-USUARIO.github.io/NOME-DO-REPO/**` e `http://localhost:5173/**`
4. **Project Settings → API**: copie a **Project URL** e a **anon public key**.

## Passo 2 — Publicar (modo simples, sem GitHub Actions)
Use o **`cobrafacil-site.zip`** (site já compilado):
1. Extraia e abra `config.js`; preencha `SUPABASE_URL` e `SUPABASE_ANON_KEY` (dados públicos).
2. Envie o conteúdo extraído (`index.html`, `config.js`, `assets/`, `.nojekyll`) para a **raiz** de um repositório.
3. **Settings → Pages → Deploy from a branch → main → / (root)**.
4. Abra `https://SEU-USUARIO.github.io/NOME-DO-REPO/` após 1–2 minutos.

Alternativa: envie o código-fonte (`cobrafacil.zip`) com **Settings → Pages → Source: GitHub Actions** e crie os
secrets `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. Localmente: `npm install && npm run dev`.

## Gerenciar planos dos seus clientes (SQL Editor)
```sql
update public.profiles set plan = 'pro' where email = 'cliente@email.com';  -- basico | pro | plus
```
Quem muda o plano é só você; o usuário não consegue alterar o próprio plano (privilégios de coluna no banco).

## Segurança
RLS em todas as tabelas (cada conta só vê os próprios dados), cobranças só para clientes da própria conta,
plano protegido contra edição pelo navegador, limite de clientes no banco, nenhuma chave secreta no site.
Textos de Termos e Privacidade são modelos: revise com um advogado (LGPD).
