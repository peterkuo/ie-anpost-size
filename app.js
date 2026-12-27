'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'ie-anpost-size.language';
const stateStorageKey = 'ie-anpost-size.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  shape: 'box',
  l: '32.4',
  w: '22.9',
  d: '1.2',
  weight: '220',
  useVolumetric: true,
  expressCover: false,
  activePreset: 'large'
});

let state = { ...DEFAULT_STATE };
let mobileTab = 'inputs';
let toastTimer = 0;
let pendingUndo = null;

function isCalculatorDirty() {
  return state.shape !== DEFAULT_STATE.shape ||
    state.l !== DEFAULT_STATE.l ||
    state.w !== DEFAULT_STATE.w ||
    state.d !== DEFAULT_STATE.d ||
    state.weight !== DEFAULT_STATE.weight;
}

function showToast(message, undoHandler = null, durationMs = 2400) {
  if (!toast) return;
  clearTimeout(toastTimer);
  pendingUndo = typeof undoHandler === 'function' ? undoHandler : null;
  if (toastText) toastText.textContent = String(message ?? '');
  else toast.textContent = String(message ?? '');
  if (undoBtn) undoBtn.hidden = !pendingUndo;

  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    pendingUndo = null;
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, pendingUndo ? 4200 : durationMs);
}

if (undoBtn) {
  undoBtn.onclick = () => {
    const fn = pendingUndo;
    pendingUndo = null;
    clearTimeout(toastTimer);
    toast.classList.remove('show');
    undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
    if (fn) fn();
  };
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
if (el('version')) el('version').textContent = RELEASE;
if (language) {
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));
}

function getDict() {
  const code = choice || detectLanguage(navigator.languages, navigator.language);
  return { code, t: messages[code] || messages.en };
}

function updateLawReviewBanner(t) {
  const banner = el('lawReviewBanner');
  const textNode = el('lawReviewText');
  if (!banner || !textNode) return;
  const due = isReviewDue(new Date());
  banner.hidden = !due;
  if (due) {
    textNode.textContent = (t.reviewDueNotice || '').replace('{date}', LAW_META.reviewDue);
  }
}

function translate() {
  const { code, t } = getDict();
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  if (language) {
    if (language.options[0]) language.options[0].textContent = t.auto;
    language.value = choice || 'auto';
  }
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node && t[id]) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (t[key] !== undefined) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ie-anpost-size', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  updateLawReviewBanner(t);
}

if (language) {
  language.onchange = () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(langStorageKey, choice);
      else localStorage.removeItem(langStorageKey);
    } catch {}
    translate();
  };
}

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

async function copyPlainText(text, okMsg, failMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? okMsg : failMsg);
    return ok;
  } catch {
    showToast(failMsg);
    return false;
  }
}

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const { t } = getDict();
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyPlainText(summary, t.shareCopied, t.shareFailed);
  };
}

function tierSvgMarkup(tierId, shape) {
  if (tierId === 'empty') {
    return '<rect x="4" y="5" width="28" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2.5"></rect>' +
      '<path d="M12 14h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path>';
  }
  if (tierId === 'letter') {
    return '<rect x="3" y="6" width="30" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"></rect>' +
      '<path d="M4 7l14 9L32 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>';
  }
  if (tierId === 'large') {
    return '<rect x="3" y="4" width="30" height="20" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"></rect>' +
      '<path d="M4 6l14 10L32 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>';
  }
  if (shape === 'tube' && tierId === 'packet') {
    return '<ellipse cx="8" cy="14" rx="4" ry="8" fill="none" stroke="currentColor" stroke-width="2"></ellipse>' +
      '<path d="M8 6h20a4 8 0 0 1 0 16H8" fill="none" stroke="currentColor" stroke-width="2"></path>';
  }
  if (tierId === 'oversize') {
    return '<circle cx="18" cy="14" r="10" fill="none" stroke="currentColor" stroke-width="2"></circle>' +
      '<path d="M18 9v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>' +
      '<circle cx="18" cy="18.5" r="1.2" fill="currentColor"></circle>';
  }
  return '<path d="M18 3l12 6.5v9L18 25 6 18.5v-9z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"></path>' +
    '<path d="M6 9.5L18 16l12-6.5M18 16v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"></path>';
}

function saveState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify(state));
  } catch {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    state = {
      shape: parsed.shape === 'tube' ? 'tube' : 'box',
      l: parsed.l !== undefined ? String(parsed.l) : DEFAULT_STATE.l,
      w: parsed.w !== undefined ? String(parsed.w) : DEFAULT_STATE.w,
      d: parsed.d !== undefined ? String(parsed.d) : DEFAULT_STATE.d,
      weight: parsed.weight !== undefined ? String(parsed.weight) : DEFAULT_STATE.weight,
      useVolumetric: parsed.useVolumetric !== false,
      expressCover: Boolean(parsed.expressCover),
      activePreset: parsed.activePreset ? String(parsed.activePreset) : ''
    };
  } catch {}
}

function syncInputsFromState() {
  el('dimL').value = state.l;
  el('dimW').value = state.w;
  el('dimD').value = state.d;
  el('weightG').value = state.weight;
  el('volumetricToggle').checked = state.useVolumetric;
  el('expressCoverToggle').checked = state.expressCover;
  syncShapeUI();
  syncPresetButtons();
  syncWeightChips();
}

function syncShapeUI() {
  const isTube = state.shape === 'tube';
  const { t } = getDict();
  el('shapeBoxBtn').setAttribute('aria-pressed', String(!isTube));
  el('shapeTubeBtn').setAttribute('aria-pressed', String(isTube));
  el('dimDWrap').hidden = isTube;
  el('dimsGrid').classList.toggle('is-tube', isTube);
  el('dimWLabel').textContent = isTube ? t.dimDiameter : t.dimWidth;
  el('sortHint').textContent = isTube ? 'Cylinder L & Diameter' : 'Auto-sorted L ≥ W ≥ D';
}

function syncPresetButtons() {
  for (const btn of document.querySelectorAll('.preset-btn')) {
    btn.classList.toggle('is-active', btn.dataset.preset === state.activePreset);
  }
}

function syncWeightChips() {
  const gVal = clampWeightG(state.weight, -1);
  for (const btn of document.querySelectorAll('.wt-chip')) {
    btn.classList.toggle('is-active', Number(btn.dataset.weight) === gVal);
  }
}

function currentEvaluation() {
  return evaluateItem({
    shape: state.shape,
    dimsCm: [state.l, state.w, state.d],
    weightG: state.weight,
    useVolumetric: state.useVolumetric,
    expressCover: state.expressCover
  });
}

function render() {
  const res = currentEvaluation();
  const [L, W, D] = res.sortedMm;

  // Weight display
  const wtText = res.actualWeightG > 0 ? formatWeight(res.actualWeightG) : '0 g';
  el('weightKg').textContent = wtText;

  // Mobile sticky summary
  el('mobileTierName').textContent = res.tier.shortName;
  el('mobileRate').textContent = res.primaryCents !== null ? formatEur(res.primaryCents) : (res.hasPositiveInput ? 'Out of gauge' : 'Enter size');
  el('mobileWeight').textContent = wtText;

  // Hero card
  el('tierIcon').innerHTML = tierSvgMarkup(res.tierId, res.shape);
  el('tierIcon').style.color = res.tierId === 'oversize' ? 'var(--fail-ink)' : res.tierId === 'empty' ? 'var(--muted)' : 'var(--accent)';
  el('tierName').textContent = res.tier.name;
  el('heroPrice').textContent = res.primaryCents !== null ? formatEur(res.primaryCents) : '—';
  el('heroPrice').style.color = res.tierId === 'oversize' ? 'var(--fail-ink)' : 'var(--accent)';
  el('tierLimits').textContent = res.tier.limitsText;

  // Sorted dims badge & print meta
  const dimsSummary = res.shape === 'tube'
    ? `Tube ${formatCmFromMm(L)} × Ø ${formatCmFromMm(W)} cm`
    : `${formatCmFromMm(L)} × ${formatCmFromMm(W)} × ${formatCmFromMm(D)} cm`;
  el('sortedDimsBadge').textContent = dimsSummary;
  el('printMetaLine').textContent = `${dimsSummary} · ${wtText} · Category: ${res.tier.name} · Effective 3 Feb 2026`;

  // Fit checks grid
  const checksEl = el('checksGrid');
  checksEl.replaceChildren();
  for (const c of res.checks) {
    const cell = document.createElement('div');
    cell.className = `check-cell is-${c.status}`;

    const top = document.createElement('div');
    top.className = 'check-cell-top';
    const lbl = document.createElement('span');
    lbl.className = 'check-cell-label';
    lbl.textContent = c.label;
    const val = document.createElement('span');
    val.className = 'check-cell-val';
    val.textContent = c.actualText;
    top.append(lbl, val);

    const bar = document.createElement('div');
    bar.className = 'check-bar';
    const fill = document.createElement('div');
    fill.className = 'check-bar-fill';
    fill.style.width = `${c.pct}%`;
    bar.append(fill);

    const lim = document.createElement('div');
    lim.className = 'check-cell-limit';
    lim.textContent = c.limitText;

    cell.append(top, bar, lim);
    checksEl.append(cell);
  }

  // Notes & warnings
  const bNote = el('bottleneckNote');
  if (!res.hasPositiveInput) {
    bNote.textContent = 'Enter non-zero dimensions and weight (or tap a Quick Irish Preset) to calculate exact An Post rates.';
  } else {
    bNote.textContent = res.bottleneck || `Fits ${res.tier.name} dimensions and weight.`;
  }

  const minWarn = el('minSizeWarn');
  if (res.belowMinSize) {
    minWarn.hidden = false;
    minWarn.textContent = 'Below An Post minimum flat size (14.0 × 9.0 cm). Place smaller items inside a standard envelope to avoid parcel-rate surcharges.';
  } else {
    minWarn.hidden = true;
    minWarn.textContent = '';
  }

  const tipEl = el('savingTip');
  if (res.nextCheaperHint) {
    tipEl.hidden = false;
    tipEl.textContent = res.nextCheaperHint;
  } else {
    tipEl.hidden = true;
    tipEl.textContent = '';
  }

  // Rates list
  const ratesEl = el('ratesList');
  ratesEl.replaceChildren();
  if (!res.hasPositiveInput) {
    const li = document.createElement('li');
    li.className = 'rate-row';
    li.textContent = 'Enter item weight (> 0 g) and dimensions to view domestic postage rates.';
    ratesEl.append(li);
  } else if (res.rates.length === 0) {
    const li = document.createElement('li');
    li.className = 'rate-empty';
    li.textContent = 'Item exceeds An Post Standard Post limits (150 cm max length, 300 cm L+Girth, or 20 kg max). Use a courier or freight service.';
    ratesEl.append(li);
  } else {
    for (const r of res.rates) {
      const li = document.createElement('li');
      li.className = r.highlight ? 'rate-row is-primary' : 'rate-row';

      const meta = document.createElement('div');
      meta.className = 'rate-meta';
      const svc = document.createElement('span');
      svc.className = 'rate-service';
      svc.textContent = r.service;
      const det = document.createElement('span');
      det.className = 'rate-detail';
      det.textContent = r.detail;
      meta.append(svc, det);

      const price = document.createElement('span');
      price.className = 'rate-price';
      price.setAttribute('dir', 'ltr');
      price.textContent = (r.isFrom ? 'from ' : '') + formatEur(r.cents);

      li.append(meta, price);
      ratesEl.append(li);
    }
  }
}

function setMobileTab(tab) {
  mobileTab = tab === 'results' ? 'results' : 'inputs';
  const showInputs = mobileTab === 'inputs';
  el('tabInputs').setAttribute('aria-selected', String(showInputs));
  el('tabResults').setAttribute('aria-selected', String(!showInputs));
  el('panelInputs').classList.toggle('is-active', showInputs);
  el('panelResults').classList.toggle('is-active', !showInputs);
  el('mobileSummary')?.classList.toggle('is-results-tab', !showInputs);
}

el('tabInputs').onclick = () => setMobileTab('inputs');
el('tabResults').onclick = () => setMobileTab('results');

function applyPreset(presetKey) {
  const p = PRESETS[presetKey];
  if (!p) return;
  state = {
    ...state,
    shape: p.shape,
    l: String(p.l),
    w: String(p.w),
    d: String(p.d),
    weight: String(p.g),
    activePreset: presetKey
  };
  syncInputsFromState();
  saveState();
  render();
}

for (const btn of document.querySelectorAll('.preset-btn')) {
  btn.onclick = () => applyPreset(btn.dataset.preset);
}

for (const btn of document.querySelectorAll('.wt-chip')) {
  btn.onclick = () => {
    state.weight = btn.dataset.weight;
    state.activePreset = '';
    el('weightG').value = state.weight;
    syncPresetButtons();
    syncWeightChips();
    saveState();
    render();
  };
}

el('shapeBoxBtn').onclick = () => {
  if (state.shape === 'box') return;
  state.shape = 'box';
  state.activePreset = '';
  syncShapeUI();
  syncPresetButtons();
  saveState();
  render();
};

el('shapeTubeBtn').onclick = () => {
  if (state.shape === 'tube') return;
  state.shape = 'tube';
  state.activePreset = '';
  syncShapeUI();
  syncPresetButtons();
  saveState();
  render();
};

for (const [id, key] of [['dimL', 'l'], ['dimW', 'w'], ['dimD', 'd'], ['weightG', 'weight']]) {
  el(id).addEventListener('input', () => {
    state[key] = el(id).value;
    state.activePreset = '';
    syncPresetButtons();
    syncWeightChips();
    saveState();
    render();
  });
}

el('volumetricToggle').addEventListener('change', () => {
  state.useVolumetric = el('volumetricToggle').checked;
  saveState();
  render();
});

el('expressCoverToggle').addEventListener('change', () => {
  state.expressCover = el('expressCoverToggle').checked;
  saveState();
  render();
});

el('sampleBtn').onclick = () => {
  const { t } = getDict();
  applyPreset('large');
  showToast(t.sampleLoaded);
};

el('clearBtn').onclick = () => {
  const { t } = getDict();
  const prev = { ...state };
  state = { ...state, l: '', w: '', d: '', weight: '', activePreset: '' };
  syncInputsFromState();
  saveState();
  render();
  showToast(t.clearedDone, () => {
    state = prev;
    syncInputsFromState();
    saveState();
    render();
  });
};

el('resetBtn').onclick = () => {
  const { t } = getDict();
  const prev = { ...state };
  state = { ...DEFAULT_STATE };
  syncInputsFromState();
  saveState();
  render();
  showToast(t.resetDone, () => {
    state = prev;
    syncInputsFromState();
    saveState();
    render();
  });
};

el('copySummaryBtn').onclick = async () => {
  const { t } = getDict();
  const res = currentEvaluation();
  const [L, W, D] = res.sortedMm;
  const dims = res.shape === 'tube'
    ? `${formatCmFromMm(L)} x Dia ${formatCmFromMm(W)} cm`
    : `${formatCmFromMm(L)} x ${formatCmFromMm(W)} x ${formatCmFromMm(D)} cm`;
  const lines = [
    'An Post Domestic Check (IE · 2026)',
    `Dimensions: ${dims} | Weight: ${formatWeight(res.actualWeightG)}`,
    `Category: ${res.tier.name}`,
    ...res.rates.map(r => `- ${r.service}: ${r.isFrom ? 'from ' : ''}${formatEur(r.cents)} (${r.detail})`)
  ];
  await copyPlainText(lines.join('\n'), t.summaryCopied, t.shareFailed);
};

el('printBtn').onclick = () => {
  window.print();
};

function sanitizeCsvCell(val) {
  let s = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (/[",\n\r]/.test(s)) s = '"' + s.replaceAll('"', '""') + '"';
  return s;
}

el('csvBtn').onclick = () => {
  const { t } = getDict();
  const res = currentEvaluation();
  const [L, W, D] = res.sortedMm;
  const rows = [
    ['Region', 'EffectiveFrom', 'Shape', 'Length_cm', 'Width_or_Dia_cm', 'Thickness_cm', 'ActualWeight_g', 'BillableWeight_g', 'Category', 'Service', 'Rate_EUR', 'Notes'],
    ...(res.rates.length
      ? res.rates.map(r => [
          LAW_META.region,
          LAW_META.effectiveFrom,
          res.shape,
          formatCmFromMm(L),
          formatCmFromMm(W),
          res.shape === 'tube' ? '-' : formatCmFromMm(D),
          res.actualWeightG,
          res.billableWeightG,
          res.tier.name,
          r.service,
          (r.isFrom ? 'from ' : '') + formatEur(r.cents),
          r.detail
        ])
      : [[
          LAW_META.region,
          LAW_META.effectiveFrom,
          res.shape,
          formatCmFromMm(L),
          formatCmFromMm(W),
          res.shape === 'tube' ? '-' : formatCmFromMm(D),
          res.actualWeightG,
          res.billableWeightG,
          res.tier.name,
          'Oversize',
          'N/A',
          res.bottleneck
        ]])
  ];
  const csv = '\uFEFF' + rows.map(row => row.map(sanitizeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', `ie-anpost-size-${res.tierId}.csv`);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(t.csvExported);
};

loadState();
translate();
syncInputsFromState();
render();
