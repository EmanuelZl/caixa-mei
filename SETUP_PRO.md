# Como liberar clientes CaixaMEI Pro (Pix Direto + Vercel)

O CaixaMEI já recebe pagamentos diretamente na sua **chave Pix** (com QR Code oficial, Pix Copia e Cola e envio de comprovante no WhatsApp) — sem precisar abrir conta em gateway nem pagar taxas.

## Como liberar um cliente após receber o Pix
1. O cliente paga o Pix (**R$ 9,90/mês** ou **R$ 79,90/ano**) e envia o comprovante + e-mail dele no seu WhatsApp.
2. Abra o projeto **caixa-mei** na [Vercel](https://vercel.com) → **Settings → Environment Variables**.
3. Crie ou edite a variável **`PRO_EMAILS`** adicionando o e-mail do cliente (separados por vírgula):
   - Sem data fixa: `cliente@gmail.com`
   - Com validade (recomendado): `cliente@gmail.com:mensal:2027-01-21` ou `maria@gmail.com:anual:2027-12-21`
4. Salve e clique em **Deployments → Redeploy**.
5. Assim que o cliente clicar em **"Já sou Pro — Ativar"** e digitar o e-mail dele, o plano Pro libera automaticamente!

## Variáveis de Ambiente na Vercel

| Variável | Obrigatória? | Para que serve |
| :--- | :--- | :--- |
| `ADMIN_EMAILS` | Sim (para você) | Seus e-mails de desenvolvedor (acesso Pro vitalício grátis) |
| `PRO_EMAILS` | Conforme vender | E-mails de clientes que pagaram via Pix |
| `SESSION_SECRET` | Sim | Chave aleatória usada para assinar os tokens Pro |
| `GEMINI_API_KEY` | Para IA no servidor | Sua chave da API Gemini para o Leitor de Nota Pro funcionar sem o cliente configurar chave |
| `APP_URL` | Sim | `https://caixa-mei-amber.vercel.app` |
| `MP_ACCESS_TOKEN` / `KV_REST_API_*` | Opcional | Só se no futuro quiser automatizar checkout com Mercado Pago + Upstash Redis |

## Configurar Firebase (Login + Nuvem isolada por usuário)
O projeto Firebase **`caixa---mei`** já está conectado no CaixaMEI. Para finalizar no [Firebase Console](https://console.firebase.google.com/project/caixa---mei):
1. **Authentication → Sign-in method**: ative **E-mail/senha** e **Google**.
2. **Authentication → Settings → Authorized domains**: adicione **`caixa-mei-amber.vercel.app`** (sem `https://`).
3. **Firestore Database**: clique em **Criar banco de dados** (plano gratuito Spark, região `southamerica-east1`).
4. **Firestore Database → Regras (Rules)**: cole o conteúdo do arquivo `firestore.rules` deste repositório e clique em **Publicar**.

