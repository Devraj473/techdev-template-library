(() => {
'use strict';

const body = document.body;
const tpl = body.dataset.template || 'td';
const root = document.documentElement;
const $ = (s, c) => (c || document).querySelector(s);
const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(key, fallback) { try { const v = localStorage.getItem('td:' + tpl + ':' + key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
  set(key, value) { try { localStorage.setItem('td:' + tpl + ':' + key, JSON.stringify(value)); } catch (e) {} },
  del(key) { try { localStorage.removeItem('td:' + tpl + ':' + key); } catch (e) {} }
};
const money = n => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
let toastTimer;
function toast(msg) {
  let el = $('#td-toast');
  if (!el) { el = document.createElement('div'); el.id = 'td-toast'; el.className = 'toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('is-visible');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('is-visible'), 3600);
}
window.tdToast = toast;

/* Year */
$$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

/* Mobile navigation */
$$('[data-nav-toggle]').forEach(btn => {
  const header = btn.closest('header');
  const panel = header ? $('.nav-panel', header) : null;
  if (!panel) return;
  btn.addEventListener('click', () => {
    const open = panel.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('nav-open', open);
    const label = $('.sr-only', btn); if (label) label.textContent = open ? 'Close menu' : 'Open menu';
  });
});
document.addEventListener('click', e => {
  if (!e.target.closest('.site-header')) { $$('.nav-panel.is-open').forEach(p => p.classList.remove('is-open')); $$('[data-nav-toggle]').forEach(b => b.setAttribute('aria-expanded', 'false')); document.body.classList.remove('nav-open'); }
});
$$('.nav-panel a').forEach(a => a.addEventListener('click', () => {
  const panel = a.closest('.nav-panel'); if (panel) panel.classList.remove('is-open');
  const btn = $('[data-nav-toggle]', a.closest('.site-header') || document); if (btn) btn.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('nav-open');
}));

/* Header on scroll */
const siteHeader = $('.site-header');
if (siteHeader) {
  const onScroll = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
}

/* Scroll reveal */
const revealEls = $$('[data-reveal]');
if ('IntersectionObserver' in window && !reduced && revealEls.length) {
  const io = new IntersectionObserver(entries => { entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } }); }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
  revealEls.forEach(el => io.observe(el));
} else { revealEls.forEach(el => el.classList.add('is-visible')); }

/* Accordions: keep one open in a group */
$$('[data-accordion]').forEach(group => {
  const items = $$('details', group);
  items.forEach(d => d.addEventListener('toggle', () => { if (d.open) items.forEach(o => { if (o !== d) o.open = false; }); }));
});

/* Modals */
let lastFocus = null;
function openModal(id) {
  const m = document.getElementById(id); if (!m) return;
  lastFocus = document.activeElement; m.classList.add('is-open'); m.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open');
  const f = m.querySelector('button, a, input, select, textarea'); if (f) f.focus();
}
function closeModal(m) {
  if (!m) m = $('.modal.is-open'); if (!m) return;
  m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-open'); if (lastFocus) lastFocus.focus();
}
document.addEventListener('click', e => {
  const opener = e.target.closest('[data-modal-open]');
  if (opener) { e.preventDefault(); openModal(opener.getAttribute('data-modal-open')); return; }
  if (e.target.closest('[data-modal-close]')) { e.preventDefault(); closeModal(e.target.closest('.modal')); return; }
  if (e.target.classList && e.target.classList.contains('modal')) closeModal(e.target);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); const lb = $('.lightbox.is-open'); if (lb) lb.classList.remove('is-open'); } });
window.tdOpenModal = openModal;
window.tdCloseModal = closeModal;

/* Forms (generic, with demo feedback) */
const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
function fieldError(field, message) {
  const wrap = field.closest('.field') || field.parentElement;
  let err = wrap ? $('.field__error', wrap) : null;
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (wrap) wrap.classList.toggle('has-error', !!message);
  if (message && wrap) { if (!err) { err = document.createElement('p'); err.className = 'field__error'; wrap.appendChild(err); } err.textContent = message; }
  else if (err) err.textContent = '';
}
function validateField(field) {
  if (field.disabled || field.type === 'hidden') return true;
  const val = (field.value || '').trim();
  let msg = '';
  if (field.required && !val) msg = field.tagName === 'SELECT' ? 'Please choose an option.' : 'Please fill in this field.';
  else if (field.type === 'email' && val && !emailOk(val)) msg = 'Please enter a valid email address.';
  else if (field.type === 'url' && val && !/^https?:\/\/.+\..+/.test(val)) msg = 'Use a full URL, starting with http:// or https://.';
  else if (field.type === 'number' && val) { const n = Number(val); if (field.min !== '' && n < Number(field.min)) msg = 'Value must be at least ' + field.min + '.'; if (field.max !== '' && n > Number(field.max)) msg = 'Value must be ' + field.max + ' or less.'; }
  else if (field.type === 'checkbox' && field.required && !field.checked) msg = 'Please tick this box to continue.';
  if (field.dataset.match && val !== (document.getElementById(field.dataset.match) || {}).value) msg = 'The values do not match.';
  fieldError(field, msg); return !msg;
}
function validateForm(form) {
  let ok = true; let first = null;
  $$('input, select, textarea', form).forEach(f => { if (f.type === 'radio') return; if (f.type === 'checkbox') { const wrap = f.closest('.field'); if (f.required && !f.checked) { if (wrap) wrap.classList.add('has-error'); ok = false; if (!first) first = f; } return; } if (!validateField(f)) { ok = false; if (!first) first = f; } });
  $$('[data-radio-required]', form).forEach(group => { const name = group.dataset.radioRequired; if (!form.querySelector('input[name="' + name + '"]:checked')) { ok = false; if (!first) first = group; toast('Please choose one option.'); } });
  if (first) first.focus();
  return ok;
}
function showFormSuccess(form, message) {
  let box = $('[data-form-success]', form);
  if (box) { box.hidden = false; if (message) { const m = $('[data-success-message]', box); if (m) m.textContent = message; } box.setAttribute('tabindex', '-1'); box.focus({ preventScroll: false }); } else { toast(message || 'Thank you — your form has been validated.'); }
  const btn = $('button[type="submit"]', form); if (btn) { btn.dataset.original = btn.dataset.original || btn.innerHTML; btn.innerHTML = 'Received — demo only'; }
}
$$('form[data-form]').forEach(form => {
  if (form.hasAttribute('data-multistep')) return;
  form.setAttribute('novalidate', '');
  $$('input, select, textarea', form).forEach(f => { f.addEventListener('blur', () => validateField(f)); f.addEventListener('input', () => { if (f.closest('.has-error')) validateField(f); }); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validateForm(form)) { toast('Please check the highlighted fields.'); return; }
    const data = {}; new FormData(form).forEach((v, k) => { if (typeof v === 'string') data[k] = v; });
    if (!form.hasAttribute('data-no-save')) { const all = store.get('forms', []); all.unshift({ form: form.dataset.form || 'form', at: new Date().toISOString(), fields: data }); store.set('forms', all.slice(0, 12)); }
    showFormSuccess(form, form.dataset.success || 'Thank you. Your details passed validation. This is a front-end demo, so nothing was sent or stored on a server.');
    if (form.dataset.reset === 'true') form.reset();
    if (form.dataset.bookingSummary) { const s = $(form.dataset.bookingSummary); if (s) s.hidden = false; }
  });
});
window.tdValidateForm = validateForm;


/* Filter + search + sort */
$$('[data-filter-scope]').forEach(scope => {
  const items = $$('[data-item]', scope);
  if (!items.length) return;
  const chips = $$('[data-filter]', scope);
  const search = $('[data-search]', scope);
  const sort = $('[data-sort]', scope);
  const count = $('[data-result-count]', scope);
  const empty = $('[data-empty]', scope);
  let active = 'all';
  function apply() {
    const q = (search && search.value || '').trim().toLowerCase();
    let shown = 0;
    items.forEach(item => {
      const cat = (item.dataset.category || item.dataset.cat || '').toLowerCase();
      const text = ((item.dataset.searchText || '') + ' ' + item.textContent).toLowerCase();
      const okCat = active === 'all' || cat.split('|').map(s => s.trim()).includes(active.toLowerCase());
      const okQ = !q || text.includes(q);
      const show = okCat && okQ; item.hidden = !show; if (show) shown++;
    });
    if (sort) {
      const v = sort.value; const parent = items[0].parentElement;
      const sorted = items.slice().sort((a, b) => {
        if (v === 'title') return (a.dataset.title || a.textContent).localeCompare(b.dataset.title || b.textContent);
        if (v === 'title-desc') return (b.dataset.title || b.textContent).localeCompare(a.dataset.title || a.textContent);
        if (v === 'price-asc') return Number(a.dataset.price || 0) - Number(b.dataset.price || 0);
        if (v === 'price-desc') return Number(b.dataset.price || 0) - Number(a.dataset.price || 0);
        if (v === 'date') return Number(b.dataset.date || 0) - Number(a.dataset.date || 0);
        return Number(a.dataset.order || 0) - Number(b.dataset.order || 0);
      });
      sorted.forEach(el => parent.appendChild(el));
    }
    if (count) count.textContent = shown;
    if (empty) empty.hidden = shown !== 0;
  }
  chips.forEach(chip => chip.addEventListener('click', () => {
    active = chip.dataset.filter || 'all'; chips.forEach(c => { c.classList.toggle('is-active', c === chip); c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); }); apply();
  }));
  if (search) search.addEventListener('input', apply);
  if (sort) sort.addEventListener('change', apply);
  const reset = $('[data-filter-reset]', scope);
  if (reset) reset.addEventListener('click', () => { active = 'all'; if (search) search.value = ''; if (sort) sort.value = 'default'; chips.forEach((c, i) => { c.classList.toggle('is-active', i === 0); c.setAttribute('aria-pressed', i === 0 ? 'true' : 'false'); }); apply(); });
  try {
    const params = new URLSearchParams(location.search);
    const q0 = params.get('q'); const cat0 = (params.get('cat') || '').trim();
    if (q0 && search) search.value = q0;
    if (cat0 && cat0 !== 'all') {
      const chip = chips.find(c => (c.dataset.filter || '').toLowerCase() === cat0.toLowerCase());
      const value = chip ? chip.dataset.filter : ((items.find(i => (i.dataset.category || '').toLowerCase() === cat0.toLowerCase()) || {}).dataset || {}).category || '';
      if (value) { active = value; chips.forEach(c => { const on = (c.dataset.filter || '') === value; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    }
  } catch (err) {}
  apply();
});


/* Reading mode + progress + font size */
(function () {
  let scale = 1;
  const toggle = $('[data-reading-toggle]'); if (toggle) toggle.addEventListener('click', () => { const on = document.body.classList.toggle('reading-mode'); toggle.setAttribute('aria-pressed', on ? 'true' : 'false'); if (on) { document.body.classList.add('is-reading'); } else { document.body.classList.remove('is-reading'); } toast(on ? 'Reading mode on. Press Esc to exit.' : 'Reading mode off.'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('is-reading')) { document.body.classList.remove('is-reading', 'reading-mode'); const t = $('[data-reading-toggle]'); if (t) t.setAttribute('aria-pressed', 'false'); } });
  $$('[data-font-step]').forEach(btn => btn.addEventListener('click', () => { scale = Math.min(1.35, Math.max(0.85, scale + Number(btn.dataset.fontStep))); root.style.setProperty('--reader-scale', scale); toast('Article text size: ' + Math.round(scale * 100) + '%'); }));
  const bar = $('[data-reading-progress]');
  if (bar) { const upd = () => { const h = document.documentElement.scrollHeight - window.innerHeight; bar.style.width = Math.max(0, Math.min(100, h > 0 ? (window.scrollY / h) * 100 : 0)) + '%'; }; upd(); window.addEventListener('scroll', upd, { passive: true }); }
})();


/* Custom audio players */
$$('[data-audio-player]').forEach(player => {
  const audio = $('audio', player), btn = $('[data-play]', player), seek = $('[data-seek]', player), time = $('[data-time]', player), label = $('[data-play-label]', player); if (!audio) return;
  function fmt(t) { if (!isFinite(t)) return '0:00'; const m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + String(s).padStart(2, '0'); }
  function icon(playing) { if (btn) btn.innerHTML = playing ? '<span aria-hidden="true">❚❚</span><span class="sr-only">Pause episode</span>' : '<span aria-hidden="true">▶</span><span class="sr-only">Play episode</span>'; }
  function toggle() { if (audio.paused) { audio.play().catch(() => toast('Audio preview is not available in this browser.')); } else audio.pause(); }
  if (btn) btn.addEventListener('click', toggle);
  audio.addEventListener('play', () => { icon(true); if (label) label.textContent = 'Pause preview'; });
  audio.addEventListener('pause', () => { icon(false); if (label) label.textContent = 'Play preview'; });
  audio.addEventListener('timeupdate', () => { if (seek) seek.value = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0; if (time) time.textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration); });
  if (seek) seek.addEventListener('input', () => { if (audio.duration) audio.currentTime = (Number(seek.value) / 100) * audio.duration; });
  audio.addEventListener('ended', () => { icon(false); if (seek) seek.value = 0; });
  icon(false);
});


/* Light / dark theme */
$$('[data-theme-toggle]').forEach(btn => {
  const key = 'theme'; const initial = store.get(key, 'light'); root.setAttribute('data-theme', initial); btn.setAttribute('aria-pressed', initial === 'dark' ? 'true' : 'false');
  btn.addEventListener('click', () => { const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', next); store.set(key, next); btn.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false'); toast(next === 'dark' ? 'Dark theme on' : 'Light theme on'); });
});

})();
