# Como ativar os pagamentos reais do CaixaMEI Pro na Vercel

O backend do **CaixaMEI Pro** já está pronto na pasta `api/` (sem dependências pesadas — roda direto nas Vercel Serverless Functions). Para começar a cobrar com **Pix e Cartão** pelo Mercado Pago e liberar automaticamente os 3 recursos Pro (**Leitor de Nota com IA**, **Resumo DASN em PDF** e **Backup/Restauração .json**), configure apenas 5 variáveis de ambiente na Vercel:

## 1. Criar banco de assinaturas grátis na Vercel (Upstash Redis)
1. Abra seu projeto **caixa-mei** no painel da [Vercel](https://vercel.com).
2. Vá na aba **Storage** → clique em **Create Database** → escolha **Upstash** (Redis — plano grátis).
3. Conecte ao projeto `caixa-mei`. A Vercel cria automaticamente `KV_REST_API_URL` e `KV_REST_API_TOKEN` (ou `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`).

## 2. Criar credenciais no Mercado Pago (Pix + Cartão)
1. Acesse [Mercado Pago Developers](https://www.mercadopago.com.br/developers/panel) → **Suas integrações** → **Criar aplicação** (Checkout Pro).
2. Copie o **Access Token de Produção** (`APP_USR-...`).
3. Em **Webhooks**, cadastre a URL:
   `https://caixa-mei-amber.vercel.app/api/webhook`
   e marque o evento **Pagamentos (`payment`)**. Copie a **Assinatura secreta** gerada.

## 3. Adicionar as variáveis na Vercel
No painel do projeto na Vercel, vá em **Settings → Environment Variables** e adicione:

| Variável | Valor |
| :--- | :--- |
| `MP_ACCESS_TOKEN` | Seu Access Token do Mercado Pago |
| `MP_WEBHOOK_SECRET` | Sua assinatura secreta de Webhooks do Mercado Pago |
| `GEMINI_API_KEY` | Sua chave da API Gemini (usada no servidor para o Leitor de Nota Pro) |
| `SESSION_SECRET` | Uma senha aleatória longa (ex.: 32+ caracteres) para assinar tokens Pro |
| `ADMIN_EMAILS` | Seu(s) e-mail(s) de desenvolvedor (separados por vírgula) — libera o Pro grátis e vitalício para você! |
| `APP_URL` | `https://caixa-mei-amber.vercel.app` |

## 4. Fazer Redeploy
Clique em **Deployments → Redeploy** na Vercel (ou envie um commit no GitHub). Pronto! Os pagamentos via Pix e Cartão já ativam o plano Pro automaticamente.
