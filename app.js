const STORAGE_KEY = 'caixamei_pwa_v1';

const REGIMES = {
  mei_110: { label: 'MEI — Limite R$ 110.000,00/ano', limit: 110000 },
  mei_81: { label: 'MEI Clássico — Limite R$ 81.000,00/ano', limit: 81000 },
  nano_55: { label: 'Nanoempreendedor — Limite R$ 55.000,00/ano', limit: 55000 },
  mei_caminhoneiro: { label: 'MEI Caminhoneiro — Limite R$ 251.600,00/ano', limit: 251600 },
  me_360: { label: 'Microempresa (ME) — Limite R$ 360.000,00/ano', limit: 360000 }
};

const DAS_2026 = {
  padrao: {
    comercio: { total: 82.05, detail: 'INSS 5% (R$ 81,05) + ICMS (R$ 1,00)' },
    servicos: { total: 86.05, detail: 'INSS 5% (R$ 81,05) + ISS (R$ 5,00)' },
    ambos: { total: 87.05, detail: 'INSS 5% (R$ 81,05) + ICMS (R$ 1) + ISS (R$ 5)' }
  },
  caminhoneiro: {
    comercio: { total: 195.52, detail: 'INSS 12% (R$ 194,52) + ICMS (R$ 1,00)' },
    servicos: { total: 199.52, detail: 'INSS 12% (R$ 194,52) + ISS (R$ 5,00)' },
    ambos: { total: 200.52, detail: 'INSS 12% (R$ 194,52) + ICMS (R$ 1) + ISS (R$ 5)' }
  }
};

function getDasInfo() {
  const regime = state.config.regime || 'mei_110';
  const activity = state.config.activity || 'servicos';
  if (regime === 'nano_55') {
    return {
      total: 0,
      displayTotal: 'Isento',
      cardValue: 'Isento',
      detail: 'Isento de DAS-MEI (Pessoa Física)',
      notice: 'Nanoempreendedor atua como Pessoa Física e não paga guia DAS-MEI.'
    };
  }
  if (regime === 'me_360') {
    const customMe = state.config.dasCustom && Number(state.config.dasValue) > 0 ? Number(state.config.dasValue) : 0;
    if (customMe > 0) {
      return {
        total: customMe,
        displayTotal: fmtBRL(customMe) + '/mês',
        cardValue: fmtBRL(customMe),
        detail: 'Estimativa mensal informada em Ajustes (Simples Nacional)',
        notice: 'Na Microempresa (ME), o DAS varia conforme o faturamento mensal (Simples Nacional). Exibindo o valor estimado salvo em Ajustes.'
      };
    }
    return {
      total: 0,
      displayTotal: 'Variável (Simples Nacional)',
      cardValue: 'Variável',
      detail: 'Alíquota variável sobre faturamento mensal',
      notice: 'Na Microempresa (ME), o DAS varia conforme o faturamento do mês (Simples Nacional). Para exibir uma estimativa aqui, informe o valor em Ajustes.'
    };
  }
  const table = regime === 'mei_caminhoneiro' ? DAS_2026.caminhoneiro : DAS_2026.padrao;
  const entry = table[activity] || table.servicos;
  const customMei = state.config.dasCustom && Number(state.config.dasValue) > 0 ? Number(state.config.dasValue) : 0;
  if (customMei > 0 && Math.abs(customMei - entry.total) > 0.001) {
    return {
      total: customMei,
      displayTotal: fmtBRL(customMei) + '/mês',
      cardValue: fmtBRL(customMei),
      detail: `Valor personalizado em Ajustes (padrão 2026: ${fmtBRL(entry.total)})`,
      notice: 'Exibindo o valor personalizado salvo em Ajustes. Altere a atividade acima para voltar ao cálculo automático de 2026.'
    };
  }
  return {
    total: entry.total,
    displayTotal: fmtBRL(entry.total) + '/mês',
    cardValue: fmtBRL(entry.total),
    detail: entry.detail,
    notice: ''
  };
}

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function defaultSubscription() {
  return {
    active: false,
    isAdmin: false,
    plan: '',
    email: '',
    expiresAt: '',
    token: ''
  };
}

function defaultState() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    config: {
      name: 'CaixaMEI — Meu Negócio',
      pix: 'meunegocio@pix.com.br',
      dasValue: 86.05,
      dasCustom: false,
      activity: 'servicos',
      regime: 'mei_110',
      startMonth: 0,
      geminiApiKey: ''
    },
    subscription: defaultSubscription(),
    transactions: [
      { id: 1, type: 'entrada_pj', desc: 'Serviço mensal — Clínica Sorriso', category: 'Serviços', amount: 4200, date: today },
      { id: 2, type: 'entrada_pj', desc: 'Venda de kit instalação — Loja Central', category: 'Comércio / Vendas', amount: 1850, date: today },
      { id: 3, type: 'entrada_pj', desc: 'Consultoria técnica — Mercado Bom Preço', category: 'Serviços', amount: 3100, date: today },
      { id: 4, type: 'saida_pj', desc: 'Compra de ferramentas e insumos', category: 'Material / Insumo', amount: 680, date: today },
      { id: 5, type: 'saida_pj', desc: 'Combustível visitas técnicas', category: 'Transporte / Combustível', amount: 240, date: today },
      { id: 6, type: 'pessoal', desc: 'Supermercado da família', category: 'Despesa Pessoal', amount: 520, date: today }
    ],
    billings: [
      { id: 101, client: 'Fernanda Costa', phone: '11988887777', desc: 'Manutenção preventiva', amount: 450, status: 'atrasado' },
      { id: 102, client: 'Padaria Pão Quente', phone: '11977776666', desc: 'Instalação elétrica', amount: 1200, status: 'pendente' },
      { id: 103, client: 'Lucas Mendes', phone: '11966665555', desc: 'Revisão técnica', amount: 320, status: 'pago' }
    ],
    dasPaid: [true, true, true, true, true, true, true, true, true, true, true, false]
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : defaultState();
    if (!parsed.subscription || typeof parsed.subscription !== 'object') {
      parsed.subscription = defaultSubscription();
    }
    return parsed;
  } catch {
    return defaultState();
  }
}

let state = loadState();
let currentTab = 'resumo';
let currentFilter = 'todos';
let deferredPrompt = null;

const PRO_FEATURE_MESSAGES = {
  ai_receipt: 'O Leitor de Nota / Recibo com IA é exclusivo do CaixaMEI Pro.',
  pdf_export: 'O Resumo da Declaração Anual (DASN) em PDF é exclusivo do CaixaMEI Pro. A exportação em CSV continua grátis!',
  backup_restore: 'O Backup e Restauração (.json) é exclusivo do CaixaMEI Pro.',
  cloud_sync: 'A Sincronização na Nuvem (Firebase) é exclusiva do CaixaMEI Pro.'
};

function isPro() {
  const sub = state.subscription;
  if (!sub || !sub.active) return false;
  if (sub.expiresAt && !isNaN(new Date(sub.expiresAt).getTime())) {
    return new Date(sub.expiresAt).getTime() > Date.now();
  }
  return true;
}

function requirePro(featureKey, onAllowed) {
  if (isPro()) {
    onAllowed();
    return;
  }
  openProModal(PRO_FEATURE_MESSAGES[featureKey] || 'Recurso exclusivo do CaixaMEI Pro.');
}

function saveState(skipCloud) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
  if (!skipCloud && typeof scheduleCloudPush === 'function') {
    scheduleCloudPush();
  }
}

function fmtBRL(value) {
  return Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function fmtInputBRL(value) {
  return Number(value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function parseBRL(str) {
  if (typeof str === 'number') return str;
  const raw = String(str || '').trim().replace(/^R\$\s*/i, '');
  if (!raw) return NaN;
  const isNeg = raw.startsWith('-');
  const unsigned = raw.replace(/^-+/, '').replace(/\s+/g, '');
  let normalized;
  if (unsigned.includes(',') && unsigned.includes('.')) {
    if (unsigned.lastIndexOf('.') > unsigned.lastIndexOf(',')) {
      normalized = unsigned.replace(/,/g, '');
    } else {
      normalized = unsigned.replace(/\./g, '').replace(',', '.');
    }
  } else if (unsigned.includes(',')) {
    normalized = unsigned.replace(',', '.');
  } else if (/^\d+\.\d{1,2}$/.test(unsigned)) {
    normalized = unsigned;
  } else {
    normalized = unsigned.replace(/\./g, '');
  }
  normalized = normalized.replace(/[^0-9.]/g, '');
  if (!normalized) return NaN;
  const num = parseFloat((isNeg ? '-' : '') + normalized);
  return isNaN(num) ? NaN : num;
}

function formatBRLWhileTyping(raw, inputEvent) {
  let str = String(raw || '').trim();
  if (!str) return '';
  const isNeg = str.startsWith('-');
  str = str.replace(/^-+/, '');

  const isDelete = inputEvent && typeof inputEvent.inputType === 'string' && inputEvent.inputType.startsWith('delete');
  const typedDot = inputEvent && inputEvent.inputType === 'insertText' && inputEvent.data === '.';

  if (typedDot && !str.includes(',')) {
    const lastDot = str.lastIndexOf('.');
    if (lastDot !== -1) {
      str = str.slice(0, lastDot).replace(/\./g, '') + ',' + str.slice(lastDot + 1);
    }
  } else if (!isDelete) {
    if (str.includes(',') && str.includes('.') && str.lastIndexOf('.') > str.lastIndexOf(',')) {
      const lastDot = str.lastIndexOf('.');
      str = str.slice(0, lastDot).replace(/,/g, '').replace(/\./g, '') + ',' + str.slice(lastDot + 1);
    } else if (!str.includes(',') && /^\d+\.\d{1,2}$/.test(str)) {
      str = str.replace('.', ',');
    }
  }

  const cleaned = str.replace(/[^\d,]/g, '');
  if (!cleaned) return isNeg ? '-' : '';
  const parts = cleaned.split(',');
  let intPart = parts[0].replace(/^0+(?=\d)/, '');
  if (!intPart && parts.length > 1) intPart = '0';
  const intFormatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const prefix = isNeg ? '-' : '';
  if (parts.length > 1) {
    return prefix + intFormatted + ',' + parts.slice(1).join('').slice(0, 2);
  }
  return prefix + intFormatted;
}

function bindCurrencyInputs() {
  document.querySelectorAll('.brl-input').forEach(input => {
    input.addEventListener('input', e => {
      input.value = formatBRLWhileTyping(input.value, e);
    });
    input.addEventListener('blur', () => {
      const val = parseBRL(input.value);
      if (!isNaN(val) && input.value.trim() !== '') {
        input.value = fmtInputBRL(val);
      }
    });
  });
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

document.getElementById('toast').addEventListener('click', () => {
  clearTimeout(window._toastTimer);
  document.getElementById('toast').classList.add('hidden');
});

function renderTabs() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === currentTab);
  });
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === 'tab-' + currentTab);
  });
}

function renderSummary() {
  document.getElementById('bizTitle').textContent = state.config.name;
  const regimeKey = state.config.regime || 'mei_110';
  document.getElementById('regimeSelect').value = regimeKey;
  const regime = REGIMES[regimeKey] || REGIMES.mei_110;

  const entradasPj = state.transactions.filter(t => t.type === 'entrada_pj').reduce((s, t) => s + t.amount, 0);
  const saidasPj = state.transactions.filter(t => t.type === 'saida_pj').reduce((s, t) => s + t.amount, 0);
  const pessoal = state.transactions.filter(t => t.type === 'pessoal').reduce((s, t) => s + t.amount, 0);
  const lucroPj = entradasPj - saidasPj;

  const now = new Date();
  const currentMonthIdx = now.getMonth();
  const currentMonthKey = `${now.getFullYear()}-${String(currentMonthIdx + 1).padStart(2, '0')}`;
  const startMonthIdx = Number(state.config.startMonth || 0);
  const startSel = document.getElementById('startMonthSelect');
  if (startSel) startSel.value = String(startMonthIdx);

  const activeMonthsInYear = Math.max(1, 12 - startMonthIdx);
  const proportionalLimit = (regime.limit / 12) * activeMonthsInYear;
  const monthlyCap = regime.limit / 12;
  const faturadoMes = state.transactions
    .filter(t => t.type === 'entrada_pj' && String(t.date || '').startsWith(currentMonthKey))
    .reduce((s, t) => s + t.amount, 0);
  const saldoMensal = monthlyCap - faturadoMes;

  const pct = Math.min(100, (entradasPj / proportionalLimit) * 100);
  const restante = Math.max(0, proportionalLimit - entradasPj);

  const limitInfo = startMonthIdx > 0
    ? `Teto proporcional (${activeMonthsInYear}m): ${fmtBRL(proportionalLimit)}`
    : regime.label;
  document.getElementById('regimeLabel').textContent = `${limitInfo} • ${MONTHS[currentMonthIdx]}/${now.getFullYear()}`;
  document.getElementById('tetoFaturado').textContent = fmtBRL(entradasPj);
  document.getElementById('tetoRestante').textContent = fmtBRL(restante);

  const mediaEl = document.getElementById('tetoMedia');
  if (saldoMensal >= 0) {
    document.getElementById('tetoMediaLabel').textContent = `Cota de ${MONTHS[currentMonthIdx]} (teto ${fmtBRL(monthlyCap)})`;
    mediaEl.textContent = fmtBRL(saldoMensal) + ' livre';
    mediaEl.className = 'text-success';
  } else {
    document.getElementById('tetoMediaLabel').textContent = `Cota de ${MONTHS[currentMonthIdx]} (teto ${fmtBRL(monthlyCap)})`;
    mediaEl.textContent = `Excedeu ${fmtBRL(Math.abs(saldoMensal))}`;
    mediaEl.className = 'text-danger';
  }

  const bar = document.getElementById('tetoBar');
  const badge = document.getElementById('tetoBadge');
  const rawPct = proportionalLimit > 0 ? (entradasPj / proportionalLimit) * 100 : 0;
  const visualPct = entradasPj >= proportionalLimit ? 100 : Math.max(0, Math.min(100, rawPct));
  bar.style.width = visualPct === 100 ? '100%' : visualPct.toFixed(1) + '%';
  const track = bar.parentElement;
  if (track) track.setAttribute('aria-valuenow', String(Math.round(visualPct)));

  if (entradasPj > proportionalLimit) {
    bar.style.background = 'var(--danger)';
    badge.style.background = 'var(--danger)';
    badge.style.color = '#fff';
    badge.textContent = regimeKey === 'nano_55' ? 'Estourado — Migrar p/ MEI!' : `Teto ultrapassado (${rawPct.toFixed(0)}%)!`;
  } else if (pct >= 90) {
    bar.style.background = 'var(--danger)';
    badge.style.background = 'var(--danger)';
    badge.style.color = '#fff';
    badge.textContent = pct.toFixed(1) + '% — Atenção!';
  } else if (pct >= 70) {
    bar.style.background = 'var(--warning)';
    badge.style.background = 'var(--warning)';
    badge.style.color = '#fff';
    badge.textContent = pct.toFixed(1) + '% — Alerta';
  } else {
    bar.style.background = 'var(--success)';
    badge.style.background = 'var(--success)';
    badge.style.color = '#fff';
    badge.textContent = pct.toFixed(1) + '% — Seguro';
  }

  document.getElementById('kpiEntradas').textContent = fmtBRL(entradasPj);
  document.getElementById('kpiSaidasPj').textContent = fmtBRL(saidasPj);
  document.getElementById('kpiLucro').textContent = fmtBRL(lucroPj);
  document.getElementById('kpiPessoal').textContent = fmtBRL(pessoal);

  document.querySelectorAll('.chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === currentFilter);
  });

  const listEl = document.getElementById('txList');
  const filtered = currentFilter === 'todos'
    ? state.transactions
    : state.transactions.filter(t => t.type === currentFilter);

  if (!filtered.length) {
    listEl.innerHTML = '<p class="help-text">Nenhum lançamento neste filtro.</p>';
    return;
  }

  const metaMap = {
    entrada_pj: { label: 'Entrada PJ', sign: '+', cls: 'text-success' },
    saida_pj: { label: 'Despesa PJ', sign: '-', cls: 'text-danger' },
    pessoal: { label: 'Pessoal', sign: '-', cls: 'text-warning' }
  };

  listEl.innerHTML = filtered.slice().reverse().map(t => {
    const meta = metaMap[t.type];
    return `
      <div class="tx-item">
        <div class="tx-main">
          <strong>${escapeHtml(t.desc)}</strong>
          <span>${meta.label} • ${escapeHtml(t.category)} • ${t.date}</span>
        </div>
        <div class="tx-right">
          <span class="tx-amount ${meta.cls}">${meta.sign} ${fmtBRL(t.amount)}</span>
          <button type="button" class="icon-btn" onclick="editTx(${t.id})" aria-label="Editar lançamento" title="Editar">✎</button>
          <button type="button" class="icon-btn icon-btn-danger" onclick="deleteTx(${t.id})" aria-label="Remover lançamento" title="Remover">✕</button>
        </div>
      </div>`;
  }).join('');
}

function renderBillings() {
  const pendentes = state.billings.filter(b => b.status !== 'pago').reduce((s, b) => s + b.amount, 0);
  document.getElementById('totalReceberBadge').textContent = 'A receber: ' + fmtBRL(pendentes);

  const list = document.getElementById('billingList');
  if (!state.billings.length) {
    list.innerHTML = '<p class="help-text">Nenhuma cobrança cadastrada.</p>';
    return;
  }

  const labels = { atrasado: 'Atrasado', pendente: 'Pendente', pago: 'Pago' };

  list.innerHTML = state.billings.map(b => `
    <div class="billing-item">
      <div class="billing-info">
        <strong>${escapeHtml(b.client)}</strong>
        <span class="badge badge-neutral">${labels[b.status]}</span>
        <div class="eyebrow">${escapeHtml(b.desc)} • <strong>${fmtBRL(b.amount)}</strong></div>
      </div>
      <div class="action-row">
        ${b.status !== 'pago' ? `
          <button type="button" class="btn btn-primary" onclick="prepareWhatsApp(${b.id})">Cobrar WhatsApp</button>
          <button type="button" class="btn btn-outline" onclick="markPaid(${b.id})">Pago</button>
        ` : ''}
        <button type="button" class="icon-btn" onclick="editBilling(${b.id})" aria-label="Editar cobrança" title="Editar">✎</button>
        <button type="button" class="icon-btn icon-btn-danger" onclick="deleteBilling(${b.id})" aria-label="Excluir cobrança" title="Excluir">✕</button>
      </div>
    </div>
  `).join('');
}

function renderDas() {
  const info = getDasInfo();
  const actEl = document.getElementById('dasActivitySelect');
  if (actEl) actEl.value = state.config.activity || 'servicos';

  document.getElementById('dasCalcTotal').textContent = info.displayTotal || (info.total > 0 ? fmtBRL(info.total) + '/mês' : 'Isento / Variável');
  document.getElementById('dasCalcBreakdown').textContent = info.detail;

  const noticeEl = document.getElementById('dasNotice');
  if (info.notice) {
    noticeEl.textContent = info.notice;
    noticeEl.classList.remove('hidden');
  } else {
    noticeEl.classList.add('hidden');
  }

  const paidCount = state.dasPaid.filter(Boolean).length;
  document.getElementById('dasProgressText').textContent = `${paidCount}/12 pagas`;

  const displayValue = info.cardValue || (info.total > 0 ? fmtBRL(info.total) : 'Variável');
  document.getElementById('dasGrid').innerHTML = MONTHS.map((m, idx) => {
    const paid = state.dasPaid[idx];
    return `
      <button type="button" class="das-card ${paid ? 'paid' : ''}" onclick="toggleDas(${idx})">
        <div class="das-head">
          <span>${m}</span>
          <span class="${paid ? 'text-success' : 'text-warning'}">${paid ? 'Pago ✓' : 'Aberto'}</span>
        </div>
        <div class="das-sub">Venc. 20/${String(idx + 1).padStart(2, '0')} • ${displayValue}</div>
      </button>`;
  }).join('');

  const servicos = state.transactions
    .filter(t => t.type === 'entrada_pj' && t.category === 'Serviços')
    .reduce((s, t) => s + t.amount, 0);
  const comercio = state.transactions
    .filter(t => t.type === 'entrada_pj' && t.category !== 'Serviços')
    .reduce((s, t) => s + t.amount, 0);

  document.getElementById('dasnServicos').textContent = fmtBRL(servicos);
  document.getElementById('dasnComercio').textContent = fmtBRL(comercio);
  document.getElementById('dasnTotal').textContent = fmtBRL(servicos + comercio);
}

function renderConfig() {
  document.getElementById('cfgName').value = state.config.name;
  document.getElementById('cfgPix').value = state.config.pix;
  const info = getDasInfo();
  const cfgDasEl = document.getElementById('cfgDasValue');
  const effectiveDas = state.config.dasCustom ? Number(state.config.dasValue || 0) : info.total;
  cfgDasEl.value = effectiveDas > 0 ? fmtInputBRL(effectiveDas) : '';
  cfgDasEl.placeholder = state.config.regime === 'me_360'
    ? 'Opcional — estimativa Simples Nacional'
    : 'Vazio usa valor automático 2026';
  const keyEl = document.getElementById('cfgGeminiKey');
  if (keyEl) keyEl.value = state.config.geminiApiKey || '';

  const backupBadge = document.getElementById('backupStatusBadge');
  if (backupBadge) {
    if (state.config.lastBackupAt) {
      const dt = new Date(state.config.lastBackupAt);
      backupBadge.textContent = isNaN(dt.getTime())
        ? 'Backup salvo'
        : 'Último backup: ' + dt.toLocaleDateString('pt-BR') + ' ' + dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } else {
      backupBadge.textContent = 'Sem backup ainda';
    }
  }
}

function renderProUI() {
  const pro = isPro();
  document.querySelectorAll('[data-pro-lock]').forEach(el => {
    el.classList.toggle('hidden', pro);
  });

  const planCard = document.getElementById('planCard');
  const planBadge = document.getElementById('planBadge');
  const planSubtitle = document.getElementById('planSubtitle');
  const openProBtn = document.getElementById('openProModalBtn');
  const verifyProBtn = document.getElementById('verifyProBtn');
  const logoutProBtn = document.getElementById('logoutProBtn');

  if (!planCard || !planBadge) return;

  if (pro) {
    const sub = state.subscription;
    const planLabel = sub.isAdmin || sub.plan === 'developer'
      ? 'Administrador (Desenvolvedor Vitalício)'
      : (sub.plan === 'lifetime' ? 'Pro Vitalício' : (sub.plan === 'annual' ? 'Pro Anual' : (sub.plan === 'weekly' ? 'Pro Semanal' : 'Pro Mensal')));
    const expDate = sub.expiresAt && !sub.isAdmin && sub.plan !== 'developer' && sub.plan !== 'lifetime' && !isNaN(new Date(sub.expiresAt).getTime())
      ? ` • Válido até ${new Date(sub.expiresAt).toLocaleDateString('pt-BR')}`
      : '';
    planCard.classList.add('highlight-card');
    planBadge.textContent = 'CaixaMEI Pro ✓';
    planBadge.className = 'badge badge-pro';
    planSubtitle.textContent = `${planLabel}${sub.email ? ' (' + sub.email + ')' : ''}${expDate} — IA nas notas, PDF, Backup e Nuvem liberados.`;
    openProBtn.textContent = 'Ver planos Pro';
    verifyProBtn.textContent = 'Atualizar status';
    logoutProBtn.classList.remove('hidden');
  } else {
    planCard.classList.remove('highlight-card');
    planBadge.textContent = 'Plano Grátis';
    planBadge.className = 'badge badge-neutral';
    planSubtitle.textContent = 'Controle diário, DAS e CSV grátis. Assine o Pro para liberar IA nas notas, PDF, Backup e Nuvem.';
    openProBtn.textContent = 'Assinar CaixaMEI Pro';
    verifyProBtn.textContent = 'Já sou Pro / Desenvolvedor';
    logoutProBtn.classList.add('hidden');
  }
  if (typeof renderAdminPanelUI === 'function') renderAdminPanelUI();
}

function renderAll() {
  renderTabs();
  renderSummary();
  renderBillings();
  renderDas();
  renderConfig();
  renderProUI();
  if (typeof renderCloudUI === 'function') renderCloudUI();
}

let pendingDeleteAction = null;
let lastFocusedEl = null;
const confirmModal = document.getElementById('confirmModal');
const confirmTitle = document.getElementById('confirmTitle');
const confirmMessage = document.getElementById('confirmMessage');
const confirmOkBtn = document.getElementById('confirmOkBtn');

function captureFocus() {
  if (document.activeElement && document.activeElement !== document.body) {
    lastFocusedEl = document.activeElement;
  }
}

function restoreFocus() {
  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function' && document.contains(lastFocusedEl)) {
    lastFocusedEl.focus();
  }
  lastFocusedEl = null;
}

function openConfirmModal(message, onConfirm, confirmLabel, titleText) {
  captureFocus();
  confirmTitle.textContent = titleText || 'Você deseja apagar?';
  confirmMessage.textContent = message;
  confirmOkBtn.textContent = confirmLabel || 'Sim, apagar';
  pendingDeleteAction = onConfirm;
  confirmModal.classList.remove('hidden');
  confirmOkBtn.focus();
}

function closeConfirmModal() {
  pendingDeleteAction = null;
  confirmModal.classList.add('hidden');
  restoreFocus();
}

document.getElementById('confirmCancelBtn').addEventListener('click', closeConfirmModal);
confirmOkBtn.addEventListener('click', () => {
  const action = pendingDeleteAction;
  closeConfirmModal();
  if (typeof action === 'function') action();
});
confirmModal.addEventListener('click', e => {
  if (e.target === confirmModal) closeConfirmModal();
});

window.deleteTx = function(id) {
  const tx = state.transactions.find(t => t.id === id);
  const label = tx ? `"${tx.desc}" (${fmtBRL(tx.amount)})` : 'este lançamento';
  openConfirmModal(`Você deseja apagar ${label}?`, () => {
    state.transactions = state.transactions.filter(t => t.id !== id);
    saveState();
  renderAll();
    showToast('Lançamento apagado.');
  });
};

window.markPaid = function(id) {
  const b = state.billings.find(x => x.id === id);
  if (!b || b.status === 'pago') return;
  b.status = 'pago';
  state.transactions.push({
    id: Date.now(),
    type: 'entrada_pj',
    desc: `${b.desc} — ${b.client}`,
    category: 'Serviços',
    amount: b.amount,
    date: new Date().toISOString().slice(0, 10)
  });
  saveState();
  renderAll();
  showToast('Pagamento lançado no Caixa PJ!');
};

window.deleteBilling = function(id) {
  const b = state.billings.find(x => x.id === id);
  const label = b ? `a cobrança de "${b.client}" (${fmtBRL(b.amount)})` : 'esta cobrança';
  openConfirmModal(`Você deseja apagar ${label}?`, () => {
    state.billings = state.billings.filter(x => x.id !== id);
    saveState();
    renderBillings();
    showToast('Cobrança apagada.');
  });
};

window.prepareWhatsApp = function(id) {
  const b = state.billings.find(x => x.id === id);
  if (!b) return;
  const text = `Olá ${b.client}, tudo bem? Passando para lembrar do pagamento referente a "${b.desc}" no valor de ${fmtBRL(b.amount)}.\n\nChave Pix para pagamento:\n${state.config.pix}\n\nQualquer dúvida, estou à disposição! — ${state.config.name}`;
  const digits = (b.phone || '').replace(/\D/g, '');
  const phone = digits.startsWith('55') ? digits : (digits ? '55' + digits : '');

  document.getElementById('msgPreviewText').textContent = text;
  document.getElementById('waDirectLink').href = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  document.getElementById('msgPreviewBox').classList.remove('hidden');
  document.getElementById('msgPreviewBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

window.toggleDas = function(idx) {
  state.dasPaid[idx] = !state.dasPaid[idx];
  saveState();
  renderDas();
  showToast(state.dasPaid[idx] ? `DAS de ${MONTHS[idx]} marcado como pago.` : `DAS de ${MONTHS[idx]} reaberto.`);
};

// Navigation & Filters
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentTab = btn.dataset.tab;
    renderTabs();
  });
});

document.querySelectorAll('.chip').forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    renderSummary();
  });
});

document.getElementById('regimeSelect').addEventListener('change', e => {
  state.config.regime = e.target.value;
  state.config.dasCustom = false;
  const info = getDasInfo();
  state.config.dasValue = info.total;
  saveState();
  renderAll();
  showToast('Faixa e DAS 2026 atualizados.');
});

document.getElementById('startMonthSelect').addEventListener('change', e => {
  state.config.startMonth = Number(e.target.value) || 0;
  saveState();
  renderSummary();
  showToast('Mês de abertura do CNPJ atualizado!');
});

document.getElementById('dasActivitySelect').addEventListener('change', e => {
  state.config.activity = e.target.value;
  state.config.dasCustom = false;
  const info = getDasInfo();
  state.config.dasValue = info.total;
  saveState();
  renderAll();
  showToast('DAS 2026 recalculado!');
});

// Modal Lançamento (Criar e Editar)
const modal = document.getElementById('txModal');
let editingTxId = null;

function openModal() {
  captureFocus();
  editingTxId = null;
  document.getElementById('modalTitle').textContent = 'Novo Lançamento';
  document.getElementById('txForm').reset();
  const radio = document.querySelector('input[name="txType"][value="entrada_pj"]');
  if (radio) radio.checked = true;
  document.getElementById('txDate').value = new Date().toISOString().slice(0, 10);
  modal.classList.remove('hidden');
  document.getElementById('txDesc').focus();
}

window.editTx = function(id) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;
  captureFocus();
  editingTxId = id;
  document.getElementById('modalTitle').textContent = 'Editar Lançamento';
  const radio = document.querySelector(`input[name="txType"][value="${tx.type}"]`);
  if (radio) radio.checked = true;
  document.getElementById('txDesc').value = tx.desc || '';
  document.getElementById('txAmount').value = fmtInputBRL(tx.amount);
  document.getElementById('txCategory').value = tx.category || 'Serviços';
  document.getElementById('txDate').value = tx.date || new Date().toISOString().slice(0, 10);
  modal.classList.remove('hidden');
  document.getElementById('txDesc').focus();
};

function closeModal() {
  editingTxId = null;
  modal.classList.add('hidden');
  restoreFocus();
}

document.getElementById('openModalBtn').addEventListener('click', openModal);
document.getElementById('closeModalBtn').addEventListener('click', closeModal);
document.getElementById('cancelModalBtn').addEventListener('click', closeModal);
modal.addEventListener('click', e => {
  if (e.target === modal) closeModal();
});

// Modal Editar Cobrança
const billingModal = document.getElementById('billingModal');
let editingBillingId = null;

window.editBilling = function(id) {
  const b = state.billings.find(x => x.id === id);
  if (!b) return;
  captureFocus();
  editingBillingId = id;
  document.getElementById('editBillClient').value = b.client || '';
  document.getElementById('editBillPhone').value = b.phone || '';
  document.getElementById('editBillDesc').value = b.desc || '';
  document.getElementById('editBillAmount').value = fmtInputBRL(b.amount);
  const statusEl = document.getElementById('editBillStatus');
  statusEl.value = b.status || 'pendente';
  statusEl.disabled = b.status === 'pago';
  billingModal.classList.remove('hidden');
  document.getElementById('editBillClient').focus();
};

function closeBillingModal() {
  editingBillingId = null;
  billingModal.classList.add('hidden');
  restoreFocus();
}

document.getElementById('closeBillingModalBtn').addEventListener('click', closeBillingModal);
document.getElementById('cancelBillingModalBtn').addEventListener('click', closeBillingModal);
billingModal.addEventListener('click', e => {
  if (e.target === billingModal) closeBillingModal();
});

document.getElementById('editBillingForm').addEventListener('submit', e => {
  e.preventDefault();
  const b = state.billings.find(x => x.id === editingBillingId);
  if (!b) return;
  const client = document.getElementById('editBillClient').value.trim();
  const phone = document.getElementById('editBillPhone').value.trim();
  const desc = document.getElementById('editBillDesc').value.trim();
  const amount = parseBRL(document.getElementById('editBillAmount').value);
  if (!client || !desc) {
    showToast('Preencha o nome do cliente e o serviço.');
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    showToast('Digite um valor positivo maior que R$ 0,00.');
    document.getElementById('editBillAmount').focus();
    return;
  }
  b.client = client;
  b.phone = phone;
  b.desc = desc;
  b.amount = amount;
  if (b.status !== 'pago') {
    const newStatus = document.getElementById('editBillStatus').value;
    if (newStatus === 'pendente' || newStatus === 'atrasado') {
      b.status = newStatus;
    }
  }
  saveState();
  closeBillingModal();
  renderBillings();
  showToast('Cobrança atualizada!');
});

// AI Receipt Scanner (Gemini Interactions API + Manual Fill)
const scanModal = document.getElementById('scanModal');
const scanPreviewWrap = document.getElementById('scanPreviewWrap');
const scanResultForm = document.getElementById('scanResultForm');
const scanThumb = document.getElementById('scanThumb');

function openScanModal() {
  captureFocus();
  scanPreviewWrap.classList.add('hidden');
  scanResultForm.classList.add('hidden');
  scanThumb.classList.add('hidden');
  document.getElementById('receiptFileInput').value = '';
  scanModal.classList.remove('hidden');
  document.getElementById('manualFillBtn').focus();
}

function closeScanModal() {
  scanModal.classList.add('hidden');
  restoreFocus();
}

function fillScanForm(data, subtitle, isError) {
  const titleEl = document.getElementById('scanStatusTitle');
  const subEl = document.getElementById('scanStatusSub');
  titleEl.textContent = isError ? 'Não foi possível ler automaticamente' : 'Nota lida com sucesso!';
  subEl.textContent = subtitle || 'Confira os dados antes de confirmar.';
  const radio = document.querySelector(`input[name="scanType"][value="${data.type}"]`);
  if (radio) radio.checked = true;
  document.getElementById('scanDesc').value = data.desc || 'Nota fiscal';
  const numAmount = Number(data.amount || 0);
  document.getElementById('scanAmount').value = numAmount > 0 ? fmtInputBRL(numAmount) : '';
  document.getElementById('scanAmount').placeholder = 'Digite o valor (ex: 50,00)';
  document.getElementById('scanCategory').value = data.category || 'Material / Insumo';
  document.getElementById('scanDate').value = data.date || new Date().toISOString().slice(0, 10);
  scanResultForm.classList.remove('hidden');
  if (numAmount <= 0) {
    setTimeout(() => document.getElementById('scanAmount').focus(), 100);
  }
}

function compressImageDataUrl(dataUrl) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
        else { w = Math.round((w * maxDim) / h); h = maxDim; }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const out = canvas.toDataURL('image/jpeg', 0.82);
      resolve({ base64: out.split(',')[1], mimeType: 'image/jpeg' });
    };
    img.onerror = () => {
      const parts = String(dataUrl).split(',');
      const mimeMatch = parts[0].match(/data:([^;]+);/);
      resolve({ base64: parts[1] || '', mimeType: mimeMatch ? mimeMatch[1] : 'image/jpeg' });
    };
    img.src = dataUrl;
  });
}

function extractInteractionText(payload) {
  if (!payload || typeof payload !== 'object') return '';
  if (typeof payload.output_text === 'string' && payload.output_text.trim()) {
    return payload.output_text;
  }
  if (Array.isArray(payload.steps)) {
    const texts = [];
    for (const step of payload.steps) {
      if (Array.isArray(step.content)) {
        for (const part of step.content) {
          if (part && part.type === 'text' && typeof part.text === 'string') {
            texts.push(part.text);
          }
        }
      } else if (typeof step.text === 'string') {
        texts.push(step.text);
      }
    }
    if (texts.length) return texts.join('\n');
  }
  if (Array.isArray(payload.outputs)) {
    const texts = payload.outputs
      .filter(o => o && o.type === 'text' && typeof o.text === 'string')
      .map(o => o.text);
    if (texts.length) return texts.join('\n');
  }
  return '';
}

async function analyzeReceiptWithGemini(base64Data, mimeType) {
  const apiKey = (state.config.geminiApiKey || '').trim();
  const today = new Date().toISOString().slice(0, 10);
  const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-4-hydrogen'];
  let lastError = 'Erro desconhecido na API Gemini';

  for (const modelName of modelsToTry) {
    const response = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        model: modelName,
        store: false,
        input: [
          {
            type: 'text',
            text: `Analise esta foto de nota fiscal, cupom ou comprovante Pix brasileiro. Extraia em português: tipo ("entrada_pj" se for recebimento/venda/Pix recebido, "saida_pj" se for compra de material/insumo/combustível/despesa do negócio, ou "pessoal" se for gasto doméstico pessoal), descrição curta com nome do estabelecimento ou pagador, valor total numérico em reais (ex: 125.50), categoria exata dentre ["Serviços","Comércio / Vendas","Material / Insumo","Transporte / Combustível","Retirada / Pró-labore","Despesa Pessoal"], e data no formato YYYY-MM-DD (se não visível, use ${today}).`
          },
          {
            type: 'image',
            data: base64Data,
            mime_type: mimeType || 'image/jpeg'
          }
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              type: { type: 'string', enum: ['entrada_pj', 'saida_pj', 'pessoal'] },
              desc: { type: 'string' },
              amount: { type: 'number' },
              category: {
                type: 'string',
                enum: ['Serviços', 'Comércio / Vendas', 'Material / Insumo', 'Transporte / Combustível', 'Retirada / Pró-labore', 'Despesa Pessoal']
              },
              date: { type: 'string' }
            },
            required: ['type', 'desc', 'amount', 'category', 'date']
          }
        }
      })
    });

    if (!response.ok) {
      let detail = '';
      try {
        const errJson = await response.json();
        detail = errJson.error && errJson.error.message ? errJson.error.message : '';
      } catch {
        detail = '';
      }
      lastError = `Erro ${response.status}${detail ? ': ' + detail.slice(0, 120) : ''}`;
      if ([404, 429, 500, 502, 503, 504].includes(response.status)) {
        continue;
      }
      throw new Error(lastError);
    }

    const payload = await response.json();
    let rawText = extractInteractionText(payload).trim();
    rawText = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    if (!rawText) {
      lastError = 'Resposta vazia do modelo ' + modelName;
      continue;
    }
    return JSON.parse(rawText);
  }

  throw new Error(lastError);
}

// Direct Pix + WhatsApp configuration for CaixaMEI Pro & Donations
const PIX_DIRECT = {
  key: 'f39d8a4a-5bc6-401a-90d7-753fb3c993ef',
  receiverLabel: 'Emanuel - C6',
  merchantName: 'EMANUEL C6',
  merchantCity: 'BELEM',
  whatsapp: '5591983745371',
  plans: {
    monthly: { label: 'Mensal', price: 9.90, priceText: 'R$ 9,90', txid: 'CAIXAMEIMENSAL' },
    annual: { label: 'Anual', price: 79.90, priceText: 'R$ 79,90', txid: 'CAIXAMEIANUAL' }
  }
};

function emvField(id, value) {
  const str = String(value || '');
  return id + String(str.length).padStart(2, '0') + str;
}

function crc16Ccitt(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    crc ^= (str.charCodeAt(i) & 0xFF) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
      else crc = (crc << 1) & 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function buildPixBrCode({ key, name, city, amount, txid }) {
  const cleanName = String(name || 'CAIXAMEI')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 25) || 'CAIXAMEI';
  const cleanCity = String(city || 'BELEM')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 15) || 'BELEM';
  const cleanTxid = String(txid || '***').replace(/[^A-Za-z0-9*]/g, '').slice(0, 25) || '***';

  const merchantAccount = emvField('00', 'br.gov.bcb.pix') + emvField('01', String(key).trim());
  let payload = ''
    + emvField('00', '01')
    + emvField('26', merchantAccount)
    + emvField('52', '0000')
    + emvField('53', '986');
  if (amount && Number(amount) > 0) {
    payload += emvField('54', Number(amount).toFixed(2));
  }
  payload += ''
    + emvField('58', 'BR')
    + emvField('59', cleanName)
    + emvField('60', cleanCity)
    + emvField('62', emvField('05', cleanTxid))
    + '6304';
  return payload + crc16Ccitt(payload);
}

function getSelectedProPlan() {
  const el = document.querySelector('input[name="proPlan"]:checked');
  const key = el && PIX_DIRECT.plans[el.value] ? el.value : 'annual';
  return { key, ...PIX_DIRECT.plans[key] };
}

function getProPixBrCode() {
  const plan = getSelectedProPlan();
  return buildPixBrCode({
    key: PIX_DIRECT.key,
    name: PIX_DIRECT.merchantName,
    city: PIX_DIRECT.merchantCity,
    amount: plan.price,
    txid: plan.txid
  });
}

function getDonatePixBrCode() {
  return buildPixBrCode({
    key: PIX_DIRECT.key,
    name: PIX_DIRECT.merchantName,
    city: PIX_DIRECT.merchantCity,
    amount: 0,
    txid: '***'
  });
}

function qrUrlForPayload(payload) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=6&data=${encodeURIComponent(payload)}`;
}

async function copyTextWithFeedback(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('Copie a chave exibida na tela.');
    }
    document.body.removeChild(ta);
  }
}

function updateProPixUI() {
  const plan = getSelectedProPlan();
  const brCode = getProPixBrCode();
  const headerEl = document.getElementById('proPixHeader');
  const qrEl = document.getElementById('proPixQrImg');
  if (headerEl) headerEl.textContent = `Pague ${plan.priceText} via Pix (${plan.label})`;
  if (qrEl) {
    qrEl.classList.remove('hidden');
    qrEl.onerror = () => qrEl.classList.add('hidden');
    qrEl.src = qrUrlForPayload(brCode);
  }
}

function initDonatePixUI() {
  const qrEl = document.getElementById('donateQrImg');
  if (qrEl && !qrEl.dataset.loaded) {
    qrEl.dataset.loaded = '1';
    qrEl.onerror = () => qrEl.classList.add('hidden');
    qrEl.src = qrUrlForPayload(getDonatePixBrCode());
  }
}

// Modal CaixaMEI Pro
const proModal = document.getElementById('proModal');
const proModalReason = document.getElementById('proModalReason');
const proEmailInput = document.getElementById('proEmailInput');
const proModalStatus = document.getElementById('proModalStatus');
const startCheckoutBtn = document.getElementById('startCheckoutBtn');
const checkSubBtn = document.getElementById('checkSubBtn');

function setProStatus(text, tone) {
  if (!text) {
    proModalStatus.textContent = '';
    proModalStatus.className = 'pro-status-box hidden';
    return;
  }
  proModalStatus.textContent = text;
  proModalStatus.className = 'pro-status-box' + (tone ? ' is-' + tone : '');
}

function openProModal(reasonText) {
  captureFocus();
  proModalReason.textContent = reasonText || 'Desbloqueie IA nas notas, PDF da declaração anual e Backup (.json)';
  if (state.subscription && state.subscription.email) {
    proEmailInput.value = state.subscription.email;
  }
  setProStatus('', '');
  updateProPixUI();
  proModal.classList.remove('hidden');
  const card = document.getElementById('proModalCard');
  if (card) card.scrollTop = 0;
  const closeBtn = document.getElementById('closeProModalBtn');
  if (closeBtn) closeBtn.focus({ preventScroll: true });
}

function closeProModal() {
  proModal.classList.add('hidden');
  restoreFocus();
}

document.getElementById('closeProModalBottomBtn').addEventListener('click', closeProModal);

document.querySelectorAll('input[name="proPlan"]').forEach(radio => {
  radio.addEventListener('change', updateProPixUI);
});

document.getElementById('copyProBrCodeBtn').addEventListener('click', () => {
  copyTextWithFeedback(getProPixBrCode(), 'Pix Copia e Cola copiado! Cole no app do seu banco.');
});

document.getElementById('copyProPixKeyBtn').addEventListener('click', () => {
  copyTextWithFeedback(PIX_DIRECT.key, 'Chave Pix copiada!');
});

document.getElementById('copyDonateBrCodeBtn').addEventListener('click', () => {
  copyTextWithFeedback(getDonatePixBrCode(), 'Pix Copia e Cola de doação copiado! Obrigado pelo apoio.');
});

document.getElementById('copyDonateKeyBtn').addEventListener('click', () => {
  copyTextWithFeedback(PIX_DIRECT.key, 'Chave Pix copiada! Obrigado pelo apoio.');
});

document.getElementById('closeProModalBtn').addEventListener('click', closeProModal);
proModal.addEventListener('click', e => {
  if (e.target === proModal) closeProModal();
});

document.getElementById('openProModalBtn').addEventListener('click', () => {
  openProModal('Desbloqueie IA nas notas, PDF da declaração anual e Backup (.json).');
});

document.getElementById('verifyProBtn').addEventListener('click', () => {
  if (isPro() && state.subscription.email) {
    verifySubscriptionByEmail(state.subscription.email, '', true);
  } else {
    openProModal('Informe o e-mail da sua assinatura ou e-mail de desenvolvedor para ativar.');
  }
});

document.getElementById('logoutProBtn').addEventListener('click', () => {
  openConfirmModal(
    'Deseja desvincular sua conta Pro deste aparelho? Seus lançamentos locais não serão apagados.',
    () => {
      state.subscription = defaultSubscription();
      saveState();
      renderProUI();
      showToast('Conta Pro desconectada deste aparelho.');
    },
    'Sim, sair',
    'Sair da conta Pro?'
  );
});

async function verifySubscriptionByEmail(email, paymentId, silentFallback) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail && !paymentId) {
    setProStatus('Digite o e-mail usado na assinatura para verificar.', 'error');
    proEmailInput.focus();
    return false;
  }
  setProStatus('Verificando assinatura no servidor...', '');
  checkSubBtn.disabled = true;
  try {
    const resp = await fetch('/api/check-subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, paymentId: paymentId || '' })
    });
    const data = await resp.json().catch(() => ({}));
    if (resp.ok && data.active) {
      state.subscription = {
        active: true,
        isAdmin: Boolean(data.isAdmin),
        plan: data.plan || 'annual',
        email: data.email || cleanEmail,
        expiresAt: data.expiresAt || '',
        token: data.token || ''
      };
      saveState();
      renderProUI();
      setProStatus(data.isAdmin ? 'Modo Desenvolvedor Pro ativado!' : 'CaixaMEI Pro ativado com sucesso!', 'success');
      showToast(data.isAdmin ? 'Acesso Desenvolvedor Pro liberado!' : 'CaixaMEI Pro ativado!');
      setTimeout(() => {
        if (!proModal.classList.contains('hidden')) closeProModal();
      }, 700);
      return true;
    }
    if (resp.status === 404 || resp.status === 503) {
      const msg = data.error || 'Servidor de assinaturas ainda não configurado na Vercel (veja SETUP_PRO.md).';
      if (!silentFallback) setProStatus(msg, 'error');
      else showToast(msg);
      return false;
    }
    if (state.subscription && state.subscription.email === cleanEmail && state.subscription.active) {
      state.subscription = defaultSubscription();
      saveState();
      renderProUI();
    }
    const notFoundMsg = data.error || 'Nenhuma assinatura Pro ativa encontrada para este e-mail.';
    if (!silentFallback) setProStatus(notFoundMsg, 'error');
    else showToast(notFoundMsg);
    return false;
  } catch {
    const netMsg = 'Não foi possível conectar ao servidor de assinaturas agora.';
    if (!silentFallback) setProStatus(netMsg, 'error');
    return false;
  } finally {
    checkSubBtn.disabled = false;
  }
}

document.getElementById('proCheckoutForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = proEmailInput.value.trim().toLowerCase();
  if (!email) {
    setProStatus('Informe seu e-mail antes de enviar o comprovante (é nele que liberamos o Pro).', 'error');
    proEmailInput.focus();
    return;
  }
  const plan = getSelectedProPlan();
  state.subscription.email = email;
  saveState();

  const msg = `Olá! Acabei de fazer o Pix do CaixaMEI Pro (Plano ${plan.label} — ${plan.priceText}).\n\nSegue meu comprovante para liberar o acesso no e-mail:\n${email}`;
  const waUrl = `https://wa.me/${PIX_DIRECT.whatsapp}?text=${encodeURIComponent(msg)}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');
  setProStatus('WhatsApp aberto! Envie o comprovante do Pix por lá e, assim que liberarmos, clique em "Já sou Pro — Ativar" abaixo.', 'success');
  showToast('Abrindo WhatsApp para envio do comprovante!');
});

checkSubBtn.addEventListener('click', () => {
  verifySubscriptionByEmail(proEmailInput.value, '', false);
});

async function handlePaymentReturnAndSync() {
  if (!location.protocol.startsWith('http')) return;
  const params = new URLSearchParams(location.search);
  const paymentStatus = params.get('payment');
  const paymentId = params.get('payment_id') || params.get('collection_id') || '';
  const emailParam = params.get('email') || (state.subscription && state.subscription.email) || '';

  if (paymentStatus === 'success') {
    showToast('Confirmando seu pagamento do CaixaMEI Pro...');
    await verifySubscriptionByEmail(emailParam, paymentId, true);
    history.replaceState({}, document.title, location.pathname);
  } else if (paymentStatus === 'pending') {
    showToast('Pagamento pendente. Assim que o Pix confirmar, clique em "Já sou Pro" para ativar.');
    history.replaceState({}, document.title, location.pathname);
  } else if (paymentStatus === 'failure') {
    showToast('Pagamento não concluído. Você pode tentar novamente quando quiser.');
    history.replaceState({}, document.title, location.pathname);
  } else if (state.subscription && state.subscription.active && state.subscription.email && navigator.onLine) {
    // Silent background re-verification when online
    fetch('/api/check-subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: state.subscription.email })
    })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data) return;
        if (data.active) {
          state.subscription = {
            active: true,
            isAdmin: Boolean(data.isAdmin),
            plan: data.plan || state.subscription.plan,
            email: data.email || state.subscription.email,
            expiresAt: data.expiresAt || state.subscription.expiresAt,
            token: data.token || state.subscription.token
          };
        } else {
          state.subscription = defaultSubscription();
        }
        saveState();
        renderProUI();
      })
      .catch(() => {});
  }
}

document.getElementById('openScanBtn').addEventListener('click', () => {
  requirePro('ai_receipt', openScanModal);
});
document.getElementById('closeScanBtn').addEventListener('click', closeScanModal);
document.getElementById('cancelScanBtn').addEventListener('click', closeScanModal);
scanModal.addEventListener('click', e => {
  if (e.target === scanModal) closeScanModal();
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!confirmModal.classList.contains('hidden')) {
    closeConfirmModal();
  } else if (!proModal.classList.contains('hidden')) {
    closeProModal();
  } else if (!modal.classList.contains('hidden')) {
    closeModal();
  } else if (!billingModal.classList.contains('hidden')) {
    closeBillingModal();
  } else if (!scanModal.classList.contains('hidden')) {
    closeScanModal();
  }
});

document.getElementById('manualFillBtn').addEventListener('click', () => {
  scanThumb.classList.add('hidden');
  scanPreviewWrap.classList.add('hidden');
  const radio = document.querySelector('input[name="scanType"][value="saida_pj"]');
  if (radio) radio.checked = true;
  document.getElementById('scanDesc').value = '';
  document.getElementById('scanAmount').value = '';
  document.getElementById('scanAmount').placeholder = 'Digite o valor (ex: 150,00)';
  document.getElementById('scanCategory').value = 'Serviços';
  document.getElementById('scanDate').value = new Date().toISOString().slice(0, 10);
  scanResultForm.classList.remove('hidden');
  setTimeout(() => document.getElementById('scanDesc').focus(), 80);
});

document.getElementById('receiptFileInput').addEventListener('change', e => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    const dataUrl = reader.result;
    scanThumb.src = dataUrl;
    scanThumb.classList.remove('hidden');
    scanPreviewWrap.classList.remove('hidden');
    scanResultForm.classList.add('hidden');
    document.getElementById('scanStatusTitle').textContent = 'Lendo foto da nota com IA...';

    const proToken = state.subscription && state.subscription.token ? state.subscription.token : '';
    const apiKey = (state.config.geminiApiKey || '').trim();

    if (proToken && location.protocol.startsWith('http')) {
      document.getElementById('scanStatusSub').textContent = 'Analisando imagem com IA do CaixaMEI Pro...';
      try {
        const compressed = await compressImageDataUrl(dataUrl);
        const serverResp = await fetch('/api/scan-receipt', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${proToken}`
          },
          body: JSON.stringify({ base64Data: compressed.base64, mimeType: compressed.mimeType })
        });
        const serverData = await serverResp.json().catch(() => ({}));
        if (serverResp.ok) {
          fillScanForm(serverData, 'Extraído automaticamente via CaixaMEI Pro IA — revise e salve.', false);
          return;
        }
        if (serverResp.status !== 404 && serverResp.status !== 503) {
          throw new Error(serverData.error || `Erro ${serverResp.status} na IA Pro`);
        }
      } catch (err) {
        if (!apiKey) {
          fillScanForm(
            { type: 'saida_pj', desc: 'Cupom Fiscal', amount: 0, category: 'Material / Insumo' },
            err.message + ' — digite o valor abaixo para lançar manualmente.',
            true
          );
          return;
        }
      }
    }

    if (apiKey) {
      document.getElementById('scanStatusSub').textContent = 'Enviando imagem para Gemini Vision...';
      try {
        const compressed = await compressImageDataUrl(dataUrl);
        const parsed = await analyzeReceiptWithGemini(compressed.base64, compressed.mimeType);
        fillScanForm(parsed, 'Extraído automaticamente via Gemini Vision — revise e salve.', false);
      } catch (err) {
        fillScanForm(
          { type: 'saida_pj', desc: 'Cupom Fiscal', amount: 0, category: 'Material / Insumo' },
          err.message + ' — digite o valor abaixo para lançar manualmente.',
          true
        );
      }
    } else {
      document.getElementById('scanStatusSub').textContent = 'Modo demonstração (configure GEMINI_API_KEY na Vercel ou em Ajustes para leitura real)...';
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      setTimeout(() => {
        fillScanForm({
          type: 'saida_pj',
          desc: cleanName ? `Nota: ${cleanName}` : 'Cupom Fiscal Escaneado',
          amount: 129.90,
          category: 'Material / Insumo'
        }, 'Modo demonstração — configure GEMINI_API_KEY na Vercel para OCR real.', false);
      }, 650);
    }
  };
  reader.readAsDataURL(file);
});

document.getElementById('scanResultForm').addEventListener('submit', e => {
  e.preventDefault();
  const type = document.querySelector('input[name="scanType"]:checked').value;
  const desc = document.getElementById('scanDesc').value.trim();
  const amount = parseBRL(document.getElementById('scanAmount').value);
  const category = document.getElementById('scanCategory').value;
  const date = document.getElementById('scanDate').value;
  if (!desc) {
    showToast('Informe uma descrição para a nota.');
    document.getElementById('scanDesc').focus();
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    showToast('Digite um valor maior que R$ 0,00 para confirmar!');
    document.getElementById('scanAmount').focus();
    return;
  }

  state.transactions.push({ id: Date.now(), type, desc, category, amount, date });
  saveState();
  closeScanModal();
  renderAll();
  showToast('Nota lançada no Caixa!');
});

document.getElementById('txForm').addEventListener('submit', e => {
  e.preventDefault();
  const type = document.querySelector('input[name="txType"]:checked').value;
  const desc = document.getElementById('txDesc').value.trim();
  const amount = parseBRL(document.getElementById('txAmount').value);
  const category = document.getElementById('txCategory').value;
  const date = document.getElementById('txDate').value;
  if (!desc) {
    showToast('Informe uma descrição para o lançamento.');
    document.getElementById('txDesc').focus();
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    showToast('Digite um valor positivo maior que R$ 0,00.');
    document.getElementById('txAmount').focus();
    return;
  }

  if (editingTxId !== null) {
    const existing = state.transactions.find(t => t.id === editingTxId);
    if (existing) {
      existing.type = type;
      existing.desc = desc;
      existing.category = category;
      existing.amount = amount;
      existing.date = date;
    }
    saveState();
    e.target.reset();
    closeModal();
    renderAll();
    showToast('Lançamento atualizado!');
    return;
  }

  state.transactions.push({ id: Date.now(), type, desc, category, amount, date });
  saveState();
  e.target.reset();
  closeModal();
  renderAll();
  showToast('Lançamento salvo!');
});

document.getElementById('billingForm').addEventListener('submit', e => {
  e.preventDefault();
  const client = document.getElementById('billClient').value.trim();
  const phone = document.getElementById('billPhone').value.trim();
  const desc = document.getElementById('billDesc').value.trim();
  const amount = parseBRL(document.getElementById('billAmount').value);
  if (!client || !desc) {
    showToast('Preencha o nome do cliente e o serviço.');
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    showToast('Digite um valor positivo maior que R$ 0,00.');
    document.getElementById('billAmount').focus();
    return;
  }

  state.billings.unshift({ id: Date.now(), client, phone, desc, amount, status: 'pendente' });
  saveState();
  e.target.reset();
  renderBillings();
  showToast('Cobrança cadastrada!');
});

document.getElementById('closeMsgPreview').addEventListener('click', () => {
  document.getElementById('msgPreviewBox').classList.add('hidden');
});

document.getElementById('copyMsgBtn').addEventListener('click', async () => {
  const text = document.getElementById('msgPreviewText').textContent;
  try {
    await navigator.clipboard.writeText(text);
    showToast('Mensagem copiada!');
  } catch {
    showToast('Copie o texto exibido acima.');
  }
});

document.getElementById('configForm').addEventListener('submit', e => {
  e.preventDefault();
  state.config.name = document.getElementById('cfgName').value.trim() || 'CaixaMEI';
  state.config.pix = document.getElementById('cfgPix').value.trim();

  const dasRaw = document.getElementById('cfgDasValue').value.trim();
  if (!dasRaw) {
    state.config.dasCustom = false;
    state.config.dasValue = getDasInfo().total;
  } else {
    const parsedDas = parseBRL(dasRaw);
    if (isNaN(parsedDas) || parsedDas < 0) {
      showToast('Informe um valor válido para o DAS (ou deixe vazio para automático).');
      document.getElementById('cfgDasValue').focus();
      return;
    }
    const regime = state.config.regime || 'mei_110';
    if (regime === 'nano_55') {
      state.config.dasCustom = false;
      state.config.dasValue = 0;
    } else if (regime === 'me_360') {
      state.config.dasCustom = parsedDas > 0;
      state.config.dasValue = parsedDas;
    } else {
      const table = regime === 'mei_caminhoneiro' ? DAS_2026.caminhoneiro : DAS_2026.padrao;
      const autoVal = (table[state.config.activity || 'servicos'] || table.servicos).total;
      state.config.dasCustom = parsedDas > 0 && Math.abs(parsedDas - autoVal) > 0.001;
      state.config.dasValue = parsedDas > 0 ? parsedDas : autoVal;
    }
  }

  const keyEl = document.getElementById('cfgGeminiKey');
  if (keyEl) state.config.geminiApiKey = keyEl.value.trim();
  saveState();
  renderAll();
  showToast('Configurações salvas!');
});

document.getElementById('resetDemoBtn').addEventListener('click', () => {
  openConfirmModal(
    'Isso vai substituir todos os seus lançamentos, cobranças e configurações pelos dados de exemplo. Deseja continuar?',
    () => {
      const preservedSub = state.subscription || defaultSubscription();
      state = defaultState();
      state.subscription = preservedSub;
      saveState();
      renderAll();
      showToast('Dados de exemplo restaurados.');
    },
    'Sim, restaurar',
    'Restaurar dados de exemplo?'
  );
});

document.getElementById('resetAllBtn').addEventListener('click', () => {
  openConfirmModal('Você deseja zerar TODOS os lançamentos, cobranças e marcações do DAS para começar do zero?', () => {
    const preservedSub = state.subscription || defaultSubscription();
    state = {
      config: {
        name: 'CaixaMEI',
        pix: '',
        dasValue: 86.05,
        dasCustom: false,
        activity: 'servicos',
        regime: 'mei_110',
        startMonth: 0,
        geminiApiKey: state.config.geminiApiKey || ''
      },
      subscription: preservedSub,
      transactions: [],
      billings: [],
      dasPaid: Array(12).fill(false)
    };
    saveState();
    renderAll();
    showToast('Tudo zerado! Pronto para começar do zero.');
  });
});

// Backup & Restore (.json)
function buildBackupPayload() {
  const safeConfig = Object.assign({}, state.config, { geminiApiKey: '' });
  return {
    app: 'CaixaMEI',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      config: safeConfig,
      transactions: state.transactions,
      billings: state.billings,
      dasPaid: state.dasPaid
    }
  };
}

function parseAndSanitizeBackup(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object') return null;

  const source = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  if (!source || typeof source !== 'object') return null;
  if (!Array.isArray(source.transactions) || !Array.isArray(source.billings)) return null;

  const validTxTypes = ['entrada_pj', 'saida_pj', 'pessoal'];
  const validBillStatuses = ['pendente', 'atrasado', 'pago'];
  const today = new Date().toISOString().slice(0, 10);

  const transactions = [];
  for (let i = 0; i < source.transactions.length; i++) {
    const t = source.transactions[i];
    if (!t || typeof t !== 'object') return null;
    const amount = Number(t.amount);
    if (!validTxTypes.includes(t.type) || !Number.isFinite(amount) || amount <= 0) return null;
    transactions.push({
      id: Number(t.id) || (Date.now() + i),
      type: t.type,
      desc: String(t.desc || 'Lançamento').trim(),
      category: String(t.category || 'Serviços').trim(),
      amount,
      date: typeof t.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date) ? t.date : today
    });
  }

  const billings = [];
  for (let i = 0; i < source.billings.length; i++) {
    const b = source.billings[i];
    if (!b || typeof b !== 'object') return null;
    const amount = Number(b.amount);
    if (!Number.isFinite(amount) || amount <= 0) return null;
    billings.push({
      id: Number(b.id) || (Date.now() + 10000 + i),
      client: String(b.client || 'Cliente').trim(),
      phone: String(b.phone || '').trim(),
      desc: String(b.desc || 'Serviço').trim(),
      amount,
      status: validBillStatuses.includes(b.status) ? b.status : 'pendente'
    });
  }

  const rawDas = Array.isArray(source.dasPaid) ? source.dasPaid : [];
  const dasPaid = Array.from({ length: 12 }, (_, idx) => Boolean(rawDas[idx]));

  const srcCfg = source.config && typeof source.config === 'object' ? source.config : {};
  const regime = REGIMES[srcCfg.regime] ? srcCfg.regime : 'mei_110';
  const activity = ['servicos', 'comercio', 'ambos'].includes(srcCfg.activity) ? srcCfg.activity : 'servicos';
  const startMonthNum = Number(srcCfg.startMonth);
  const startMonth = Number.isInteger(startMonthNum) && startMonthNum >= 0 && startMonthNum <= 11 ? startMonthNum : 0;
  const dasNum = Number(srcCfg.dasValue);

  const restoredState = {
    config: {
      name: String(srcCfg.name || 'CaixaMEI').trim() || 'CaixaMEI',
      pix: String(srcCfg.pix || '').trim(),
      dasValue: Number.isFinite(dasNum) && dasNum >= 0 ? dasNum : 86.05,
      dasCustom: Boolean(srcCfg.dasCustom),
      activity,
      regime,
      startMonth,
      lastBackupAt: parsed.exportedAt || srcCfg.lastBackupAt || state.config.lastBackupAt || '',
      geminiApiKey: state.config.geminiApiKey || ''
    },
    subscription: state.subscription || defaultSubscription(),
    transactions,
    billings,
    dasPaid
  };

  return {
    exportedAt: parsed.exportedAt || '',
    state: restoredState
  };
}

function runBackupExport() {
  const payload = buildBackupPayload();
  state.config.lastBackupAt = payload.exportedAt;
  payload.data.config.lastBackupAt = payload.exportedAt;
  saveState();
  renderConfig();

  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-caixamei-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup baixado com sucesso!');
}

document.getElementById('exportBackupBtn').addEventListener('click', () => {
  requirePro('backup_restore', runBackupExport);
});

const backupFileInput = document.getElementById('backupFileInput');
document.getElementById('importBackupBtn').addEventListener('click', () => {
  requirePro('backup_restore', () => {
    backupFileInput.value = '';
    backupFileInput.click();
  });
});

backupFileInput.addEventListener('change', e => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const result = parseAndSanitizeBackup(String(reader.result || ''));
    backupFileInput.value = '';
    if (!result) {
      showToast('Arquivo de backup inválido. Use um .json gerado pelo CaixaMEI.');
      return;
    }
    const txCount = result.state.transactions.length;
    const billCount = result.state.billings.length;
    const dateNote = result.exportedAt && !isNaN(new Date(result.exportedAt).getTime())
      ? ` de ${new Date(result.exportedAt).toLocaleDateString('pt-BR')}`
      : '';
    openConfirmModal(
      `Restaurar o backup${dateNote} com ${txCount} lançamento(s) e ${billCount} cobrança(s)? Isso vai substituir seus dados atuais.`,
      () => {
        state = result.state;
        saveState();
        renderAll();
        showToast('Backup restaurado com sucesso!');
      },
      'Sim, restaurar',
      'Restaurar backup?'
    );
  };
  reader.onerror = () => {
    backupFileInput.value = '';
    showToast('Não foi possível ler o arquivo selecionado.');
  };
  reader.readAsText(file);
});

document.getElementById('exportCsvBtn').addEventListener('click', () => {
  const header = 'Data,Tipo,Categoria,Descricao,Valor\n';
  const rows = state.transactions.map(t =>
    `${t.date},${t.type},"${t.category.replace(/"/g, '""')}","${t.desc.replace(/"/g, '""')}",${t.amount.toFixed(2)}`
  ).join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'relatorio-caixamei.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Planilha CSV exportada!');
});

function pdfEscape(str) {
  return String(str || '')
    .replace(/[\u2013\u2014\u2022]/g, '-')
    .replace(/\u2713/g, 'OK')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ch => {
      const code = ch.charCodeAt(0);
      if (code >= 128 && code <= 255) {
        return '\\' + code.toString(8).padStart(3, '0');
      }
      return '?';
    });
}

function buildCaixaMeiPdfBlob() {
  const regimeKey = state.config.regime || 'mei_110';
  const regime = REGIMES[regimeKey] || REGIMES.mei_110;
  const dasInfo = getDasInfo();
  const entradasPj = state.transactions.filter(t => t.type === 'entrada_pj').reduce((s, t) => s + t.amount, 0);
  const saidasPj = state.transactions.filter(t => t.type === 'saida_pj').reduce((s, t) => s + t.amount, 0);
  const pessoal = state.transactions.filter(t => t.type === 'pessoal').reduce((s, t) => s + t.amount, 0);
  const lucroPj = entradasPj - saidasPj;
  const servicos = state.transactions.filter(t => t.type === 'entrada_pj' && t.category === 'Serviços').reduce((s, t) => s + t.amount, 0);
  const comercio = state.transactions.filter(t => t.type === 'entrada_pj' && t.category !== 'Serviços').reduce((s, t) => s + t.amount, 0);
  const dasPaidCount = state.dasPaid.filter(Boolean).length;
  const todayBr = new Date().toLocaleDateString('pt-BR');

  const pages = [];
  let cmds = [];
  let y = 780;

  function addText(x, posY, text, size, bold, rgb) {
    const font = bold ? 'F2' : 'F1';
    const color = rgb || '0.08 0.12 0.16';
    cmds.push(`BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x} ${posY} Tm (${pdfEscape(text)}) Tj ET`);
  }

  function addRect(x, posY, w, h, fillRgb, strokeRgb) {
    if (fillRgb) cmds.push(`${fillRgb} rg`);
    if (strokeRgb) cmds.push(`${strokeRgb} RG 0.6 w`);
    cmds.push(`${x} ${posY} ${w} ${h} re ${fillRgb && strokeRgb ? 'B' : (fillRgb ? 'f' : 'S')}`);
  }

  function finishPage() {
    const pageNum = pages.length + 1;
    addText(40, 26, `Gerado pelo CaixaMEI em ${todayBr}`, 8.5, false, '0.45 0.5 0.55');
    addText(510, 26, `Pagina ${pageNum}`, 8.5, false, '0.45 0.5 0.55');
    pages.push(cmds.join('\n'));
    cmds = [];
    y = 790;
  }

  function ensureSpace(needed) {
    if (y - needed < 54) finishPage();
  }

  addRect(0, 766, 595, 76, '0.06 0.46 0.43', null);
  addText(40, 810, 'CaixaMEI - Relatorio Financeiro', 18, true, '1 1 1');
  addText(40, 788, `${state.config.name}  |  ${regime.label}  |  Emitido em ${todayBr}`, 9.5, false, '0.85 0.97 0.95');
  y = 742;

  addText(40, y, 'Resumo Financeiro (PJ x Pessoal)', 12, true);
  y -= 12;
  const boxW = 123;
  const kpis = [
    { label: 'Entradas PJ', val: fmtBRL(entradasPj), col: '0.08 0.50 0.24' },
    { label: 'Despesas PJ', val: fmtBRL(saidasPj), col: '0.82 0.16 0.16' },
    { label: 'Lucro Liquido PJ', val: fmtBRL(lucroPj), col: '0.06 0.46 0.43' },
    { label: 'Gastos Pessoais', val: fmtBRL(pessoal), col: '0.70 0.35 0.04' }
  ];
  kpis.forEach((k, i) => {
    const bx = 40 + i * (boxW + 8);
    addRect(bx, y - 46, boxW, 46, '0.96 0.97 0.98', '0.85 0.88 0.91');
    addText(bx + 8, y - 16, k.label, 8.5, false, '0.4 0.45 0.5');
    addText(bx + 8, y - 35, k.val, 11.5, true, k.col);
  });
  y -= 66;

  addRect(40, y - 58, 515, 58, '0.96 0.98 0.98', '0.82 0.88 0.88');
  addText(50, y - 16, 'Resumo para Declaracao Anual (DASN-SIMEI) e DAS 2026', 10, true, '0.06 0.46 0.43');
  addText(50, y - 34, `Servicos: ${fmtBRL(servicos)}   |   Comercio/Vendas: ${fmtBRL(comercio)}   |   Total Bruto PJ: ${fmtBRL(entradasPj)}`, 9, false);
  const dasTxt = dasInfo.total > 0 ? `${fmtBRL(dasInfo.total)}/mes (${dasInfo.detail})` : dasInfo.detail;
  addText(50, y - 49, `Guias DAS pagas: ${dasPaidCount}/12   |   DAS 2026: ${dasTxt}`, 9, false, '0.3 0.36 0.42');
  y -= 82;

  addText(40, y, `Movimentacoes Registradas (${state.transactions.length})`, 12, true);
  y -= 18;
  addRect(40, y - 4, 515, 18, '0.12 0.18 0.22', null);
  addText(46, y + 1, 'Data', 8.5, true, '1 1 1');
  addText(112, y + 1, 'Tipo', 8.5, true, '1 1 1');
  addText(188, y + 1, 'Descricao / Categoria', 8.5, true, '1 1 1');
  addText(475, y + 1, 'Valor', 8.5, true, '1 1 1');
  y -= 20;

  const typeNames = { entrada_pj: 'Entrada PJ', saida_pj: 'Despesa PJ', pessoal: 'Pessoal' };
  if (!state.transactions.length) {
    addText(46, y, 'Nenhum lancamento registrado.', 9, false, '0.45 0.5 0.55');
    y -= 18;
  } else {
    state.transactions.forEach((t, idx) => {
      ensureSpace(20);
      if (idx % 2 === 1) addRect(40, y - 4, 515, 17, '0.97 0.98 0.99', null);
      const descFull = `${t.desc} (${t.category})`.slice(0, 52);
      const sign = t.type === 'entrada_pj' ? '+' : '-';
      addText(46, y, t.date, 8.5, false);
      addText(112, y, typeNames[t.type] || t.type, 8.5, false);
      addText(188, y, descFull, 8.5, false);
      addText(468, y, `${sign} ${fmtBRL(t.amount)}`, 8.5, true);
      y -= 17;
    });
  }

  y -= 16;
  ensureSpace(60);

  addText(40, y, `Cobrancas de Clientes (${state.billings.length})`, 12, true);
  y -= 18;
  addRect(40, y - 4, 515, 18, '0.12 0.18 0.22', null);
  addText(46, y + 1, 'Cliente', 8.5, true, '1 1 1');
  addText(195, y + 1, 'Servico / Descricao', 8.5, true, '1 1 1');
  addText(395, y + 1, 'Status', 8.5, true, '1 1 1');
  addText(475, y + 1, 'Valor', 8.5, true, '1 1 1');
  y -= 20;

  if (!state.billings.length) {
    addText(46, y, 'Nenhuma cobranca registrada.', 9, false, '0.45 0.5 0.55');
  } else {
    state.billings.forEach((b, idx) => {
      ensureSpace(20);
      if (idx % 2 === 1) addRect(40, y - 4, 515, 17, '0.97 0.98 0.99', null);
      addText(46, y, String(b.client || '').slice(0, 26), 8.5, false);
      addText(195, y, String(b.desc || '').slice(0, 34), 8.5, false);
      addText(395, y, String(b.status || '').toUpperCase(), 8.5, true);
      addText(472, y, fmtBRL(b.amount), 8.5, true);
      y -= 17;
    });
  }

  finishPage();

  const objects = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj');
  const pageObjIds = pages.map((_, i) => 5 + i * 2);
  objects.push(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj`);
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj');
  objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj');

  pages.forEach((stream, i) => {
    const pageId = 5 + i * 2;
    const contentId = pageId + 1;
    objects.push(`${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>\nendobj`);
    objects.push(`${contentId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj`);
  });

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach(obj => {
    offsets.push(pdf.length);
    pdf += obj + '\n';
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

function runPdfExport() {
  const blob = buildCaixaMeiPdfBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'relatorio-caixamei.pdf';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Relatório PDF baixado com sucesso!');
}

document.getElementById('exportPdfBtn').addEventListener('click', () => {
  requirePro('pdf_export', runPdfExport);
});

// PWA install prompt (Android/Desktop Chrome)
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  document.getElementById('installPwaBtn').classList.remove('hidden');
});

document.getElementById('installPwaBtn').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  document.getElementById('installPwaBtn').classList.add('hidden');
});

// Firebase Authentication & Cloud Firestore Sync (per-user isolated backup)
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyB-cAyv2hUvsdiIU0HBWLQMyaUWRAxzvIA',
  authDomain: 'caixa---mei.firebaseapp.com',
  projectId: 'caixa---mei',
  storageBucket: 'caixa---mei.firebasestorage.app',
  messagingSenderId: '191255875180',
  appId: '1:191255875180:web:3dbe35a68a44ebc84c5249'
};

let fbSdk = null;
let fbAuth = null;
let fbDb = null;
let cloudUser = null;
let cloudLastSyncedAt = '';
let cloudSyncTimer = null;

function setCloudError(msg) {
  const el = document.getElementById('cloudErrorBox');
  if (!el) return;
  if (!msg) {
    el.textContent = '';
    el.classList.add('hidden');
  } else {
    el.textContent = msg;
    el.classList.remove('hidden');
  }
}

function formatFirebaseError(err) {
  const code = err && err.code ? String(err.code) : '';
  if (code === 'auth/unauthorized-domain') {
    return 'Domínio não autorizado no Firebase. Adicione caixa-mei-amber.vercel.app em Authentication → Settings → Authorized domains.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Método de login ainda não ativado no Firebase Console (Authentication → Sign-in method).';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'E-mail ou senha incorretos.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'Este e-mail já tem cadastro. Clique em "Entrar com E-mail".';
  }
  if (code === 'auth/weak-password') {
    return 'A senha precisa ter pelo menos 6 caracteres.';
  }
  if (code === 'auth/invalid-email') {
    return 'Informe um e-mail válido.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Login cancelado antes de concluir.';
  }
  if (code === 'permission-denied') {
    return 'Permissão negada no Firestore. Publique as regras do arquivo firestore.rules no Firebase Console.';
  }
  return (err && err.message) ? err.message : 'Erro ao comunicar com o Firebase.';
}

function buildCloudSnapshot(user) {
  return {
    email: String((user && user.email) || '').trim(),
    updatedAt: new Date().toISOString(),
    appVersion: '2.1',
    config: {
      name: String(state.config.name || 'CaixaMEI').trim().slice(0, 120) || 'CaixaMEI',
      pix: String(state.config.pix || '').trim().slice(0, 160),
      dasValue: Number.isFinite(Number(state.config.dasValue))
        ? Math.max(0, Math.min(100000, Number(state.config.dasValue)))
        : 86.05,
      dasCustom: Boolean(state.config.dasCustom),
      activity: ['servicos', 'comercio', 'ambos'].includes(state.config.activity) ? state.config.activity : 'servicos',
      regime: REGIMES[state.config.regime] ? state.config.regime : 'mei_110',
      startMonth: Number.isInteger(Number(state.config.startMonth)) && Number(state.config.startMonth) >= 0 && Number(state.config.startMonth) <= 11
        ? Number(state.config.startMonth)
        : 0,
      lastBackupAt: String(state.config.lastBackupAt || '').slice(0, 40)
    },
    transactions: Array.isArray(state.transactions) ? state.transactions.slice(0, 2000) : [],
    billings: Array.isArray(state.billings) ? state.billings.slice(0, 1000) : [],
    dasPaid: Array.from({ length: 12 }, (_, i) => Boolean(state.dasPaid && state.dasPaid[i]))
  };
}

function renderCloudUI() {
  const signedOutBox = document.getElementById('cloudSignedOutBox');
  const signedInBox = document.getElementById('cloudSignedInBox');
  const badge = document.getElementById('cloudBadge');
  const summary = document.getElementById('cloudUserSummary');
  if (!signedOutBox || !signedInBox || !badge) return;

  if (cloudUser) {
    signedOutBox.classList.add('hidden');
    signedInBox.classList.remove('hidden');
    const pro = isPro();
    badge.textContent = pro ? (cloudLastSyncedAt ? `Sincronizado ${cloudLastSyncedAt}` : 'Nuvem Pro ativa') : 'Conectado (Grátis)';
    badge.className = pro ? 'badge badge-pro' : 'badge badge-neutral';
    summary.textContent = pro
      ? `Conectado como ${cloudUser.email || cloudUser.uid} — seus dados são sincronizados na nuvem isolados na sua conta.`
      : `Conectado como ${cloudUser.email || cloudUser.uid} — assine o CaixaMEI Pro para ativar o backup automático na nuvem entre aparelhos.`;
  } else {
    signedOutBox.classList.remove('hidden');
    signedInBox.classList.add('hidden');
    badge.textContent = 'Desconectado';
    badge.className = 'badge badge-neutral';
  }
}

async function ensureFirebaseReady() {
  if (fbSdk && fbAuth && fbDb) return true;
  if (!location.protocol.startsWith('http')) {
    setCloudError('A nuvem Firebase funciona quando o app está aberto via HTTPS/HTTP.');
    return false;
  }
  try {
    const [appMod, authMod, fsMod] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'),
      import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js')
    ]);
    const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
    fbAuth = authMod.getAuth(app);
    fbDb = fsMod.getFirestore(app);
    fbSdk = { appMod, authMod, fsMod };

    authMod.onAuthStateChanged(fbAuth, async user => {
      cloudUser = user || null;
      setCloudError('');
      if (user && user.email) {
        let activated = false;
        if (!state.subscription || !state.subscription.active || state.subscription.email !== user.email.toLowerCase()) {
          activated = await verifySubscriptionByEmail(user.email, '', true);
        } else {
          activated = true;
        }
        if (!activated) {
          await checkFirestoreProGrant(user);
        }
      }
      renderCloudUI();
      renderAdminPanelUI();
      if (user && isPro() && state.subscription.isAdmin) {
        loadAdminGrantsList(true);
      }
    });
    return true;
  } catch (err) {
    setCloudError(formatFirebaseError(err));
    return false;
  }
}

async function pushCloudData(showFeedback) {
  if (!cloudUser || !isPro()) return;
  if (!(await ensureFirebaseReady())) return;
  setCloudError('');
  try {
    const { doc, setDoc } = fbSdk.fsMod;
    const snap = buildCloudSnapshot(cloudUser);
    await setDoc(doc(fbDb, 'users', cloudUser.uid), snap);
    cloudLastSyncedAt = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    renderCloudUI();
    if (showFeedback) showToast('Dados sincronizados na nuvem!');
  } catch (err) {
    setCloudError(formatFirebaseError(err));
    if (showFeedback) showToast('Não foi possível sincronizar na nuvem.');
  }
}

function scheduleCloudPush() {
  if (!cloudUser || !isPro()) return;
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => {
    pushCloudData(false);
  }, 1500);
}

async function pullCloudData() {
  if (!cloudUser) return;
  if (!(await ensureFirebaseReady())) return;
  setCloudError('');
  try {
    const { doc, getDoc } = fbSdk.fsMod;
    const ref = doc(fbDb, 'users', cloudUser.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      showToast('Ainda não há backup salvo na nuvem para esta conta. Clique em "Sincronizar Agora" para enviar seus dados.');
      return;
    }
    const raw = snap.data();
    const parsed = parseAndSanitizeBackup(JSON.stringify({ exportedAt: raw.updatedAt || '', data: raw }));
    if (!parsed) {
      showToast('Os dados salvos na nuvem estão em um formato incompatível.');
      return;
    }
    const txCount = parsed.state.transactions.length;
    const billCount = parsed.state.billings.length;
    openConfirmModal(
      `Carregar os dados da nuvem (${txCount} lançamento(s) e ${billCount} cobrança(s)) para este aparelho? Isso vai substituir os dados locais atuais.`,
      () => {
        state = parsed.state;
        saveState(true);
        cloudLastSyncedAt = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        renderAll();
        showToast('Dados carregados da nuvem!');
      },
      'Sim, carregar',
      'Carregar da nuvem?'
    );
  } catch (err) {
    setCloudError(formatFirebaseError(err));
    showToast('Erro ao carregar dados da nuvem.');
  }
}

document.getElementById('fbGoogleBtn').addEventListener('click', async () => {
  setCloudError('');
  if (!(await ensureFirebaseReady())) return;
  try {
    const provider = new fbSdk.authMod.GoogleAuthProvider();
    await fbSdk.authMod.signInWithPopup(fbAuth, provider);
    showToast('Conta Google conectada!');
  } catch (err) {
    setCloudError(formatFirebaseError(err));
  }
});

document.getElementById('fbEmailLoginBtn').addEventListener('click', async () => {
  setCloudError('');
  const email = document.getElementById('fbEmailInput').value.trim();
  const pass = document.getElementById('fbPasswordInput').value;
  if (!email || !pass) {
    setCloudError('Informe seu e-mail e senha para entrar.');
    return;
  }
  if (!(await ensureFirebaseReady())) return;
  try {
    await fbSdk.authMod.signInWithEmailAndPassword(fbAuth, email, pass);
    document.getElementById('fbPasswordInput').value = '';
    showToast('Login realizado com sucesso!');
  } catch (err) {
    setCloudError(formatFirebaseError(err));
  }
});

document.getElementById('fbEmailSignupBtn').addEventListener('click', async () => {
  setCloudError('');
  const email = document.getElementById('fbEmailInput').value.trim();
  const pass = document.getElementById('fbPasswordInput').value;
  if (!email || pass.length < 6) {
    setCloudError('Informe um e-mail válido e uma senha com pelo menos 6 caracteres.');
    return;
  }
  if (!(await ensureFirebaseReady())) return;
  try {
    await fbSdk.authMod.createUserWithEmailAndPassword(fbAuth, email, pass);
    document.getElementById('fbPasswordInput').value = '';
    showToast('Conta criada com sucesso!');
  } catch (err) {
    setCloudError(formatFirebaseError(err));
  }
});

document.getElementById('fbSyncNowBtn').addEventListener('click', () => {
  requirePro('cloud_sync', () => pushCloudData(true));
});

document.getElementById('fbPullCloudBtn').addEventListener('click', () => {
  requirePro('cloud_sync', () => pullCloudData());
});

document.getElementById('fbSignOutBtn').addEventListener('click', async () => {
  if (!fbAuth || !fbSdk) return;
  try {
    await fbSdk.authMod.signOut(fbAuth);
    cloudLastSyncedAt = '';
    renderCloudUI();
    renderAdminPanelUI();
    showToast('Você saiu da conta da nuvem.');
  } catch (err) {
    setCloudError(formatFirebaseError(err));
  }
});

// Developer Admin Panel — Grant / Renew / Revoke Pro via Firestore (/pro_grants/{email})
let adminGrantsCache = [];

function setAdminError(msg) {
  const el = document.getElementById('adminErrorBox');
  if (!el) return;
  if (!msg) {
    el.textContent = '';
    el.classList.add('hidden');
  } else {
    el.textContent = msg;
    el.classList.remove('hidden');
  }
}

async function checkFirestoreProGrant(user) {
  if (!user || !user.email || !fbDb || !fbSdk) return false;
  try {
    const emailLower = user.email.trim().toLowerCase();
    const { doc, getDoc } = fbSdk.fsMod;
    const snap = await getDoc(doc(fbDb, 'pro_grants', emailLower));
    if (!snap.exists()) return false;
    const g = snap.data();
    if (!g || !g.active) return false;
    if (g.expiresAt && !isNaN(new Date(g.expiresAt).getTime()) && new Date(g.expiresAt).getTime() <= Date.now()) {
      return false;
    }
    state.subscription = {
      active: true,
      isAdmin: false,
      plan: g.plan || 'monthly',
      email: emailLower,
      expiresAt: g.expiresAt || '',
      token: state.subscription && state.subscription.token ? state.subscription.token : ''
    };
    saveState(true);
    renderProUI();
    showToast('CaixaMEI Pro liberado pela sua conta!');
    return true;
  } catch {
    return false;
  }
}

function renderAdminGrantsList() {
  const listEl = document.getElementById('adminGrantsList');
  if (!listEl) return;
  if (!cloudUser) {
    listEl.innerHTML = '';
    return;
  }
  if (!adminGrantsCache.length) {
    listEl.innerHTML = '<p class="help-text">Nenhum cliente Pro liberado pelo painel ainda.</p>';
    return;
  }
  const planLabels = { weekly: 'Semanal', monthly: 'Mensal', annual: 'Anual', lifetime: 'Vitalício' };
  listEl.innerHTML = adminGrantsCache.map(g => {
    const expMs = g.expiresAt && !isNaN(new Date(g.expiresAt).getTime()) ? new Date(g.expiresAt).getTime() : 0;
    const diffMs = expMs ? (expMs - Date.now()) : 0;
    const daysLeft = expMs ? Math.ceil(diffMs / (24 * 60 * 60 * 1000)) : null;
    const expired = Boolean(expMs && diffMs <= 0);
    let countdownText = 'Sem validade';
    let countdownClass = 'badge-pro';
    if (!g.active) {
      countdownText = 'Inativo';
      countdownClass = 'badge-neutral';
    } else if (expMs) {
      if (expired) {
        const ago = Math.max(1, Math.floor(Math.abs(diffMs) / (24 * 60 * 60 * 1000)));
        countdownText = `Expirado há ${ago}d`;
        countdownClass = 'badge-neutral';
      } else if (daysLeft <= 1) {
        countdownText = 'Vence hoje';
        countdownClass = 'pro-pill';
      } else if (daysLeft <= 3) {
        countdownText = `Vence em ${daysLeft} dias`;
        countdownClass = 'pro-pill';
      } else {
        countdownText = `Faltam ${daysLeft} dias`;
        countdownClass = 'badge-pro';
      }
    }
    const expTxt = expMs ? 'Até ' + new Date(expMs).toLocaleDateString('pt-BR') : 'Vitalício';
    const safeEmail = escapeHtml(g.email);
    const encEmail = encodeURIComponent(g.email);
    return `
      <div class="billing-item">
        <div class="billing-info">
          <strong>${safeEmail}</strong>
          <span class="badge badge-neutral">${planLabels[g.plan] || g.plan}</span>
          <span class="badge ${countdownClass}">${countdownText}</span>
          <div class="eyebrow">${expTxt}${g.note ? ' • ' + escapeHtml(g.note) : ''}</div>
        </div>
        <div class="action-row">
          <button type="button" class="btn btn-outline" onclick="adminRenewGrant('${encEmail}', 'weekly')">+7d</button>
          <button type="button" class="btn btn-outline" onclick="adminRenewGrant('${encEmail}', 'monthly')">+31d</button>
          <button type="button" class="btn btn-outline" onclick="adminRenewGrant('${encEmail}', 'annual')">+1 ano</button>
          <button type="button" class="icon-btn icon-btn-danger" onclick="adminRevokeGrant('${encEmail}')" aria-label="Remover acesso Pro" title="Remover">✕</button>
        </div>
      </div>`;
  }).join('');
}

function renderAdminPanelUI() {
  const card = document.getElementById('adminPanelCard');
  const hint = document.getElementById('adminAuthHint');
  if (!card) return;
  const isDev = Boolean(isPro() && state.subscription && state.subscription.isAdmin);
  card.classList.toggle('hidden', !isDev);
  if (!isDev) return;
  if (hint) {
    hint.classList.toggle('hidden', Boolean(cloudUser && cloudUser.emailVerified));
  }
  renderAdminGrantsList();
}

async function loadAdminGrantsList(silent) {
  if (!cloudUser) {
    if (!silent) setAdminError('Conecte sua conta Google de desenvolvedor acima para carregar a lista.');
    return;
  }
  if (!(await ensureFirebaseReady())) return;
  setAdminError('');
  try {
    const { collection, getDocs } = fbSdk.fsMod;
    const snap = await getDocs(collection(fbDb, 'pro_grants'));
    const items = [];
    snap.forEach(d => items.push(d.data()));
    items.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    adminGrantsCache = items;
    renderAdminGrantsList();
    if (!silent) showToast(`Lista atualizada (${items.length} cliente(s)).`);
  } catch (err) {
    if (!silent) setAdminError(formatFirebaseError(err));
  }
}

async function saveAdminGrant(emailRaw, plan, note, baseExpiresAt) {
  if (!cloudUser || !cloudUser.emailVerified) {
    setAdminError('Entre com sua conta Google de desenvolvedor em "Conta & Nuvem" acima para liberar clientes.');
    return;
  }
  const email = String(emailRaw || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setAdminError('Informe um e-mail válido para o cliente.');
    return;
  }
  if (!(await ensureFirebaseReady())) return;
  setAdminError('');
  try {
    const { doc, setDoc } = fbSdk.fsMod;
    const now = Date.now();
    const baseMs = baseExpiresAt && !isNaN(new Date(baseExpiresAt).getTime()) && new Date(baseExpiresAt).getTime() > now
      ? new Date(baseExpiresAt).getTime()
      : now;
    let expiresAt = '';
    if (plan === 'weekly') {
      expiresAt = new Date(baseMs + 7 * 24 * 60 * 60 * 1000).toISOString();
    } else if (plan === 'monthly') {
      expiresAt = new Date(baseMs + 31 * 24 * 60 * 60 * 1000).toISOString();
    } else if (plan === 'annual') {
      expiresAt = new Date(baseMs + 366 * 24 * 60 * 60 * 1000).toISOString();
    }
    const payload = {
      email,
      plan: ['weekly', 'monthly', 'annual', 'lifetime'].includes(plan) ? plan : 'monthly',
      active: true,
      expiresAt,
      grantedBy: String(cloudUser.email || '').trim().toLowerCase(),
      updatedAt: new Date(now).toISOString(),
      note: String(note || '').trim().slice(0, 120)
    };
    await setDoc(doc(fbDb, 'pro_grants', email), payload);
    showToast(`Pro liberado para ${email}!`);
    await loadAdminGrantsList(true);
  } catch (err) {
    setAdminError(formatFirebaseError(err));
  }
}

window.adminRenewGrant = function(encEmail, plan) {
  const email = decodeURIComponent(encEmail);
  const existing = adminGrantsCache.find(g => g.email === email);
  saveAdminGrant(email, plan, existing ? existing.note : '', existing ? existing.expiresAt : '');
};

window.adminRevokeGrant = function(encEmail) {
  const email = decodeURIComponent(encEmail);
  openConfirmModal(
    `Remover o acesso CaixaMEI Pro de "${email}"?`,
    async () => {
      if (!(await ensureFirebaseReady())) return;
      try {
        const { doc, deleteDoc } = fbSdk.fsMod;
        await deleteDoc(doc(fbDb, 'pro_grants', email));
        showToast(`Acesso Pro removido de ${email}.`);
        await loadAdminGrantsList(true);
      } catch (err) {
        setAdminError(formatFirebaseError(err));
      }
    },
    'Sim, remover',
    'Remover acesso Pro?'
  );
};

document.getElementById('adminGrantForm').addEventListener('submit', async e => {
  e.preventDefault();
  const emailEl = document.getElementById('adminGrantEmail');
  const planEl = document.getElementById('adminGrantPlan');
  const noteEl = document.getElementById('adminGrantNote');
  const btn = document.getElementById('adminGrantBtn');
  btn.disabled = true;
  await saveAdminGrant(emailEl.value, planEl.value, noteEl.value, '');
  btn.disabled = false;
  if (!document.getElementById('adminErrorBox').textContent) {
    emailEl.value = '';
    noteEl.value = '';
  }
});

document.getElementById('adminRefreshGrantsBtn').addEventListener('click', () => {
  loadAdminGrantsList(false);
});

// Service Worker registration
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
bindCurrencyInputs();
initDonatePixUI();
renderAll();
handlePaymentReturnAndSync();
if (location.protocol.startsWith('http') && navigator.onLine) {
  ensureFirebaseReady();
}
