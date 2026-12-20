import {copy, sections} from './copy.mjs';

const key = 'parivaar-saathi:plan:v1';
const languageKey = 'parivaar-saathi:language';
const $ = selector => document.querySelector(selector);
const editor = $('#editor');
const nav = $('#plan-nav');
const dialog = $('#delete-dialog');
const printPlan = $('#print-plan');
const blank = () => ({contacts:[], steps:'', papers:[], finances:[], obligations:[], reviewed:'', omitted:[]});
const contentSections = sections.slice(0, -1);
const financeTypes = ['bank','fund','demat','insurance','pension','loan','other'];
const nomineeStatuses = ['unknown','recorded','none'];
const financeOptions = {financeType:financeTypes, financeNominee:nomineeStatuses};
const maskedReference = value => [...value.replace(/[^\p{L}\p{N}]/gu, '')].slice(-4).join('');
const excluded = new Set();
const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);

let plan = blank();
let lang = 'en';
let active = 0;
let stored = null;
let readFailed = false;
let status = 'local';
try {
  lang = localStorage.getItem(languageKey) === 'hi' ? 'hi' : 'en';
  stored = localStorage.getItem(key);
  if (stored !== null) {
    const draft = JSON.parse(stored);
    if (draft && draft.finances === undefined) draft.finances = [];
    if (!draft || typeof draft.steps !== 'string' || typeof draft.reviewed !== 'string' ||
        contentSections.some(({id, fields}) => fields && (!Array.isArray(draft[id]) ||
          draft[id].some(row => !row || fields.some(field =>
            typeof row[field] !== 'string' && !(field === 'financeAmount' && row[field] === undefined)))))) {
      throw new Error('Invalid local draft');
    }
    plan = draft;
    for (const row of plan.finances) {
      row.financeReference = maskedReference(row.financeReference);
      row.financeAmount ??= '';
    }
    if (Array.isArray(draft.omitted)) {
      for (const {id} of contentSections) if (draft.omitted.includes(id)) excluded.add(id);
    }
    status = 'saved';
  }
} catch {
  readFailed = true;
  status = 'readFailed';
}

const t = key => copy[key][lang === 'hi' ? 1 : 0];
const hasText = row => Object.entries(row).some(([field, value]) =>
  typeof value === 'string' && !Object.hasOwn(financeOptions, field) && value.trim());
const handoverRows = id => plan[id].filter(row => hasText(row) && (id !== 'finances' || row.share === true));
const populated = id => id === 'steps' ? Boolean(plan.steps.trim()) : handoverRows(id).length > 0;

function say(message) {
  status = message;
  const notice = $('#plan-status');
  notice.textContent = t(message);
  notice.classList.toggle('plan-error', ['failed','changed','readFailed','deleteFailed'].includes(message));
}

function save() {
  if (readFailed) return say('readFailed');
  try {
    if (localStorage.getItem(key) !== stored) return say('changed');
    const next = JSON.stringify({...plan, omitted:[...excluded]});
    localStorage.setItem(key, next);
    stored = next;
    if (status !== 'saved') say('saved');
  } catch {
    say('failed');
  }
}

function renderNavigation() {
  nav.innerHTML = sections.map(({id}, index) => `
    <button type="button" data-step="${index}" ${index === active ? 'aria-current="step"' : ''}>
      <span aria-hidden="true" class="plan-index">${index + 1}</span><span>${t(id)}</span>
    </button>`).join('');
}

function recordField(field, row, index) {
  const attributes = `data-field="${field}" data-row="${index}"`;
  if (Object.hasOwn(financeOptions, field)) {
    return `<select ${attributes}>${financeOptions[field].map(option =>
      `<option value="${option}" ${row[field] === option ? 'selected' : ''}>${t(option)}</option>`).join('')}</select>`;
  }
  const type = field === 'phone' ? 'tel' : field === 'financeChecked' ? 'date' : 'text';
  return `<input type="${type}" ${attributes} autocomplete="off"
    maxlength="${field === 'phone' ? 40 : field === 'financeAmount' ? 60 : 240}" value="${escape(row[field])}"
    ${field === 'financeAmount' ? 'inputmode="decimal"' : ''}
    ${field === 'phone' ? 'placeholder="+91 …"' : ''}>`;
}

function recordForm({id, fields}, row, index) {
  return `<fieldset class="plan-record${id === 'finances' ? ' plan-financial-record' : ''}"><legend>${t('record')} ${index + 1}</legend>
    <div class="plan-fields">${fields.map(field => `
      <label><span>${t(field)}</span>${recordField(field, row, index)}</label>`).join('')}</div>
    ${id === 'finances' ? `<label class="finance-share"><input type="checkbox" data-share="${index}"
      ${row.share === true ? 'checked' : ''}> ${t('financeInclude')}</label>` : ''}
    <button type="button" class="plan-quiet" data-remove="${index}" aria-label="${t('remove')} ${index + 1}">${t('remove')}</button>
  </fieldset>`;
}

function renderEditor(focus = false) {
  const section = sections[active];
  const {id, fields} = section;
  let body;
  if (readFailed) {
    body = '<p class="plan-empty" aria-hidden="true">—</p>';
  } else if (fields) {
    body = `<div class="plan-records">${plan[id].map((row, index) => recordForm(section, row, index)).join('') ||
      `<p class="plan-empty">${t('empty')}</p>`}</div>
      <button type="button" id="add-record">＋ ${t(id + 'Add')}</button>`;
  } else if (id === 'steps') {
    body = `<label class="plan-notes"><span>${t('notes')}</span><textarea id="steps" rows="7"
      autocomplete="off" maxlength="12000">${escape(plan.steps)}</textarea></label>`;
  } else {
    body = `<fieldset class="plan-selection"><legend>${t('include')}</legend>
      ${contentSections.map(({id}) => `<label><input type="checkbox" data-include="${id}"
        ${populated(id) ? (excluded.has(id) ? '' : 'checked') : 'disabled'}> ${t(id)}</label>`).join('')}
    </fieldset>
    ${plan.finances.length && !populated('finances') ? `<p class="plan-empty">${t('financeNone')}</p>` : ''}
    <div class="plan-review">
      <div><strong>${t('reviewDate')}</strong><p>${escape(plan.reviewed || '—')}</p></div>
      <button type="button" id="reviewed">${t('markReviewed')}</button>
      <small>${t('reviewReminder')}</small>
    </div>
    <section class="plan-preview" aria-labelledby="preview-title">
      <h3 id="preview-title">${t('preview')}</h3><div id="preview-content"></div>
    </section>`;
  }
  editor.innerHTML = `<div class="plan-section-head">
    <h2 id="section-title" tabindex="-1">${t(id)}</h2><p>${t(id + 'Hint')}</p>
  </div>
  ${body}
  ${id !== 'handover' && !readFailed ? `<p class="plan-sensitive">${t('sensitive')}</p>` : ''}
  <div class="plan-actions">
    ${active > 0 ? `<button type="button" data-step="${active - 1}">${t('back')}</button>` : ''}
    ${active < sections.length - 1 ? `<button type="button" class="plan-primary" data-step="${active + 1}">${t('next')} →</button>` :
      (!readFailed ? `<button type="button" class="plan-primary" id="print">${t('print')}</button>` : '')}
  </div>`;
  printPlan.replaceChildren();
  if (id === 'handover' && !readFailed) updatePreview();
  if (focus) $('#section-title').focus();
}

function updatePreview() {
  const selected = contentSections.filter(({id}) => populated(id) && !excluded.has(id));
  const documentHtml = selected.length ? `<header><h2>${t('documentTitle')}</h2>
    <p>${t('reviewDate')} · ${escape(plan.reviewed || '—')}</p></header>
    ${selected.map(({id, fields}) => `<section><h3>${t(id)}</h3>${fields ?
      handoverRows(id).map(row => `<dl>${fields.filter(field => row[field].trim()).map(field =>
        `<div><dt>${t(field)}</dt><dd>${displayField(row, field)}</dd></div>`).join('')}</dl>`).join('') :
      `<p class="plan-instructions">${escape(plan.steps.trim())}</p>`}</section>`).join('')}` : '';
  $('#preview-content').innerHTML = documentHtml || `<p class="plan-empty">${t('noPreview')}</p>`;
  printPlan.innerHTML = documentHtml;
  document.body.classList.toggle('plan-ready-to-print', Boolean(documentHtml));
  $('#print').disabled = !documentHtml;
}

function displayField(row, field) {
  if (financeOptions[field]?.includes(row[field])) return t(row[field]);
  if (field === 'financeReference') return '•••• ' + escape(row[field]);
  return escape(row[field].trim());
}

function localize() {
  document.documentElement.lang = lang;
  document.title = `${t('name')} · ${t('kicker')}`;
  $('#language').value = lang;
  nav.setAttribute('aria-label', t('nav'));
  document.querySelectorAll('[data-copy]').forEach(node => {node.textContent = t(node.dataset.copy);});
  renderNavigation();
  renderEditor();
  say(status);
}

function go(index) {
  active = index;
  document.body.classList.remove('plan-ready-to-print');
  renderNavigation();
  renderEditor(true);
}

$('#plan').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const {id, fields} = sections[active];
  if (button.dataset.step !== undefined) go(Number(button.dataset.step));
  if (button.id === 'add-record') {
    const record = Object.fromEntries(fields.map(field => [field, financeOptions[field]?.[0] || '']));
    plan[id].push(record);
    save();
    renderEditor();
    editor.querySelector(`[data-row="${plan[id].length - 1}"]`).focus();
  }
  if (button.dataset.remove !== undefined) {
    const index = Number(button.dataset.remove);
    plan[id].splice(index, 1);
    save();
    renderEditor();
    (editor.querySelector(`[data-row="${index}"]`) || $('#add-record')).focus();
  }
  if (button.id === 'reviewed') {
    plan.reviewed = new Intl.DateTimeFormat('sv-SE').format(new Date());
    save();
    editor.querySelector('.plan-review p').textContent = plan.reviewed;
    updatePreview();
  }
  if (button.id === 'print') window.print();
  if (button.id === 'open-delete') dialog.showModal();
});

editor.addEventListener('input', event => {
  const input = event.target;
  if (input.dataset.field) {
    if (input.dataset.field === 'financeReference') {
      const masked = maskedReference(input.value);
      if (masked !== input.value) input.value = masked;
    }
    plan[sections[active].id][input.dataset.row][input.dataset.field] = input.value;
  }
  else if (input.id === 'steps') plan.steps = input.value;
  else return;
  save();
});

editor.addEventListener('change', event => {
  const input = event.target;
  if (input.dataset.share !== undefined) {
    plan.finances[input.dataset.share].share = input.checked;
    save();
    return;
  }
  if (!input.dataset.include) return;
  if (input.checked) excluded.delete(input.dataset.include);
  else excluded.add(input.dataset.include);
  save();
  updatePreview();
});

$('#language').addEventListener('change', event => {
  lang = event.target.value;
  try { localStorage.setItem(languageKey, lang); } catch { /* Language still applies to this page. */ }
  localize();
});

$('#delete-plan').addEventListener('click', () => {
  try {
    if (!readFailed && localStorage.getItem(key) !== stored) {
      dialog.close();
      return say('changed');
    }
    localStorage.removeItem(key);
  } catch {
    dialog.close();
    return say('deleteFailed');
  }
  plan = blank();
  stored = null;
  readFailed = false;
  excluded.clear();
  dialog.close();
  go(0);
  say('deleted');
});

window.addEventListener('storage', event => {
  if ((event.key === key || event.key === null) && event.newValue !== stored) say('changed');
});

localize();
$('.plan-loading').hidden = true;
$('#plan').hidden = false;
