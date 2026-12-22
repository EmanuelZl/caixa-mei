# CaixaMEI (PWA Instalável — Modelo Freemium)

Aplicativo web instalável (PWA) feito para **MEIs, Nanoempreendedores e Microempresas**, funcionando em iPhone, Android e navegador sem burocracia e com suporte offline.

🔗 **Acesse o aplicativo:** [caixa-mei-amber.vercel.app](https://caixa-mei-amber.vercel.app/)

## Plano Grátis
- **Separação PJ x Pessoal:** registre e edite entradas da empresa, despesas do negócio e gastos pessoais.
- **Termômetro do Teto Anual:** alterne entre MEI (R$ 110 mil), MEI Clássico (R$ 81 mil), Nanoempreendedor (R$ 55 mil), MEI Caminhoneiro (R$ 251,6 mil) e Microempresa — ME (R$ 360 mil), com cálculo proporcional pelo mês de abertura do CNPJ.
- **Cobranças via Pix + WhatsApp:** cadastre e edite valores a receber, gere mensagem pronta com sua chave Pix e lance automaticamente no Caixa PJ ao marcar como pago.
- **Calculadora e Checklist DAS-MEI 2026 + Exportação CSV:** controle das 12 guias mensais e planilha CSV grátis.

## Plano CaixaMEI Pro
- **Leitor de Notas / Recibos com IA:** tire foto de cupons fiscais ou comprovantes Pix e preencha o lançamento automaticamente.
- **Resumo da Declaração Anual (DASN) em PDF:** gere relatório completo e formatado pronto para enviar ao contador.
- **Backup e Restauração (.json):** salve uma cópia de segurança completa dos seus dados e restaure quando precisar.
- **Backup Automático na Nuvem (Firebase):** sincronização automática e isolada por usuário entre celular e computador, protegida por regras de segurança (`firestore.rules`).

## Instalação no celular (PWA)
- **iPhone (Safari):** toque em **Compartilhar** → **Adicionar à Tela de Início**.
- **Android (Chrome):** toque em **⋮** → **Instalar aplicativo**.

## Configuração (Desenvolvedor)
Consulte [SETUP_PRO.md](./SETUP_PRO.md) para detalhes sobre variáveis de ambiente na Vercel, liberação de clientes Pro via Painel Admin e configuração do Firebase.
