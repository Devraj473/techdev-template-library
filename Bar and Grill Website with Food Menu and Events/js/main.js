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


/* Tabs */
$$('[data-tabs]').forEach(scope => {
  const buttons = $$('[data-tab]', scope);
  const panels = $$('[data-panel]', scope);
  function activate(id) {
    buttons.forEach(b => { const on = b.dataset.tab === id; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    panels.forEach(p => { p.hidden = p.dataset.panel !== id; });
  }
  buttons.forEach((b, i) => {
    b.addEventListener('click', () => activate(b.dataset.tab));
    b.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = buttons[(i + (e.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length]; n.focus(); n.click(); } });
  });
  if (buttons.length) activate(buttons.find(b => b.classList.contains('is-active')) ? $('.is-active', scope).dataset.tab : buttons[0].dataset.tab);
});


/* Lightbox gallery */
(function () {
  const lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image viewer');
  lb.innerHTML = '<button class="lightbox__close" type="button" aria-label="Close image viewer">×</button><button class="lightbox__nav lightbox__prev" type="button" aria-label="Previous image">←</button><div class="lightbox__stage"><img alt=""><p class="lightbox__cap"></p></div><button class="lightbox__nav lightbox__next" type="button" aria-label="Next image">→</button>';
  document.body.appendChild(lb);
  const img = $('img', lb), cap = $('.lightbox__cap', lb); let list = [], idx = 0;
  function show(i) { idx = (i + list.length) % list.length; const a = list[idx]; img.src = a.src; img.alt = a.alt || ''; cap.textContent = a.caption || a.alt || ''; }
  function open(items, i) { list = items; show(i); lb.classList.add('is-open'); $('.lightbox__close', lb).focus(); }
  function close() { lb.classList.remove('is-open'); }
  document.addEventListener('click', e => {
    const tr = e.target.closest('[data-lightbox]'); if (tr) { e.preventDefault(); const group = tr.dataset.lightboxGroup || 'gallery'; const all = $$('[data-lightbox][data-lightbox-group="' + group + '"], [data-lightbox]:not([data-lightbox-group])').filter(x => (x.dataset.lightboxGroup || 'gallery') === group); open(all.map(x => ({ src: x.dataset.full || x.getAttribute('href') || $('img', x) && $('img', x).src, alt: x.dataset.alt || $('img', x) && $('img', x).alt || '', caption: x.dataset.caption || '' })), all.indexOf(tr)); return; }
    if (e.target.closest('.lightbox__close')) close();
    if (e.target.closest('.lightbox__prev')) show(idx - 1);
    if (e.target.closest('.lightbox__next')) show(idx + 1);
    if (e.target === lb) close();
  });
  document.addEventListener('keydown', e => { if (!lb.classList.contains('is-open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
})();


/* Animated counters */
$$('[data-count]').forEach(el => {
  const target = Number(el.dataset.count); const prefix = el.dataset.prefix || '', suffix = el.dataset.suffix || ''; const decimals = Number(el.dataset.decimals || 0);
  function render(v) { el.textContent = prefix + Number(v).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix; }
  if (reduced || !('IntersectionObserver' in window)) { render(target); return; }
  render(0);
  const io = new IntersectionObserver(entries => { entries.forEach(en => { if (!en.isIntersecting) return; io.unobserve(el); const start = performance.now(); const dur = 1300; function tick(now) { const p = Math.min(1, (now - start) / dur); const eased = 1 - Math.pow(1 - p, 3); render(target * eased); if (p < 1) requestAnimationFrame(tick); } requestAnimationFrame(tick); }); }, { threshold: 0.4 });
  io.observe(el);
});


/* Simple scroll carousel */
$$('[data-carousel]').forEach(car => {
  const track = $('[data-carousel-track]', car); if (!track) return;
  const step = () => Math.max(240, track.clientWidth * 0.82);
  const prev = $('[data-carousel-prev]', car), next = $('[data-carousel-next]', car);
  if (prev) prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
  if (next) next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
});


/* Choice chips: time slots, plans, options, quantities */
$$('[data-slot-group]').forEach(group => {
  const input = group.dataset.input ? document.getElementById(group.dataset.input) : null;
  const out = group.dataset.output ? $(group.dataset.output) : null;
  const chips = $$('[data-slot]', group);
  function choose(c) { chips.forEach(x => { x.classList.toggle('is-active', x === c); x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); }); if (input) input.value = c.dataset.slot || c.textContent.trim(); if (out) out.textContent = c.dataset.slot || c.textContent.trim(); }
  chips.forEach(c => c.addEventListener('click', () => { if (c.disabled || c.getAttribute('aria-disabled') === 'true') return; choose(c); }));
  const pre = chips.find(c => c.classList.contains('is-active') && !c.disabled); if (pre) choose(pre);
});

})();
