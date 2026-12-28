window.TD_PRODUCTS = [{"id": "p1", "name": "Recycled Mailer Box", "price": 58, "category": "Packaging", "f1": "Packaging", "f2": "100 units", "blurb": "Sturdy corrugated boxes with a kraft finish.", "index": 0, "badge": "Limited", "stock": 17}, {"id": "p2", "name": "Concentrated Surface Cleaner", "price": 44, "category": "Cleaning", "f1": "Cleaning", "f2": "500 units", "blurb": "A plant-based concentrate in returnable containers.", "index": 1, "badge": "Popular", "stock": 4}, {"id": "p3", "name": "Kraft Paper Roll", "price": 36, "category": "Office", "f1": "Office", "f2": "100 units", "blurb": "FSC-certified wrapping paper, 70 gsm.", "index": 2, "badge": "New", "stock": 9}, {"id": "p4", "name": "Hi-Vis Safety Vest", "price": 62, "category": "Safety", "f1": "Safety", "f2": "100 units", "blurb": "Lightweight mesh with reflective bands.", "index": 3, "badge": "Low stock", "stock": 14}, {"id": "p5", "name": "Packing Tape Carton", "price": 28, "category": "Packaging", "f1": "Packaging", "f2": "1000 units", "blurb": "Strong water-based adhesive on recycled backing.", "index": 4, "badge": "Editor pick", "stock": 19}, {"id": "p6", "name": "Refillable Whiteboard Marker", "price": 48, "category": "Office", "f1": "Office", "f2": "500 units", "blurb": "Low-odour ink with replaceable tips.", "index": 5, "badge": "Restocked", "stock": 6}];
window.TD_STORE = {"theme": "wholesale", "prefix": "../", "shopUrl": "shop.html", "f1": {"label": "Category", "values": ["Packaging", "Cleaning", "Office", "Safety"]}, "f2": {"label": "Tier", "values": ["100 units", "500 units", "1000 units", "5000 units"]}, "bulk": false, "digital": false, "freeShip": 75, "coupons": [{"code": "SAVE10", "pct": 10}]};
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


/* Simple scroll carousel */
$$('[data-carousel]').forEach(car => {
  const track = $('[data-carousel-track]', car); if (!track) return;
  const step = () => Math.max(240, track.clientWidth * 0.82);
  const prev = $('[data-carousel-prev]', car), next = $('[data-carousel-next]', car);
  if (prev) prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
  if (next) next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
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


/* Storefront: filters, variants, cart, wishlist, quick view, compare (localStorage demo) */
(function () {
  const PRODUCTS = window.TD_PRODUCTS || []; const SC = window.TD_STORE || {};
  if (!PRODUCTS.length) return;
  const P = id => PRODUCTS.find(p => p.id === id);
  let cart = store.get('cart', []); let wishlist = store.get('wishlist', []); let coupon = store.get('coupon', '');
  const isHome = document.body && document.body.dataset.page === 'index';
  const prefix = isHome ? '' : (SC.prefix || '../'); const pg = isHome ? 'pages/' : '';
  const coupons = SC.coupons || [{ code: 'SAVE10', pct: 10 }];
  function saveCart() { store.set('cart', cart); }
  function saveWish() { store.set('wishlist', wishlist); }
  function priceFor(p, f1, f2) {
    let price = p.price;
    if (SC.theme === 'rental') { const m = { '1 month': 1, '3 months': 2.8, '6 months': 5.4, '12 months': 9.6 }; price = price * (m[f2] || 1); }
    if (SC.theme === 'subscription') { const m = { 'Monthly': 1, '3 months': 2.85, '6 months': 5.4 }; price = price * (m[f1] || 1); }
    return Math.round(price * 100) / 100;
  }
  function lineKey(id, f1, f2) { return [id, f1 || '', f2 || ''].join('|'); }
  function addToCart(id, qty, f1, f2) {
    const p = P(id); if (!p) return; qty = Math.max(1, Number(qty) || 1); f1 = f1 || p.f1; f2 = f2 || p.f2; const key = lineKey(id, f1, f2);
    const existing = cart.find(i => i.key === key); if (existing) existing.qty += qty; else cart.push({ key: key, id: id, qty: qty, f1: f1, f2: f2 });
    saveCart(); paintCounters(); renderCart(); const btn = $('[data-product-add]'); if (btn) toast(p.name + ' added to cart (demo).'); else toast(p.name + ' added to cart (demo).');
  }
  function toggleWish(id) { const i = wishlist.indexOf(id); if (i >= 0) wishlist.splice(i, 1); else wishlist.push(id); saveWish(); paintWishButtons(); paintCounters(); renderWishlist(); const p = P(id); toast((wishlist.includes(id) ? 'Saved to wishlist: ' : 'Removed from wishlist: ') + (p ? p.name : 'item')); }
  function paintWishButtons() { $$('[data-wishlist-toggle]').forEach(b => { const on = wishlist.includes(b.dataset.wishlistToggle); b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); const lbl = $('[data-wishlist-label]', b); if (lbl) lbl.textContent = on ? 'Saved' : 'Save'; }); }
  function paintCounters() { const c = cart.reduce((n, i) => n + i.qty, 0); $$('[data-cart-count]').forEach(el => { el.textContent = c; el.classList.toggle('is-empty', c === 0); }); $$('[data-wishlist-count]').forEach(el => el.textContent = wishlist.length); }
  function totals() {
    const lines = cart.map(i => { const p = P(i.id); if (!p) return null; const unit = priceFor(p, i.f1, i.f2); return Object.assign({}, i, { p: p, unit: unit, line: Math.round(unit * i.qty * 100) / 100 }); }).filter(Boolean);
    const qty = lines.reduce((n, l) => n + l.qty, 0); const subtotal = lines.reduce((n, l) => n + l.line, 0);
    let bulk = 0; if (SC.bulk && qty >= 50) bulk = subtotal * 0.15; else if (SC.bulk && qty >= 10) bulk = subtotal * 0.08;
    const couponObj = coupons.find(c => c.code.toUpperCase() === String(coupon || '').toUpperCase());
    const couponAmt = couponObj ? (subtotal - bulk) * (couponObj.pct / 100) : 0;
    const digital = !!SC.digital; const shipping = digital || subtotal === 0 || (subtotal - bulk - couponAmt) >= (SC.freeShip || 75) ? 0 : 8;
    const total = Math.max(0, subtotal - bulk - couponAmt + shipping);
    return { lines: lines, qty: qty, subtotal: subtotal, bulk: bulk, couponObj: couponObj, couponAmt: couponAmt, shipping: shipping, total: total, digital: digital };
  }
  function downloadBlob(name, content) { const blob = new Blob([content], { type: 'text/plain;charset=utf-8' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1200); }
  function renderCart() {
    const root = $('[data-cart-root]'); if (!root) return; const t = totals(); const success = $('[data-checkout-success]');
    if (!t.lines.length) { root.innerHTML = '<div class="empty-state"><div class="empty-state__icon" aria-hidden="true">🛍</div><h2>Your cart is empty</h2><p>Explore the collection and add something you like. Your cart is saved only in this browser.</p><a class="btn btn--primary" href="' + (pg + (SC.shopUrl || 'shop.html')) + '">Browse the shop</a></div>'; if (success && !success.dataset.keepOpen) success.hidden = true; return; }
    root.innerHTML = '<div class="cart-layout"><div class="cart-lines">' + t.lines.map(l => '<article class="cart-line" data-cart-line="' + esc(l.key) + '"><a class="cart-line__media" href="' + pg + 'product.html?id=' + l.id + '"><img src="' + prefix + 'assets/images/product-' + (l.p.index + 1) + '.svg" alt="' + esc(l.p.name) + '" width="120" height="120" loading="lazy"></a><div class="cart-line__body"><p class="eyebrow">' + esc(l.p.category) + '</p><h3><a href="' + pg + 'product.html?id=' + l.id + '">' + esc(l.p.name) + '</a></h3><p class="cart-line__meta">' + esc(l.f1) + (l.f2 ? ' · ' + esc(l.f2) : '') + ' · ' + money(l.unit) + ' each</p><div class="cart-line__controls"><div class="qty" role="group" aria-label="Quantity for ' + esc(l.p.name) + '"><button type="button" data-cart-action="dec" data-key="' + esc(l.key) + '" aria-label="Decrease quantity">−</button><span aria-live="polite">' + l.qty + '</span><button type="button" data-cart-action="inc" data-key="' + esc(l.key) + '" aria-label="Increase quantity">+</button></div><button type="button" class="link-btn" data-cart-remove="' + esc(l.key) + '">Remove</button></div></div><strong class="cart-line__total">' + money(l.line) + '</strong></article>').join('') + '</div><aside class="cart-summary" aria-label="Order summary"><h2>Order summary</h2><dl><div><dt>Subtotal</dt><dd data-cart-subtotal>' + money(t.subtotal) + '</dd></div>' + (t.bulk ? '<div><dt>Bulk saving' + (SC.bulk ? ' (automatic)' : '') + '</dt><dd data-cart-bulk>−' + money(t.bulk) + '</dd></div>' : '') + (t.couponObj ? '<div><dt>Coupon ' + esc(t.couponObj.code) + '</dt><dd>−' + money(t.couponAmt) + '</dd></div>' : '') + '<div><dt>' + (t.digital ? 'Delivery' : 'Shipping') + '</dt><dd>' + (t.digital ? 'Instant download' : (t.shipping ? money(t.shipping) : 'Free')) + '</dd></div><div class="cart-summary__total"><dt>Total</dt><dd data-cart-total>' + money(t.total) + '</dd></div></dl><div class="coupon"><label for="coupon-code">Coupon code</label><div class="coupon__row"><input id="coupon-code" type="text" placeholder="SAVE10" value="' + esc(coupon) + '" autocomplete="off"><button type="button" class="btn btn--ghost" data-coupon-apply>Apply</button></div><p class="hint">Demo code: <code>SAVE10</code> for 10% off. ' + (SC.bulk ? 'Bulk pricing: save 8% on 10+ items, 15% on 50+.' : '') + '</p></div>' + '<button type="button" class="btn btn--primary btn--block" data-checkout>Continue to demo checkout</button><div data-checkout-success hidden class="form-success" role="status"></div><p class="cart-note">Front-end demo: no payment is taken and no order is sent.</p></aside></div>';
  }
  function renderWishlist() {
    const root = $('[data-wishlist-root]'); if (!root) return; const items = wishlist.map(P).filter(Boolean);
    if (!items.length) { root.innerHTML = '<div class="empty-state"><div class="empty-state__icon" aria-hidden="true">♡</div><h2>No saved items yet</h2><p>Tap “Save” on any product and it will wait for you here. Wishlist data stays in this browser.</p><a class="btn btn--primary" href="' + pg + 'shop.html">Find something you like</a></div>'; return; }
    root.innerHTML = '<div class="product-grid">' + items.map(p => '<article class="product-card"><a class="product-card__media" href="' + pg + 'product.html?id=' + p.id + '"><img src="../assets/images/product-' + (p.index + 1) + '.svg" alt="' + esc(p.name) + '" width="600" height="600" loading="lazy"></a><div class="product-card__body"><p class="eyebrow">' + esc(p.category) + '</p><h3><a href="' + pg + 'product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3><p class="product-card__desc">' + esc(p.blurb) + '</p><div class="product-card__foot"><strong>' + money(p.price) + '</strong><div class="product-card__actions"><button type="button" class="btn btn--primary btn--sm" data-wish-move="' + p.id + '">Move to cart</button><button type="button" class="icon-btn" data-wishlist-toggle="' + p.id + '" aria-label="Remove ' + esc(p.name) + ' from wishlist" aria-pressed="true">♥</button></div></div></div></article>').join('') + '</div>';
  }
  /* Catalogue controls */
  const shop = $('[data-shop-page]');
  if (shop) {
    const cards = $$('[data-product-card]', shop); let active = { f1: 'all', f2: 'all' };
    const search = $('[data-shop-search]', shop), sort = $('[data-shop-sort]', shop), count = $('[data-shop-count]', shop), empty = $('[data-shop-empty]', shop);
    function apply() {
      const q = (search && search.value || '').trim().toLowerCase(); let shown = 0;
      cards.forEach(c => { const ok1 = active.f1 === 'all' || c.dataset.f1 === active.f1; const ok2 = active.f2 === 'all' || c.dataset.f2 === active.f2; const okQ = !q || ((c.dataset.name || '') + ' ' + (c.dataset.text || '') + ' ' + (c.dataset.category || '')).toLowerCase().includes(q); const show = ok1 && ok2 && okQ; c.hidden = !show; if (show) shown++; });
      if (sort) { const v = sort.value; const grid = cards[0].parentElement; cards.slice().sort((a, b) => v === 'price-asc' ? Number(a.dataset.price) - Number(b.dataset.price) : v === 'price-desc' ? Number(b.dataset.price) - Number(a.dataset.price) : v === 'name' ? a.dataset.name.localeCompare(b.dataset.name) : Number(a.dataset.order) - Number(b.dataset.order)).forEach(el => grid.appendChild(el)); }
      if (count) count.textContent = shown; if (empty) empty.hidden = shown !== 0;
    }
    $$('[data-shop-filter]', shop).forEach(btn => btn.addEventListener('click', () => { const g = btn.dataset.group; active[g] = btn.dataset.value || 'all'; $$('[data-shop-filter][data-group="' + g + '"]', shop).forEach(x => { x.classList.toggle('is-active', x === btn); x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); }); apply(); }));
    if (search) search.addEventListener('input', apply); if (sort) sort.addEventListener('change', apply);
    const reset = $('[data-shop-reset]', shop); if (reset) reset.addEventListener('click', () => { active = { f1: 'all', f2: 'all' }; if (search) search.value = ''; if (sort) sort.value = 'default'; $$('[data-shop-filter]', shop).forEach(x => { const on = (x.dataset.value || 'all') === 'all'; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); apply(); });
    const compareBtn = $('[data-compare-open]', shop), compareBox = $('#compare-modal');
    function paintCompare() { const picked = $$('[data-compare]:checked', shop).map(c => c.value); if (compareBtn) { compareBtn.disabled = picked.length < 2; const lbl = $('[data-compare-label]', compareBtn); if (lbl) lbl.textContent = picked.length ? 'Compare (' + picked.length + ')' : 'Compare'; } if (compareBox) { $$('[data-compare-check]', compareBox).forEach(c => c.checked = picked.includes(c.value)); } }
    $$('[data-compare]', shop).forEach(c => c.addEventListener('change', () => { const picked = $$('[data-compare]:checked', shop); if (picked.length > 3) { c.checked = false; toast('Choose up to three products to compare.'); } paintCompare(); }));
    if (compareBtn && compareBox) compareBtn.addEventListener('click', () => { const picked = $$('[data-compare]:checked', shop).map(c => c.value).map(P).filter(Boolean); const body = $('[data-compare-body]', compareBox); if (!body) return; const rows = [['Price', p => money(p.price)], ['Collection', p => p.category], [SC.f1.label || 'Option', p => p.f1], [SC.f2.label || 'Option 2', p => p.f2], ['Details', p => p.blurb], ['Stock', p => p.stock + ' in stock']]; body.innerHTML = rows.map(r => '<tr><th scope="row">' + esc(r[0]) + '</th>' + picked.map(p => '<td>' + esc(r[1](p)) + '</td>').join('') + '</tr>').join(''); const head = $('[data-compare-head]', compareBox); if (head) head.innerHTML = '<th scope="col">Feature</th>' + picked.map(p => '<th scope="col">' + esc(p.name) + '</th>').join(''); openModal('compare-modal'); }); paintCompare();
  }
  /* Product detail */
  const pd = $('[data-product-page]');
  if (pd) {
    const params = new URLSearchParams(location.search); const id = params.get('id') || PRODUCTS[0].id; const p = P(id) || PRODUCTS[0];
    const set = (sel, txt) => { const el = $(sel, pd); if (el) el.textContent = txt; }; set('[data-pd-name]', p.name); set('[data-pd-price]', money(p.price)); set('[data-pd-desc]', p.blurb); set('[data-pd-badge]', p.badge); set('[data-pd-cat]', p.category); set('[data-pd-stock]', p.stock + ' in stock · ready to ship'); set('[data-pd-breadcrumb]', p.category); const img = $('[data-pd-image]', pd); if (img) { img.src = prefix + 'assets/images/product-' + (p.index + 1) + '.svg'; img.alt = p.name + ' — original product illustration'; } document.title = p.name + ' · ' + (document.title.split('·').pop() || 'Shop');
    const f1 = $('#pd-f1'), f2 = $('#pd-f2'); if (f1 && SC.f1) { f1.innerHTML = SC.f1.values.map(v => '<option' + (v === p.f1 ? ' selected' : '') + '>' + esc(v) + '</option>').join(''); } if (f2 && SC.f2) { f2.innerHTML = SC.f2.values.map(v => '<option' + (v === p.f2 ? ' selected' : '') + '>' + esc(v) + '</option>').join(''); }
    const price = $('[data-pd-price]'), qty = $('#pd-qty'), add = $('[data-product-add]'), wish = $('[data-product-wish]'); if (wish) { wish.dataset.wishlistToggle = p.id; wish.dataset.id = p.id; }
    function paintPrice() { if (!price) return; const opts = []; if (f1) { const sel = $('option:checked', f1); opts.push(sel ? sel.textContent : ''); } if (f2) { const sel2 = $('option:checked', f2); opts.push(sel2 ? sel2.textContent : ''); } price.textContent = money(priceFor(p, f1 ? f1.value : p.f1, f2 ? f2.value : p.f2)); }
    if (f1) f1.addEventListener('change', paintPrice); if (f2) f2.addEventListener('change', paintPrice); paintPrice();
    if (add) { add.dataset.id = p.id; add.addEventListener('click', () => addToCart(p.id, qty ? qty.value : 1, f1 ? f1.value : p.f1, f2 ? f2.value : p.f2)); }
    paintWishButtons();
  }
  /* Delegated actions */
  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add-to-cart]'); if (add) { const id = add.dataset.addToCart || add.dataset.id; const p = P(id); if (p) addToCart(id, add.dataset.qty || 1, add.dataset.f1, add.dataset.f2); return; }
    const wishBtn = e.target.closest('[data-wishlist-toggle]'); if (wishBtn) { toggleWish(wishBtn.dataset.wishlistToggle || wishBtn.dataset.id); return; }
    const qv = e.target.closest('[data-quickview]'); if (qv) { const p = P(qv.dataset.quickview); if (!p) return; const modal = $('#quickview-modal'); if (!modal) return; const set = (s, v) => { const el = $(s, modal); if (el) el.textContent = v; }; set('[data-qv-name]', p.name); set('[data-qv-price]', money(p.price)); set('[data-qv-desc]', p.blurb); set('[data-qv-meta]', p.category + ' · ' + p.f1 + ' · ' + p.f2); const im = $('[data-qv-img]', modal); if (im) { im.src = prefix + 'assets/images/product-' + (p.index + 1) + '.svg'; im.alt = p.name; } const qa = $('[data-qv-add]', modal); if (qa) { qa.dataset.id = p.id; qa.textContent = 'Add to cart · ' + money(p.price); } openModal('quickview-modal'); return; }
    const qvAdd = e.target.closest('[data-qv-add]'); if (qvAdd) { addToCart(qvAdd.dataset.id, 1); closeModal($('#quickview-modal')); return; }
    const act = e.target.closest('[data-cart-action]'); if (act) { const line = cart.find(i => i.key === act.dataset.key); if (line) { line.qty += act.dataset.cartAction === 'inc' ? 1 : -1; if (line.qty <= 0) cart = cart.filter(i => i !== line); saveCart(); paintCounters(); renderCart(); } return; }
    const rm = e.target.closest('[data-cart-remove]'); if (rm) { cart = cart.filter(i => i.key !== rm.dataset.cartRemove); saveCart(); paintCounters(); renderCart(); toast('Item removed from cart.'); return; }
    if (e.target.closest('[data-coupon-apply]')) { const inp = $('#coupon-code'); const code = (inp && inp.value || '').trim(); const found = coupons.find(c => c.code.toUpperCase() === code.toUpperCase()); if (found) { coupon = found.code; store.set('coupon', coupon); renderCart(); toast('Coupon applied: ' + found.pct + '% off (demo).'); } else { coupon = ''; store.set('coupon', ''); renderCart(); toast('That coupon code is not valid. Try SAVE10.'); } return; }
    if (e.target.closest('[data-clear-cart]')) { cart = []; coupon = ''; store.set('coupon', ''); saveCart(); paintCounters(); renderCart(); toast('Cart cleared.'); return; }
    const move = e.target.closest('[data-wish-move]'); if (move) { addToCart(move.dataset.wishMove, 1); return; }
    if (e.target.closest('[data-checkout]')) {
      const t = totals(); if (!t.lines.length) { toast('Your cart is empty.'); return; }
      const success = $('[data-checkout-success]'); if (!success) return;
      const order = 'TD-' + Math.floor(100000 + Math.random() * 899999); success.hidden = false;
      success.innerHTML = '<strong>Demo order ' + order + ' confirmed.</strong><p>No payment was taken and no order was sent. This shows how a real checkout confirmation could look.</p>' + (t.digital ? '<p>Your sample files are ready:</p><div class="form-success__downloads">' + t.lines.map(l => '<button type="button" class="btn btn--ghost btn--sm" data-store-download="' + esc(l.p.name) + '">Download ' + esc(l.p.name) + '</button>').join('') + '</div>' : '') + '<p class="cart-note">Cart cleared after this demo checkout.</p>';
      cart = []; coupon = ''; store.set('coupon', ''); saveCart(); paintCounters(); const lines = $('.cart-lines', $('[data-cart-root]')); if (lines) lines.innerHTML = ''; success.dataset.keepOpen = 'true'; const sum = $('.cart-summary', $('[data-cart-root]')); if (sum) { $$('.cart-summary dl, .coupon, [data-checkout], .cart-note', sum).forEach(x => x.hidden = true); }
      success.focus(); return;
    }
    const dl = e.target.closest('[data-store-download]'); if (dl) { const name = dl.dataset.storeDownload; downloadBlob(name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-sample.txt', 'Thank you for trying ' + name + '.\n\nThis is a sample file from a Tech.Dev front-end template demo. In a real store, your purchased file would download here.'); toast('Sample file downloaded.'); }
  });
  paintCounters(); paintWishButtons(); renderCart(); renderWishlist();
})();

})();
