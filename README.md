# CaixaMEI (PWA Instalável — Modelo Freemium)

Aplicativo web instalável (PWA) feito para **MEIs, Nanoempreendedores e Microempresas**, funcionando em iPhone, Android e navegador sem burocracia e com suporte offline.

## Plano Grátis
- **Separação PJ x Pessoal:** registre e edite entradas da empresa, despesas do negócio e gastos pessoais.
- **Termômetro do Teto Anual:** alterne entre MEI (R$ 110 mil), MEI Clássico (R$ 81 mil), Nanoempreendedor (R$ 55 mil), MEI Caminhoneiro (R$ 251,6 mil) e Microempresa — ME (R$ 360 mil), com cálculo proporcional pelo mês de abertura do CNPJ.
- **Cobranças via Pix + WhatsApp:** cadastre e edite valores a receber, gere mensagem pronta com sua chave Pix e lance automaticamente no Caixa PJ ao marcar como pago.
- **Calculadora e Checklist DAS-MEI 2026 + Exportação CSV:** controle das 12 guias mensais e planilha CSV grátis.

## Plano CaixaMEI Pro
- **Leitor de Nota / Recibo com IA:** tire foto de cupons ou comprovantes Pix e preencha o lançamento automaticamente via servidor seguro (`/api/scan-receipt`).
- **Resumo Declaração Anual (DASN) em PDF:** relatório formatado pronto para o contador.
- **Backup e Restauração (.json):** salve uma cópia de segurança dos seus dados e restaure em qualquer celular ou navegador.

## Configuração de Pagamentos e Modo Desenvolvedor
Consulte [SETUP_PRO.md](./SETUP_PRO.md) para ativar o Mercado Pago (Pix + Cartão), Upstash Redis, Gemini no servidor e o acesso gratuito vitalício de desenvolvedor (`ADMIN_EMAILS`) na Vercel.
