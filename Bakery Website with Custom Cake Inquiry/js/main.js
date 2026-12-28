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


/* Light / dark theme */
$$('[data-theme-toggle]').forEach(btn => {
  const key = 'theme'; const initial = store.get(key, 'light'); root.setAttribute('data-theme', initial); btn.setAttribute('aria-pressed', initial === 'dark' ? 'true' : 'false');
  btn.addEventListener('click', () => { const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', next); store.set(key, next); btn.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false'); toast(next === 'dark' ? 'Dark theme on' : 'Light theme on'); });
});


/* Calculators (front-end demos) */
$$('form[data-calc]').forEach(form => {
  const type = form.dataset.calc || ''; const out = $('[data-calc-output]', form);
  const num = n => { const el = form.elements[n]; const v = el ? parseFloat(el.value) : 0; return isFinite(v) ? v : 0; };
  const val = n => { const el = form.elements[n]; return el ? String(el.value) : ''; };
  const money = (n, d) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: d === undefined ? 0 : d, maximumFractionDigits: d === undefined ? 0 : d });
  function compute() {
    if (!out) return; let html = '';
    if (type === 'estimate') {
      const pages = Math.max(1, num('pages')); const total = pages * 550 * Math.max(0.1, num('complexity')) * Math.max(0.1, num('timeline')) + (val('workshop') === '1' ? 1800 : 0);
      html = '<strong>Indicative range: ' + money(total * 0.9) + ' – ' + money(total * 1.15) + '</strong><p>Based on ' + pages + ' page' + (pages === 1 ? '' : 's') + ', your selected complexity and timeline. A written proposal would confirm the scope.</p>';
    } else if (type === 'bulk') {
      const price = num('product'), qty = Math.max(1, Math.floor(num('quantity'))); const sub = price * qty; const pct = qty >= 50 ? 15 : qty >= 10 ? 8 : 0; const disc = sub * pct / 100; const del = num('delivery'); const total = sub - disc + del;
      html = '<strong>Estimated total: ' + money(total, 2) + '</strong><p>' + qty + ' units at ' + money(price, 2) + ' = ' + money(sub, 2) + (pct ? ' · bulk saving ' + pct + '% (−' + money(disc, 2) + ')' : ' · add 10+ units for 8% off') + (del ? ' · priority delivery ' + money(del, 2) : ' · standard delivery free') + '.</p>';
    } else if (type === 'cake') {
      const total = num('size') + num('sponge') + num('message');
      html = '<strong>Sample price: ' + money(total, 2) + '</strong><p>Cake ' + money(num('size')) + ' + sponge ' + money(num('sponge')) + (num('message') ? ' + hand-piped message ' + money(num('message')) : '') + '. Collection only. Allow 48 hours.</p>';
    } else if (type === 'rental') {
      const total = num('rate') * num('period') + num('delivery');
      html = '<strong>Total for the period: ' + money(total, 2) + '</strong><p>Effective ' + money(total / Math.max(1, num('period')), 2) + ' per month across the plan, including any delivery add-on. Delivery and pickup are included.</p>';
    } else if (type === 'sip') {
      const m = Math.max(0, num('monthly')), r = num('rate') / 1200, yrs = Math.max(1, num('years')), n = yrs * 12; const fv = r > 0 ? m * ((Math.pow(1 + r, n) - 1) / r) : m * n; const invested = m * n;
      html = '<strong>Projected value: ' + money(fv, 0) + '</strong><p>You contribute ' + money(invested, 0) + ' over ' + yrs + ' years. Estimated growth: ' + money(fv - invested, 0) + '. Returns are assumed to be steady, which real markets never are.</p>';
    } else if (type === 'carbon') {
      const tonnes = (Math.max(0, num('km')) * 52 * Math.max(0, num('car'))) / 1000 + Math.max(0, num('flights')) * 0.5;
      html = '<strong>About ' + tonnes.toFixed(1) + ' tonnes CO₂e per year</strong><p>From weekly car travel and short-haul flights. A rough educational estimate using sample averages — not for offsets or reporting.</p>';
    } else if (type === 'lease') {
      const rent = Math.max(0, num('area')) * Math.max(0, num('rate')); const svc = rent * Math.max(0, num('service')) / 100; const monthly = rent + svc; const term = Math.max(1, num('term'));
      html = '<strong>' + money(monthly, 2) + ' per month</strong><p>Base rent ' + money(rent, 2) + ' + service charge ' + money(svc, 2) + '. Over ' + term + ' year' + (term === 1 ? '' : 's') + ': <strong>' + money(monthly * 12 * term, 0) + '</strong> before tax and legal fees.</p>';
    } else if (type === 'stay') {
      const nights = Math.max(1, Math.floor(num('nights'))); const total = num('rate') * nights + num('cleaning');
      html = '<strong>Estimated stay: ' + money(total, 2) + '</strong><p>' + nights + ' night' + (nights === 1 ? '' : 's') + ' at ' + money(num('rate'), 2) + ' + ' + money(num('cleaning'), 2) + ' cleaning. About ' + money(total / nights, 2) + ' per night. No reservation is made.</p>';
    } else if (type === 'affordability') {
      const income = Math.max(1, num('income')), price = Math.max(0, num('price')), savings = Math.max(0, num('savings')); const ratio = price / income; const dep = price > 0 ? Math.min(100, savings / price * 100) : 0; const verdict = ratio <= 3 ? 'Within a commonly used 3× income guide for this sample scheme.' : ratio <= 4.5 ? 'A stretch under a 3–4.5× income guide. A smaller home or larger deposit may help.' : 'Above the typical 4.5× guide used in this demo. Consider advice before applying.';
      html = '<strong>Price is ' + ratio.toFixed(1) + '× annual income</strong><p>Down payment: ' + dep.toFixed(0) + '% of the price. ' + verdict + '</p>';
    } else if (type === 'roi') {
      const price = Math.max(1, num('price')), annual = num('rent') * 12, eff = annual * (1 - num('vacancy') / 100), costs = num('costs'); const gross = annual / price * 100, net = (eff - costs) / price * 100;
      html = '<strong>Gross yield ' + gross.toFixed(1) + '% · Net yield ' + net.toFixed(1) + '%</strong><p>Annual rent ' + money(annual, 0) + ', allowing for ' + num('vacancy') + '% empty weeks: ' + money(eff, 0) + '. After ' + money(costs, 0) + ' costs: ' + money(eff - costs, 0) + ' before tax and mortgage costs.</p>';
    } else if (type === 'valuation') {
      const base = Math.max(0, num('area')) * 320 * Math.max(0.1, num('ptype')) * Math.max(0.1, num('condition')) * Math.max(0.1, num('location')); const low = base * 0.94, high = base * 1.06;
      html = '<strong>Indicative value: ' + money(low, 0) + ' – ' + money(high, 0) + '</strong><p>A sample estimate from floor area, type, condition and location. Not a formal appraisal; a local agent will refine it after a visit.</p>';
    } else if (type === 'impact') {
      const raw = val('rate').split('|'); const cost = Math.max(0.01, parseFloat(raw[0]) || 1); const unit = raw[1] || 'unit'; const units = Math.max(0, num('amount')) / cost; const whole = Math.floor(units + 0.0001);
      html = '<strong>' + money(num('amount'), 2) + ' could fund about ' + whole.toLocaleString('en-US') + ' ' + esc(unit) + (whole === 1 ? '' : 's') + '</strong><p>A simple illustration using a sample unit cost. Real programmes also have running costs, and we report on every dollar.</p>';
    } else if (type === 'pizza') {
      const total = num('base') + num('size') + num('topping');
      html = '<strong>Sample price: ' + money(total, 2) + '</strong><p>Base pizza ' + money(num('base'), 2) + ' + size ' + money(num('size'), 2) + ' + extra topping ' + money(num('topping'), 2) + '. Demo only — no order is sent.</p>';
    } else if (type === 'catering') {
      const guests = Math.max(1, Math.floor(num('guests'))); const per = num('style') + num('drinks'); const total = guests * per + num('staff');
      html = '<strong>Indicative total: ' + money(total, 0) + '</strong><p>' + guests + ' guests at ' + money(per, 2) + ' each for food and drinks' + (num('staff') ? ' + ' + money(num('staff'), 0) + ' staff service' : '') + ' · about ' + money(total / guests, 2) + ' per guest.</p>';
    } else {
      html = '<strong>Demo calculator</strong><p>This calculator is not configured for this form.</p>';
    }
    out.innerHTML = html;
  }
  form.addEventListener('input', compute); form.addEventListener('change', compute);
  form.addEventListener('submit', e => { e.preventDefault(); compute(); out.setAttribute('tabindex', '-1'); out.focus(); });
  compute();
});

})();
