window.TD_PRODUCTS = [{"id": "p1", "name": "Hand-Rolled Silk Scarf", "price": 190, "category": "Atelier", "f1": "Atelier", "f2": "Silk", "blurb": "A painterly botanical print on mulberry silk.", "index": 0, "badge": "Bestseller", "stock": 2}, {"id": "p2", "name": "Grade-A Cashmere Crew", "price": 340, "category": "Reserve", "f1": "Reserve", "f2": "Cashmere", "blurb": "Two-ply Mongolian cashmere with a clean neckline.", "index": 1, "badge": "New", "stock": 7}, {"id": "p3", "name": "Vegetable-Tanned Weekender", "price": 520, "category": "Noir", "f1": "Noir", "f2": "Leather", "blurb": "Full-grain leather that deepens with every trip.", "index": 2, "badge": "Small batch", "stock": 12}, {"id": "p4", "name": "Celadon Tea Set", "price": 240, "category": "Atelier", "f1": "Atelier", "f2": "Ceramic", "blurb": "A quiet tea service glazed in soft green.", "index": 3, "badge": "Editor pick", "stock": 17}, {"id": "p5", "name": "Linen Duvet Set", "price": 290, "category": "Linen", "f1": "Linen", "f2": "Linen", "blurb": "Stonewashed European flax with mother-of-pearl buttons.", "index": 4, "badge": "Limited", "stock": 4}, {"id": "p6", "name": "Reserve Silk Pillowcase", "price": 120, "category": "Reserve", "f1": "Reserve", "f2": "Silk", "blurb": "22-momme silk with a hidden envelope closure.", "index": 5, "badge": "Studio favourite", "stock": 9}];
window.TD_STORE = {"theme": "luxury", "prefix": "../", "shopUrl": "shop.html", "f1": {"label": "Collection", "values": ["Atelier", "Reserve", "Noir", "Linen"]}, "f2": {"label": "Material", "values": ["Silk", "Cashmere", "Leather", "Ceramic"]}, "bulk": false, "digital": false, "freeShip": 75, "coupons": [{"code": "SAVE10", "pct": 10}]};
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


/* Simple scroll carousel */
$$('[data-carousel]').forEach(car => {
  const track = $('[data-carousel-track]', car); if (!track) return;
  const step = () => Math.max(240, track.clientWidth * 0.82);
  const prev = $('[data-carousel-prev]', car), next = $('[data-carousel-next]', car);
  if (prev) prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
  if (next) next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
});


/* Light / dark theme */
$$('[data-theme-toggle]').forEach(btn => {
  const key = 'theme'; const initial = store.get(key, 'light'); root.setAttribute('data-theme', initial); btn.setAttribute('aria-pressed', initial === 'dark' ? 'true' : 'false');
  btn.addEventListener('click', () => { const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', next); store.set(key, next); btn.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false'); toast(next === 'dark' ? 'Dark theme on' : 'Light theme on'); });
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
