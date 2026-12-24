import {copy, sections} from './copy.mjs';

const key = 'parivaar-saathi:plan:v1';
const $ = selector => document.querySelector(selector);
const editor = $('#editor');
const nav = $('#plan-nav');
const dialog = $('#delete-dialog');
const restoreDialog = $('#restore-dialog');
const printPlan = $('#print-plan');
const blank = () => ({contacts:[], steps:'', papers:[], finances:[], obligations:[], rentals:[], reviewed:'', omitted:[], hideAmounts:false});
const contentSections = sections.slice(0, -1);
const backupFormat = 'life-vault-backup';
const backupLimit = 4 * 1024 * 1024;
const phoneContacts = navigator.contacts;
const canPickContact = window.isSecureContext && typeof phoneContacts?.select === 'function';
const financeTypes = ['bank','fund','demat','insurance','pension','loan','other'];
const nomineeStatuses = ['unknown','recorded','none'];
const amountFields = new Set(['financeAmount','monthlyRent','rentDeposit']);
const privateRecords = id => id === 'finances' || id === 'rentals';
const financeOptions = {rentDirection:['rentPaid','rentReceived'], financeType:financeTypes, financeNominee:nomineeStatuses};
const maskedReference = value => [...value.replace(/[^\p{L}\p{N}]/gu, '')].slice(-4).join('');
const excluded = new Set();
const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);

let plan = blank();
let lang = window.SynapseLanguage?.get() === 'hi' ? 'hi' : 'en';
let active = 0;
let stored = null;
let readFailed = false;
let status = 'local';
let pendingRestore = null;
let pickingContact = false;

function normalizeDraft(draft) {
  if (!draft || typeof draft.steps !== 'string' || typeof draft.reviewed !== 'string') {
    throw new Error('Invalid draft');
  }
  const normalized = {
    ...blank(), steps:draft.steps, reviewed:draft.reviewed, hideAmounts:draft.hideAmounts === true,
    omitted:contentSections.map(({id}) => id).filter(id => Array.isArray(draft.omitted) && draft.omitted.includes(id)),
  };
  for (const {id, fields} of contentSections) {
    if (!fields) continue;
    const rows = privateRecords(id) && draft[id] === undefined ? [] : draft[id];
    if (!Array.isArray(rows)) throw new Error('Invalid records');
    normalized[id] = rows.map(row => {
      if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error('Invalid record');
      const entry = Object.fromEntries(fields.map(field => {
        const value = field === 'financeAmount' && row[field] === undefined ? '' : row[field];
        if (typeof value !== 'string') throw new Error('Invalid field');
        return [field, value];
      }));
      if (privateRecords(id)) {
        if (id === 'finances') entry.financeReference = maskedReference(entry.financeReference);
        entry.share = row.share === true;
      }
      return entry;
    });
  }
  return normalized;
}

function loadDraft(draft) {
  plan = draft;
  excluded.clear();
  for (const id of draft.omitted) excluded.add(id);
}

try {
  stored = localStorage.getItem(key);
  if (stored !== null) {
    loadDraft(normalizeDraft(JSON.parse(stored)));
    status = 'saved';
  }
} catch {
  readFailed = true;
  status = 'readFailed';
}

const t = key => copy[key][lang === 'hi' ? 1 : 0];
const fieldVisible = field => !amountFields.has(field) || !plan.hideAmounts;
const hasText = row => Object.entries(row).some(([field, value]) =>
  typeof value === 'string' && !Object.hasOwn(financeOptions, field) && fieldVisible(field) && value.trim());
const handoverRows = id => plan[id].filter(row => hasText(row) && (!privateRecords(id) || row.share === true));
const populated = id => id === 'steps' ? Boolean(plan.steps.trim()) : handoverRows(id).length > 0;

function say(message) {
  status = message;
  const notice = $('#plan-status');
  notice.textContent = t(message);
  notice.classList.toggle('plan-error', ['failed','changed','readFailed','deleteFailed','pickContactFailed'].includes(message));
  $('#download-backup').disabled = readFailed;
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
  const type = field === 'phone' ? 'tel' : field === 'financeChecked' || field === 'leaseEnd' ? 'date' : 'text';
  return `<input type="${type}" ${attributes} autocomplete="off"
    maxlength="${field === 'phone' ? 40 : amountFields.has(field) ? 60 : 240}" value="${escape(row[field])}"
    ${amountFields.has(field) ? 'inputmode="decimal"' : ''}
    ${field === 'phone' ? 'placeholder="+91 …"' : ''}>`;
}

function recordForm({id, fields}, row, index) {
  return `<fieldset class="plan-record${privateRecords(id) ? ' plan-financial-record' : ''}"><legend>${t('record')} ${index + 1}</legend>
    <div class="plan-fields">${fields.map(field => `
      <label><span>${t(field)}</span>${recordField(field, row, index)}</label>`).join('')}</div>
    ${privateRecords(id) ? `<label class="finance-share"><input type="checkbox" data-share="${index}"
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
    const picker = id === 'contacts' && canPickContact ?
      `<button type="button" id="pick-contact" ${pickingContact ? 'disabled' : ''}>${t('pickContact')}</button>` : '';
    body = `<div class="plan-records">${plan[id].map((row, index) => recordForm(section, row, index)).join('') ||
      `<p class="plan-empty">${t('empty')}</p>`}</div>
      <div class="plan-entry-actions">${picker}<button type="button" id="add-record">＋ ${t(id + 'Add')}</button></div>`;
  } else if (id === 'steps') {
    body = `<label class="plan-notes"><span>${t('notes')}</span><textarea id="steps" rows="7"
      autocomplete="off" maxlength="12000">${escape(plan.steps)}</textarea></label>`;
  } else {
    body = `<fieldset class="plan-selection"><legend>${t('include')}</legend>
      ${contentSections.map(({id}) => `<label><input type="checkbox" data-include="${id}"
        ${populated(id) ? (excluded.has(id) ? '' : 'checked') : 'disabled'}> ${t(id)}</label>`).join('')}
    </fieldset>
    <label class="finance-share"><input type="checkbox" id="hide-amounts" ${plan.hideAmounts ? 'checked' : ''}> ${t('hideAmounts')}</label>
    ${plan.finances.length && !plan.finances.some(row => row.share === true) ? `<p class="plan-empty">${t('financeNone')}</p>` : ''}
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
  for (const input of editor.querySelectorAll('[data-include]')) {
    const id = input.dataset.include;
    input.disabled = !populated(id);
    input.checked = !input.disabled && !excluded.has(id);
  }
  const selected = contentSections.filter(({id}) => populated(id) && !excluded.has(id));
  const documentHtml = selected.length ? `<header><h2>${t('documentTitle')}</h2>
    <p>${t('reviewDate')} · ${escape(plan.reviewed || '—')}</p></header>
    ${selected.map(({id, fields}) => `<section><h3>${t(id)}</h3>${fields ?
      handoverRows(id).map(row => `<dl>${fields.filter(field => fieldVisible(field) && row[field].trim()).map(field =>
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
  $('#main').lang = lang;
  $('#print-plan').lang = lang;
  document.title = `${t('name')} · ${t('kicker')}`;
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

async function pickContact() {
  if (!canPickContact || pickingContact) return;
  const currentPlan = plan;
  pickingContact = true;
  $('#pick-contact').disabled = true;
  let row;
  try {
    const [selected] = await phoneContacts.select(['name', 'tel'], {multiple:false});
    if (!selected || plan !== currentPlan) return;
    const first = values => values?.find(value => typeof value === 'string' && value.trim())?.trim() || '';
    const contactName = first(selected.name).slice(0, 240);
    const phone = first(selected.tel).slice(0, 40);
    if (contactName || phone) {
      row = plan.contacts.push({contactName, role:'', phone}) - 1;
      save();
    }
  } catch (error) {
    if (error.name !== 'AbortError') say('pickContactFailed');
  } finally {
    pickingContact = false;
    const picker = $('#pick-contact');
    if (picker) {
      picker.disabled = false;
      if (row !== undefined) {
        renderEditor();
        editor.querySelector(`[data-field="role"][data-row="${row}"]`).focus();
      } else {
        picker.focus();
      }
    }
  }
}

$('#plan').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const {id, fields} = sections[active];
  if (button.dataset.step !== undefined) go(Number(button.dataset.step));
  if (button.id === 'pick-contact') pickContact();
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
  if (input.id === 'hide-amounts') {
    plan.hideAmounts = input.checked;
    save();
    updatePreview();
    return;
  }
  if (input.dataset.share !== undefined) {
    plan[sections[active].id][input.dataset.share].share = input.checked;
    save();
    return;
  }
  if (!input.dataset.include) return;
  if (input.checked) excluded.delete(input.dataset.include);
  else excluded.add(input.dataset.include);
  save();
  updatePreview();
});

$('#download-backup').addEventListener('click', () => {
  const backup = {format:backupFormat, version:1, plan:{...plan, omitted:[...excluded]}};
  const blob = new Blob([JSON.stringify(backup)], {type:'application/json'});
  if (blob.size > backupLimit) {
    $('#backup-status').textContent = t('backupTooLarge');
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'life-vault-backup.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $('#backup-status').textContent = t('backupDownloaded');
});

const backupFile = $('#backup-file');
$('#choose-backup').addEventListener('click', () => backupFile.click());
backupFile.addEventListener('change', async () => {
  const [file] = backupFile.files;
  backupFile.value = '';
  if (!file) return;
  const notice = $('#backup-status');
  notice.textContent = '';
  if (file.size > backupLimit) {
    notice.textContent = t('backupTooLarge');
    return;
  }
  $('#choose-backup').disabled = true;
  try {
    const backup = JSON.parse(await file.text());
    if (backup?.format !== backupFormat || backup.version !== 1) throw new Error('Unsupported backup');
    pendingRestore = normalizeDraft(backup.plan);
    const count = id => new Intl.NumberFormat(lang).format(pendingRestore[id].length);
    $('#restore-summary').textContent = contentSections.filter(({fields}) => fields)
      .map(({id}) => `${t(id)} (${count(id)})`).join(' · ');
    $('#restore-error').textContent = '';
    restoreDialog.showModal();
  } catch {
    pendingRestore = null;
    notice.textContent = t('backupInvalid');
  } finally {
    $('#choose-backup').disabled = false;
  }
});

restoreDialog.addEventListener('close', () => {
  if (pendingRestore) $('#choose-backup').focus();
  pendingRestore = null;
});
$('#apply-backup').addEventListener('click', () => {
  if (!pendingRestore) return;
  try {
    if (localStorage.getItem(key) !== stored) {
      $('#restore-error').textContent = t('changed');
      return;
    }
    const next = JSON.stringify(pendingRestore);
    localStorage.setItem(key, next);
    stored = next;
  } catch {
    $('#restore-error').textContent = t('restoreFailed');
    return;
  }
  loadDraft(pendingRestore);
  pendingRestore = null;
  readFailed = false;
  restoreDialog.close();
  go(0);
  say('restored');
});

window.addEventListener('synapse-language-change', event => {
  const next = event.detail.language === 'hi' ? 'hi' : 'en';
  if (next === lang) return;
  lang = next;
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
