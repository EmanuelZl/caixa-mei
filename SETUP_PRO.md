# Configuração do CaixaMEI Pro (Kiwify + Webhook + Firebase)

O CaixaMEI usa checkout da **Kiwify** (Pix e Cartão) para assinaturas do **Plano Pro** (**R$ 9,90/mês** e **R$ 79,90/ano**) com liberação automática via webhook (`/api/kiwify-webhook`), além do **Painel Admin** dentro do próprio app (Firestore) e do card opcional de **Doação via Pix** em Ajustes.

## 1. Ativar liberação automática via Webhook da Kiwify

Para o webhook salvar automaticamente quem pagou na Kiwify:

1. **Banco KV gratuito na Vercel (Upstash Redis):**
   - No projeto **caixa-mei** na [Vercel](https://vercel.com), vá em **Storage → Create Database → Upstash → Redis** (plano grátis).
   - Conecte ao projeto `caixa-mei` — a Vercel cria automaticamente as variáveis `KV_REST_API_URL` e `KV_REST_API_TOKEN` (ou `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`).
2. **Token do Webhook na Vercel:**
   - Em **Settings → Environment Variables**, crie a variável **`KIWIFY_WEBHOOK_TOKEN`** com o token/segredo do seu webhook na Kiwify (ou uma senha forte sem espaços) e faça **Redeploy**.
3. **Criar o Webhook na Kiwify:**
   - No painel da Kiwify, vá em **Apps → Webhooks → Criar webhook**.
   - **URL:** `https://caixa-mei-amber.vercel.app/api/kiwify-webhook?token=SEU_KIWIFY_WEBHOOK_TOKEN`
     *(o endpoint também valida automaticamente a assinatura HMAC-SHA1 `signature` da Kiwify usando o mesmo `KIWIFY_WEBHOOK_TOKEN`)*.
   - **Eventos recomendados:** `Compra aprovada`, `Assinatura renovada`, `Compra reembolsada`, `Chargeback` e `Assinatura cancelada`.
   - *(Opcional)* Na página de obrigado do produto na Kiwify, você pode redirecionar para `https://caixa-mei-amber.vercel.app/?payment=success`.

> **Dica:** Mesmo antes de conectar o Redis/Webhook, você também pode liberar ou renovar qualquer cliente em segundos pelo **Painel Admin** dentro da aba **Ajustes** do próprio CaixaMEI (quando logado com seu e-mail de desenvolvedor).

## 2. Variáveis de Ambiente na Vercel

| Variável | Obrigatória? | Para que serve |
| :--- | :--- | :--- |
| `ADMIN_EMAILS` | Sim | Seus e-mails de desenvolvedor (acesso Pro + Painel Admin) |
| `SESSION_SECRET` | Sim | Chave aleatória usada para assinar os tokens Pro |
| `APP_URL` | Sim | `https://caixa-mei-amber.vercel.app` |
| `KIWIFY_WEBHOOK_TOKEN` | Para webhook Kiwify | Token/segredo que autentica as notificações da Kiwify |
| `KV_REST_API_URL` + `KV_REST_API_TOKEN` | Para webhook automático | Banco Upstash Redis conectado na Vercel para salvar assinaturas |
| `GEMINI_API_KEY` | Para IA no servidor | Sua chave da API Gemini para o Leitor de Nota Pro funcionar sem o cliente configurar chave |
| `PRO_EMAILS` | Opcional | Lista manual de e-mails Pro (`cliente@gmail.com:mensal:2027-01-21`) |

## 3. Firebase (Login + Nuvem + Painel Admin)

O projeto Firebase **`caixa---mei`** já está conectado no CaixaMEI ([Firebase Console](https://console.firebase.google.com/project/caixa---mei)):
1. **Authentication → Sign-in method**: **E-mail/senha** e **Google** ativos.
2. **Authentication → Settings → Authorized domains**: **`caixa-mei-amber.vercel.app`** autorizado.
3. **Firestore Database → Regras (Rules)**: publicar o conteúdo de `firestore.rules`.
