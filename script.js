'use strict';
const WA_NUMBER = '201055969718', WA_DISPLAY = '01055969718';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const egp = n => `${Number(n || 0).toLocaleString('en-US')} EGP`;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} }
};

/* ---------- Default data ---------- */
const DESC = "A second chance contemporary rom-com where two exes are forced to plan the valentine's day event for university together after breaking up 4 years ago. will old feelings resurface, or where they never gone in the first place?";
const EXCERPT = "CHAPTER ONE\n\n[Sample text: replace this with Chapter 1 from Owner Dashboard → Excerpt.]\n\nThe happiest days don't usually begin with running into your ex-boyfriend. Leonore Payne learned that the hard way, somewhere between her second coffee and the library doors...";
const defaultBooks = () => [
  { id: 'ebook', title: 'The Reread', format: 'E-Book', price: 100, sold: 0, max: 15, desc: DESC, excerpt: EXCERPT, front: 'Images/front.jpg', back: 'Images/back.jpg', spread: '' },
  { id: 'paperback', title: 'The Reread', format: 'Paperback', price: 250, sold: 0, max: 15, desc: DESC, excerpt: EXCERPT, front: 'Images/front.jpg', back: 'Images/back.jpg', spread: '' }
];
const defaultSocial = () => ({
  goodreads: 'https://www.goodreads.com/book/show/269361057?ref_src=ios_share',
  fable: 'https://fable.co/book/the-reread-by-jenna-kamel-9789779597324',
  instagram: 'https://www.instagram.com/bookoloco_?dmpr=MWhteWlrN2dzajhpNg==',
  amazon: 'https://a.co/d/0giRb6ce'
});
const defaultReviews = () => [
  {
    name: 'Chadette',
    rating: 5,
    text: "I don't even know where to begin with this one. I've read plenty of romances, and although the premise wasn't particularly new to me, something about this story just felt different. I loved the writing. The narrative, the descriptions, the vocabulary, the dialogues, the quotes... everything. I kept finding myself appreciating the way the author put things into words. Her choice of words was beautiful and so on point, and I genuinely think the writing added so much to my reading experience.",
    date: '2026-12-19'
  },
  {
    name: 'Lubna',
    rating: 5,
    text: "This book gave me all the feels! Very well written & deeply expressive, I quite literally finished it in one sitting! And don’t get me started on the cover art!!",
    date: '2026-12-16'
  },
  {
    name: 'Maya',
    rating: 5,
    text: "This is one of the best ROM COMS that I ever read ( If it's not the best💗) It made me feel a lot of feelings even the ones I didn't know I can feel, it's so heartwarming, the emotions are deep really deep that I had to think about it for a while, I feel everything the characters feel , If they are hurt I'm hurt too, if they are happy ,mad or even exhausted I feel the same",
    date: '2026-12-16'
  }
];

let books = store.get('bk_books', defaultBooks());
let social = store.get('bk_social', defaultSocial());
let reviews = store.get('bk_reviews', defaultReviews());
let cart = store.get('bk_cart', []);
const saveBooks = () => store.set('bk_books', books);
const saveCart = () => store.set('bk_cart', cart);
const getBook = id => books.find(b => b.id === id);
const left = b => Math.max(0, (+b.max || 15) - (+b.sold || 0));
const soldOut = b => left(b) <= 0;
const isPaper = b => /paper/i.test(b.format);
const signClass = b => isPaper(b) ? 'paperback' : /e-?book/i.test(b.format) ? 'ebook' : 'other';

/* ---------- Toasts & modals ---------- */
function toast(msg, ok) {
  const t = document.createElement('div');
  t.className = 'toast' + (ok ? ' ok' : ''); t.textContent = msg;
  $('#toasts').append(t); setTimeout(() => t.remove(), 3200);
}
function openModal(id) { const m = $('#' + id); m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock'); }
function closeModals() {
  $$('.modal.open').forEach(m => { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); });
  document.body.classList.remove('lock');
}

/* ---------- Covers (front/back swipe & flip) ---------- */
function paneStyle(b, side) {
  if (b.spread) return `background-image:url('${esc(b.spread)}');background-size:300% 100%;background-position:${side === 'front' ? '100%' : '0'} 0`;
  return `background-image:url('${esc(b[side])}')`;
}
const coverHTML = b => `
  <div class="cover-vp" data-side="front">
    <div class="strip">
      <div class="pane" role="img" aria-label="${esc(b.title)} front cover" style="${paneStyle(b, 'front')}"></div>
      <div class="pane" role="img" aria-label="${esc(b.title)} back cover" style="${paneStyle(b, 'back')}"></div>
    </div>
    <button type="button" class="flip-btn" data-act="flip">⇄ Swipe / Flip Back</button>
  </div>`;
function setSide(vp, side) {
  vp.dataset.side = side;
  $('.flip-btn', vp).textContent = side === 'front' ? '⇄ Swipe / Flip Back' : '⇄ Flip to Front';
}
let swipedAt = 0, tx = 0, ty = 0, wheelLock = 0;
document.addEventListener('touchstart', e => {
  if (!e.target.closest('.cover-vp')) return;
  tx = e.touches[0].clientX; ty = e.touches[0].clientY;
}, { passive: true });
document.addEventListener('touchend', e => {
  const vp = e.target.closest('.cover-vp'); if (!vp) return;
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { setSide(vp, dx < 0 ? 'back' : 'front'); swipedAt = Date.now(); }
}, { passive: true });
document.addEventListener('wheel', e => {   // trackpad horizontal swipe
  const vp = e.target.closest('.cover-vp'); if (!vp) return;
  if (Math.abs(e.deltaX) > 30 && Math.abs(e.deltaX) > Math.abs(e.deltaY) && Date.now() - wheelLock > 600) {
    e.preventDefault(); wheelLock = Date.now(); setSide(vp, e.deltaX > 0 ? 'back' : 'front');
  }
}, { passive: false });

/* ---------- Book grid ---------- */
function getActiveBooks() {
  try {
    const saved = JSON.parse(localStorage.getItem('bookoloco_books_v1') || 'null');
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {}
  return typeof books !== 'undefined' && Array.isArray(books) ? books : defaultBooks();
}

function isBookSoldOut(b) {
  return Boolean(b && (b.soldOut || (typeof soldOut === 'function' && soldOut(b))));
}

function renderBooks() {
  const list = getActiveBooks();
  $('#bookGrid').innerHTML = list.map(b => {
    const out = isBookSoldOut(b), l = left(b);
    return `<article class="card ${out ? 'soldout' : ''}" data-open="${esc(b.id)}" tabindex="0" aria-label="${esc(b.title)} ${esc(b.format)}">
      <span class="sign ${signClass(b)}">${esc(b.format)}</span>
      ${out ? '<span class="stamp">Sold Out</span>' : ''}
      ${coverHTML(b)}
      <h3>${esc(b.title)}</h3>
      <div class="price-row"><span class="price">${egp(b.price)}</span>
        <span class="stock ${l <= 5 ? 'low' : ''}">${out ? 'Sold out' : `${b.sold}/${b.max} sold · ${l} left`}</span></div>
      <div class="ship">${isPaper(b) ? 'Shipping calculated at the end with the shipping company' : 'Delivered digitally by email'}</div>
      <div class="btn-row">
        <button class="btn ghost" data-act="add" data-id="${esc(b.id)}" ${out ? 'disabled' : ''}>Add to Cart</button>
        <button class="btn primary" data-act="buy" data-id="${esc(b.id)}" ${out ? 'disabled' : ''}>Buy Now</button>
      </div>
    </article>`;
  }).join('') || '<p class="empty">No books yet.</p>';
}

function openDetail(id) {
  const b = getActiveBooks().find(x => String(x.id) === String(id)) || getBook(id);
  if (!b) return;
  const out = isBookSoldOut(b);
  $('#detailBody').innerHTML = `<div class="detail">
    <div style="position:relative"><span class="sign ${signClass(b)}">${esc(b.format)}</span>${coverHTML(b)}</div>
    <div>
      <span class="eyebrow">by Jenna Kamel</span>
      <h3>${esc(b.title)} <small style="font-size:1.1rem;color:var(--mocha)">· ${esc(b.format)}</small></h3>
      <span class="price">${egp(b.price)}</span>
      ${out ? '<span class="stock low">Sold out</span>' : `<span class="stock">${left(b)} of ${b.max} left</span>`}
      ${isPaper(b) ? '<div class="ship">Shipping calculated at the end with the shipping company</div>' : ''}
      <p class="desc">${esc(b.desc)}</p>
      <div class="btn-row">
        <button class="btn ghost" data-act="add" data-id="${esc(b.id)}" ${out ? 'disabled' : ''}>Add to Cart</button>
        <button class="btn primary" data-act="buy" data-id="${esc(b.id)}" ${out ? 'disabled' : ''}>Buy Now</button>
      </div>

    </div></div>`;
  openModal('detailModal');
}

/* ---------- Cart ---------- */
function cleanCart() { cart = cart.filter(i => getBook(i.id) && !soldOut(getBook(i.id))).map(i => ({ id: i.id, qty: Math.min(i.qty, left(getBook(i.id))) })); }
const cartCount = () => cart.reduce((n, i) => n + i.qty, 0);
const cartTotal = () => cart.reduce((s, i) => s + getBook(i.id).price * i.qty, 0);

function addToCart(id, qty = 1) {
  const b = getBook(id); if (!b) return false;
  if (soldOut(b)) { toast('Sorry, this edition is sold out.'); return false; }
  const line = cart.find(i => i.id === id), have = line ? line.qty : 0;
  if (have + qty > left(b)) { toast(`Only ${left(b)} cop${left(b) === 1 ? 'y' : 'ies'} left.`); return false; }
  line ? line.qty += qty : cart.push({ id, qty });
  saveCart(); renderCart();
  const bd = $('#cartBadge'); bd.classList.add('pop'); setTimeout(() => bd.classList.remove('pop'), 250);
  return true;
}
function renderCart() {
  cleanCart(); saveCart();
  $('#cartBadge').textContent = cartCount();
  const box = $('#cartItems');
  box.innerHTML = cart.length ? cart.map(i => {
    const b = getBook(i.id);
    return `<div class="cart-line">
      <div class="th" style="${paneStyle(b, 'front')}"></div>
      <div><b>${esc(b.title)}</b><small>${esc(b.format)} · ${egp(b.price)}</small>
        <div class="qty"><button type="button" data-act="dec" data-id="${esc(b.id)}" aria-label="Decrease">−</button><span>${i.qty}</span><button type="button" data-act="inc" data-id="${esc(b.id)}" aria-label="Increase">+</button></div></div>
      <div style="text-align:right"><strong>${egp(b.price * i.qty)}</strong><br><button type="button" class="rm" data-act="rm" data-id="${esc(b.id)}">Remove</button></div>
    </div>`;
  }).join('') : '<p class="empty">Your cart is empty. Pick an edition of The Reread to get started 💌</p>';
  $('#subtotal').textContent = egp(cartTotal());
  const hasPaper = cart.some(i => isPaper(getBook(i.id))), hasDigital = cart.some(i => !isPaper(getBook(i.id)));
  $('#fAddr').hidden = !hasPaper; $('#fNote').hidden = !hasPaper; $('#fEmail').hidden = !hasDigital;
  $('#placeOrder').disabled = !cart.length;
}
const payMethod = () => $('input[name=pay]:checked').value;
$$('input[name=pay]').forEach(r => r.addEventListener('change', () => { $('#instaBox').hidden = payMethod() !== 'instapay'; }));

$('#checkoutForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!cart.length) return;
  const name = $('#cName').value.trim(), phone = $('#cPhone').value.trim();
  const addr = $('#cAddr').value.trim(), email = $('#cEmail').value.trim(), note = $('#cNote').value.trim();
  const hasPaper = cart.some(i => isPaper(getBook(i.id))), hasDigital = cart.some(i => !isPaper(getBook(i.id)));
  if (!name || !phone) return toast('Please enter your name and phone number.');
  if (hasPaper && !addr) return toast('Please enter your city & address for delivery.');
  if (hasDigital && !/^\S+@\S+\.\S+$/.test(email)) return toast('Please enter a valid email for E-Book delivery.');
  const insta = payMethod() === 'instapay';
  const lines = cart.map(i => { const b = getBook(i.id); return `• ${b.title} (${b.format}) × ${i.qty} = ${egp(b.price * i.qty)}`; });
  const msg = [
    '📚 *New Order · Bookoloco*', '',
    `👤 Name: ${name}`, `📞 Phone: ${phone}`,
    hasPaper ? `📍 City/Address: ${addr}` : '', hasDigital ? `✉️ Email (E-Book): ${email}` : '',
    '', '🛒 *Order*', ...lines, '',
    `💰 Subtotal: ${egp(cartTotal())}`,
    '🚚 Shipping: to be calculated at the end with the shipping company',
    `💳 Payment: ${insta ? 'InstaPay' : 'Cash on Delivery'}`,
    insta ? '📸 InstaPay: I will send my payment screenshot in this chat.' : '',
    hasPaper && note ? `✍️ Dedication/Signing note: ${note}` : ''
  ].filter((l, i, a) => l !== '' || (a[i - 1] !== '' && i)).join('\n');
  // Update sold counts, then open WhatsApp
  cart.forEach(i => { const b = getBook(i.id); b.sold = Math.min(b.max, (+b.sold || 0) + i.qty); });
  saveBooks(); cart = []; saveCart();
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  e.target.reset(); $('#instaBox').hidden = true;
  closeModals(); renderBooks(); renderCart();
  toast('Order ready! Finish sending it in WhatsApp 💌', true);
});

/* ---------- Reviews ---------- */
let rating = 0;
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
function renderReviews() {
  const n = reviews.length, avg = n ? reviews.reduce((s, r) => s + r.rating, 0) / n : 0;
  $('#avgNum').textContent = avg.toFixed(1);
  $('#avgStars').textContent = stars(Math.round(avg));
  $('#avgCount').textContent = `${n} review${n === 1 ? '' : 's'}`;
  $('#reviewList').innerHTML = reviews.map(r => `<article class="review">
    <div class="top"><span class="name">${esc(r.name)}</span><span class="st" aria-label="${r.rating} stars">${stars(r.rating)}</span></div>
    <time>${esc(r.date)}</time><p>${esc(r.text)}</p></article>`).join('');
}
function paintStars(v) { $$('#starInput button').forEach(b => b.classList.toggle('on', +b.dataset.v <= v)); }
$('#starInput').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { rating = +b.dataset.v; paintStars(rating); } });
$('#starInput').addEventListener('mouseover', e => { const b = e.target.closest('button'); if (b) paintStars(+b.dataset.v); });
$('#starInput').addEventListener('mouseleave', () => paintStars(rating));
$('#reviewForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#rvName').value.trim(), text = $('#rvText').value.trim();
  if (!rating) return toast('Please pick a star rating.');
  if (!name || !text) return toast('Please add your name and a comment.');
  reviews.unshift({ name, rating, text, date: new Date().toISOString().slice(0, 10) });
  store.set('bk_reviews', reviews); e.target.reset(); rating = 0; paintStars(0);
  renderReviews(); toast('Thank you for your review! ⭐', true);
});

/* ---------- Social ---------- */
function renderSocial() {
  const items = [
    ['goodreads', 'Goodreads', 'g'],
    ['fable', 'Fable', 'F'],
    ['instagram', 'Instagram', '@'],
    ['amazon', 'Amazon', 'a']
  ];
  $('#socialRow').innerHTML = items.map(([k, label, ic]) => `<a class="soc" href="${esc(social[k] || '#')}" target="_blank" rel="noopener"><i>${ic}</i>${label}</a>`).join('');
  $('#footSocial').innerHTML = items.map(([k, label]) => `<a href="${esc(social[k] || '#')}" target="_blank" rel="noopener">${label}</a>`).join('');
}

/* ---------- Owner admin ---------- */
const F = (id, f, label, v, type = 'text', cls = '') => `<div class="${cls}"><label>${label}</label><input data-book="${esc(id)}" data-f="${f}" type="${type}" value="${esc(v)}"></div>`;
function renderAdmin() {
  $('#adminBody').innerHTML = `
    <p class="muted">Changes are saved in this browser (localStorage) when you press Save.</p><br>
    ${books.map(b => `<div class="adm-book"><h4>${esc(b.title)} · ${esc(b.format)}
      <button class="btn small danger" type="button" data-act="adm-del" data-id="${esc(b.id)}">Delete</button></h4>
      <div class="adm-grid">
        ${F(b.id, 'title', 'Title', b.title)}
        <div><label>Format sign</label><select data-book="${esc(b.id)}" data-f="format">
          ${['E-Book', 'Paperback'].map(o => `<option ${o === b.format ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
        ${F(b.id, 'price', 'Price (EGP)', b.price, 'number')}
        ${F(b.id, 'sold', 'Copies sold', b.sold, 'number')}
        ${F(b.id, 'max', 'Copy limit (sold-out at)', b.max, 'number')}
        ${F(b.id, 'front', 'Front cover image path', b.front)}
        ${F(b.id, 'back', 'Back cover image path', b.back)}
        ${F(b.id, 'spread', 'Wrap-around spread path (optional)', b.spread)}
        <div class="full"><label>Description</label><textarea rows="3" data-book="${esc(b.id)}" data-f="desc">${esc(b.desc)}</textarea></div>
        <div class="full"><label>Free excerpt / Chapter 1</label><textarea rows="5" data-book="${esc(b.id)}" data-f="excerpt">${esc(b.excerpt)}</textarea></div>
      </div></div>`).join('')}
    <div class="adm-book"><h4>Social links</h4><div class="adm-grid">
      ${['goodreads', 'fable', 'instagram'].map(k => `<div><label>${k[0].toUpperCase() + k.slice(1)} URL</label><input data-social="${k}" value="${esc(social[k])}"></div>`).join('')}
    </div></div>
    <div class="adm-actions">
      <button class="btn primary" type="button" data-act="adm-save">Save changes</button>
      <button class="btn ghost" type="button" data-act="adm-add">+ Add book / edition</button>
      <button class="btn ghost danger" type="button" data-act="adm-reset">Reset to Default Data</button>
    </div>`;
}
function adminCollect() {
  $$('[data-book]').forEach(el => {
    const b = getBook(el.dataset.book); if (!b) return;
    const f = el.dataset.f; b[f] = ['price', 'sold', 'max'].includes(f) ? Math.max(0, +el.value || 0) : el.value.trim();
    if (f === 'max' && !b.max) b.max = 15;
  });
  $$('[data-social]').forEach(el => social[el.dataset.social] = el.value.trim() || '#');
}
function adminSave() {
  adminCollect(); saveBooks(); store.set('bk_social', social);
  renderBooks(); renderCart(); renderSocial(); renderAdmin(); toast('Saved ✔', true);
}
$$('.brand').forEach(el => el.addEventListener('dblclick', () => { renderAdmin(); openModal('adminModal'); }));

/* ---------- Global click handling ---------- */
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal')) return closeModals();
  const t = e.target.closest('[data-act]');
  if (t) {
    const { act, id } = t.dataset;
    switch (act) {
      case 'close': closeModals(); break;
      case 'flip': { const vp = t.closest('.cover-vp'); setSide(vp, vp.dataset.side === 'front' ? 'back' : 'front'); break; }
      case 'add': if (addToCart(id)) toast(`${getBook(id).format} added to cart 🛒`, true); break;
      case 'buy': if (addToCart(id)) { closeModals(); openModal('cartModal'); } break;
      case 'open-cart': renderCart(); openModal('cartModal'); break;
      case 'inc': addToCart(id); break;
      case 'dec': { const l = cart.find(i => i.id === id); if (l && --l.qty <= 0) cart = cart.filter(i => i !== l); saveCart(); renderCart(); break; }
      case 'rm': cart = cart.filter(i => i.id !== id); saveCart(); renderCart(); break;
      case 'copy-wa':
        (navigator.clipboard ? navigator.clipboard.writeText(WA_DISPLAY) : Promise.reject())
          .then(() => toast('WhatsApp number copied: ' + WA_DISPLAY, true))
          .catch(() => { const i = document.createElement('input'); i.value = WA_DISPLAY; document.body.append(i); i.select(); document.execCommand('copy'); i.remove(); toast('WhatsApp number copied: ' + WA_DISPLAY, true); });
        break;
      case 'adm-save': adminSave(); break;
      case 'adm-add': adminCollect(); books.push({ id: 'b' + Date.now(), title: 'New Book', format: 'Paperback', price: 0, sold: 0, max: 15, desc: '', excerpt: '', front: 'front-cover.jpg', back: 'back-cover.jpg', spread: '' }); renderAdmin(); break;
      case 'adm-del': if (confirm('Delete this book?')) { adminCollect(); books = books.filter(b => b.id !== id); renderAdmin(); } break;
      case 'adm-reset':
        if (confirm('Reset ALL books, links, reviews and cart to default data?')) {
          ['bk_books', 'bk_social', 'bk_reviews', 'bk_cart'].forEach(store.del);
          books = defaultBooks(); social = defaultSocial(); reviews = defaultReviews(); cart = [];
          renderAll(); renderAdmin(); toast('Reset to default data', true);
        } break;
    }
    return;
  }
  const card = e.target.closest('[data-open]');
  if (card && Date.now() - swipedAt > 400) openDetail(card.dataset.open);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModals();
  if (e.key === 'Enter' && e.target.matches('.card')) openDetail(e.target.dataset.open);
});

/* ---------- Scroll-linked author photo & nav ---------- */
const photo = $('#authorPhoto'), nav = $('#nav'), hero = $('.hero');
let ticking = false;
function onScrollFrame() {
  ticking = false;
  const p = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.5)));
  const from = .74, to = innerWidth < 700 ? 1 : 1.07;
  photo.style.transform = `scale(${(from + (to - from) * p).toFixed(3)}) rotate(${(-3 + 3 * p).toFixed(2)}deg)`;
  nav.classList.toggle('scrolled', scrollY > 10);
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScrollFrame); } }, { passive: true });
addEventListener('resize', onScrollFrame);

/* ---------- Init ---------- */
function renderAll() { renderBooks(); renderCart(); renderReviews(); renderSocial(); onScrollFrame(); }
$('#yr').textContent = new Date().getFullYear();
renderAll();

(() => {
  const ADMIN_PIN = '2612';
  const BOOKS_KEY = 'bookoloco_books_v1';

  const footer = document.querySelector('footer.footer');
  const modal = document.getElementById('adminModal');
  if (!footer || !modal) return;

  const closeBtn = document.getElementById('adminClose');
  const lockBox = document.getElementById('adminLock');
  const panelBox = document.getElementById('adminPanel');
  const pinInput = document.getElementById('adminPin');
  const unlockBtn = document.getElementById('adminUnlock');
  const errEl = document.getElementById('adminErr');

  const listEl = document.getElementById('bookListEditor');
  const addBtn = document.getElementById('bookAddBtn');
  const saveBtn = document.getElementById('adminSaveBooks');
  const resetBtn = document.getElementById('adminResetBooks');
  const statusEl = document.getElementById('adminStatus');

  const readBooks = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(BOOKS_KEY) || 'null');
      return Array.isArray(saved) && saved.length ? saved : defaultBooks();
    } catch {
      return defaultBooks();
    }
  };

  let draftBooks = readBooks();
  let clicks = 0;
  let clickTimer = null;

  const escapeAttr = (v = '') =>
    String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  const renderEditor = () => {
    if (!listEl) return;
    listEl.innerHTML = draftBooks.map((b, i) => `
      <div data-idx="${i}" style="border:1px solid #8c4a55;border-radius:12px;padding:.85rem;background:#fffdf6;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem;margin-bottom:.6rem;">
          <strong>#${i + 1} ${escapeAttr(b.title || 'Book')} (${escapeAttr(b.format || 'Edition')})</strong>
          <button type="button" data-action="remove" style="cursor:pointer;color:#9e1b32;">Remove</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:.55rem;">
          <label style="font-size:.82rem;">Title
            <input data-field="title" value="${escapeAttr(b.title)}" style="width:100%;padding:.4rem;border-radius:6px;border:1px solid #c9b5b8;">
          </label>
          <label style="font-size:.82rem;">Format
            <input data-field="format" value="${escapeAttr(b.format)}" style="width:100%;padding:.4rem;border-radius:6px;border:1px solid #c9b5b8;">
          </label>
          <label style="font-size:.82rem;">Price (EGP)
            <input data-field="price" type="number" value="${Number(b.price ?? 0)}" style="width:100%;padding:.4rem;border-radius:6px;border:1px solid #c9b5b8;">
          </label>
          <label style="font-size:.82rem;">Front Image
            <input data-field="front" value="${escapeAttr(b.front)}" style="width:100%;padding:.4rem;border-radius:6px;border:1px solid #c9b5b8;">
          </label>
          <label style="font-size:.82rem;">Back Image
            <input data-field="back" value="${escapeAttr(b.back)}" style="width:100%;padding:.4rem;border-radius:6px;border:1px solid #c9b5b8;">
          </label>
          <label style="font-size:.82rem;">Spread Image
            <input data-field="spread" value="${escapeAttr(b.spread || '')}" style="width:100%;padding:.4rem;border-radius:6px;border:1px solid #c9b5b8;">
          </label>
        </div>

        <label style="display:block;font-size:.82rem;margin-top:.55rem;">Description
          <textarea data-field="desc" rows="2" style="width:100%;padding:.4rem;border-radius:6px;border:1px solid #c9b5b8;">${escapeAttr(b.desc)}</textarea>
        </label>

        <label style="display:inline-flex;align-items:center;gap:.4rem;margin-top:.55rem;font-size:.88rem;font-weight:600;">
          <input data-field="soldOut" type="checkbox" ${b.soldOut ? 'checked' : ''}>
          Mark as Sold Out
        </label>
      </div>
    `).join('');
  };

  const syncFromInputs = () => {
    if (!listEl) return;
    listEl.querySelectorAll('[data-idx]').forEach((card) => {
      const idx = Number(card.dataset.idx);
      const book = draftBooks[idx];
      if (!book) return;

      card.querySelectorAll('[data-field]').forEach((el) => {
        const key = el.dataset.field;
        if (key === 'soldOut') {
          book.soldOut = el.checked;
        } else if (key === 'price') {
          book.price = Number(el.value) || 0;
        } else {
          book[key] = el.value;
        }
      });
    });
  };

  const openModal = () => {
    if (errEl) errEl.textContent = '';
    if (statusEl) statusEl.textContent = '';
    if (pinInput) pinInput.value = '';
    if (lockBox) lockBox.style.display = 'block';
    if (panelBox) panelBox.style.display = 'none';
    modal.style.display = 'flex';
    if (pinInput) pinInput.focus();
  };

  footer.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    clicks += 1;
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => { clicks = 0; }, 650);
    if (clicks >= 3) {
      clicks = 0;
      openModal();
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });

  if (unlockBtn) {
    unlockBtn.addEventListener('click', () => {
      if (pinInput && pinInput.value.trim() === ADMIN_PIN) {
        if (errEl) errEl.textContent = '';
        if (lockBox) lockBox.style.display = 'none';
        if (panelBox) panelBox.style.display = 'block';
        draftBooks = readBooks();
        renderEditor();
      } else if (errEl) {
        errEl.textContent = 'Wrong PIN.';
      }
    });
  }

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      syncFromInputs();
      draftBooks.push({
        id: `edition-${Date.now()}`,
        title: 'The Reread',
        format: 'Special Edition',
        price: 300,
        sold: 0,
        max: 15,
        desc: typeof DESC === 'string' ? DESC : '',
        excerpt: typeof EXCERPT === 'string' ? EXCERPT : '',
        front: 'Images/front.jpg',
        back: 'Images/back.jpg',
        spread: '',
        soldOut: false
      });
      renderEditor();
    });
  }

  if (listEl) {
    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action="remove"]');
      if (!btn) return;
      const card = btn.closest('[data-idx]');
      if (!card) return;
      syncFromInputs();
      draftBooks.splice(Number(card.dataset.idx), 1);
      renderEditor();
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      syncFromInputs();
      localStorage.setItem(BOOKS_KEY, JSON.stringify(draftBooks));
      if (statusEl) statusEl.textContent = 'Saved. Refreshing...';
      window.dispatchEvent(new CustomEvent('bookoloco:books-updated', { detail: draftBooks }));
      setTimeout(() => location.reload(), 250);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      localStorage.removeItem(BOOKS_KEY);
      draftBooks = defaultBooks();
      renderEditor();
      if (statusEl) statusEl.textContent = 'Reset to defaults. Refreshing...';
      setTimeout(() => location.reload(), 250);
    });
  }

  window.getBookolocoBooks = readBooks;
})();