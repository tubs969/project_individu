/* ============================================================
   KONFIGURASI
   ============================================================ */
const SUPABASE_URL = 'https://bmixdqjuqcntxakfslju.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_hmGBTFNsAjUdPXSGgrOjfw_l_oKRgSV';
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const JUALIN = {
  SERVICE_FEE: 2500,
  CATEGORIES: [
    { value: 'elektronik', label: 'Elektronik' }, { value: 'fashion', label: 'Fashion' },
    { value: 'rumah-tangga', label: 'Rumah tangga' }, { value: 'hobi', label: 'Hobi & koleksi' },
    { value: 'otomotif', label: 'Otomotif' }, { value: 'buku', label: 'Buku & media' },
    { value: 'lainnya', label: 'Lainnya' }
  ],
  CONDITIONS: [
    { value: 'baru', label: 'Baru' }, { value: 'seperti-baru', label: 'Seperti baru' }, { value: 'bekas', label: 'Bekas' }
  ]
};

if (typeof Lenis !== 'undefined') {
  const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smooth: true });
  function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);
}

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rupiah = (n) => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
const tanggal = (iso) => new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
const shortId = (u) => String(u || '').slice(0, 8).toUpperCase();
const qs = (k) => new URLSearchParams(location.search).get(k);
const debounce = (fn, wait = 320) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), wait); }; };
const labelKategori = (v) => (JUALIN.CATEGORIES.find(c => c.value === v) || {}).label || v;
const labelKondisi  = (v) => (JUALIN.CONDITIONS.find(c => c.value === v) || {}).label || v;

const STATUS = {
  menunggu: { label: 'Menunggu', cls: 'badge--wait' }, dibayar: { label: 'Dibayar', cls: 'badge--ok' },
  dikirim: { label: 'Dikirim', cls: 'badge--ok' }, selesai: { label: 'Selesai', cls: 'badge--ok' },
  batal: { label: 'Batal', cls: 'badge--off' }, aktif: { label: 'Aktif', cls: 'badge--ok' },
  terjual: { label: 'Terjual', cls: 'badge--off' }, nonaktif: { label: 'Nonaktif', cls: 'badge--off' }
};
const statusBadge = (s) => { const m = STATUS[s] || { label: s, cls: '' }; return `<span class="badge ${m.cls}">${esc(m.label)}</span>`; };
const bintang = (n) => `<svg width="14" height="14" viewBox="0 0 24 24" fill="${n > 0 ? 'var(--accent)' : 'none'}" stroke="var(--accent)" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
const heartIcon = (active) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="${active ? 'var(--danger)' : 'none'}" stroke="${active ? 'var(--danger)' : 'currentColor'}" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;

function toast(msg) { let wrap = $('.toast-wrap'); if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); } const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; wrap.appendChild(el); setTimeout(() => el.remove(), 3600); }
function setBusy(btn, busy, label = 'Memproses') { if (!btn) return; if (busy) { btn.dataset.label = btn.textContent; btn.textContent = label; btn.disabled = true; } else { btn.textContent = btn.dataset.label || btn.textContent; btn.disabled = false; } }
function errorText(err) { if (!err) return 'Terjadi kesalahan.'; const map = { 'Invalid login credentials': 'Email atau kata sandi tidak sesuai.', 'Email not confirmed': 'Email belum dikonfirmasi.', ORDER_NOT_FOUND: 'Pesanan tidak ditemukan.' }; return map[err.message] || err.message || 'Terjadi kesalahan.'; }

function showModal(title, contentHtml, onConfirm, confirmText = 'Simpan') {
  let overlay = document.getElementById('globalModal');
  if (!overlay) {
    overlay = document.createElement('div'); overlay.id = 'globalModal'; overlay.className = 'modal-overlay';
    overlay.innerHTML = `<div class="modal"><div class="modal__head"><h2 class="modal__title" id="modalTitle"></h2><button class="modal__close" type="button" id="modalClose">&times;</button></div><div class="modal__body" id="modalBody"></div><div class="modal__foot" style="margin-top:24px; display:flex; justify-content:flex-end; gap:10px;"><button class="btn btn--ghost" type="button" id="modalCancel">Batal</button><button class="btn btn--primary" type="button" id="modalConfirm"></button></div></div>`;
    document.body.appendChild(overlay);
    const closeModal = () => { if (typeof Motion !== 'undefined') { Motion.animate(overlay.querySelector('.modal'), { opacity: 0, scale: 0.95, y: 10 }, { duration: 0.2 }); Motion.animate(overlay, { opacity: 0 }, { duration: 0.2, delay: 0.1 }).finished.then(() => overlay.classList.remove('active')); } else overlay.classList.remove('active'); };
    overlay.querySelector('#modalClose').addEventListener('click', closeModal); overlay.querySelector('#modalCancel').addEventListener('click', closeModal); overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  }
  const titleEl = overlay.querySelector('#modalTitle'), bodyEl = overlay.querySelector('#modalBody'), confirmBtn = overlay.querySelector('#modalConfirm');
  titleEl.textContent = title; bodyEl.innerHTML = contentHtml; confirmBtn.textContent = confirmText; overlay.classList.add('active'); 
  if (typeof Motion !== 'undefined') Motion.animate(overlay.querySelector('.modal'), { opacity: [0, 1], scale: [0.9, 1], y: [20, 0] }, { type: "spring", stiffness: 300, damping: 25 });
  const newConfirmBtn = confirmBtn.cloneNode(true); confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
  newConfirmBtn.addEventListener('click', async () => { const success = await onConfirm(); if (success !== false) { if (typeof Motion !== 'undefined') { Motion.animate(overlay.querySelector('.modal'), { opacity: 0, scale: 0.95, y: 10 }, { duration: 0.2 }); Motion.animate(overlay, { opacity: 0 }, { duration: 0.2, delay: 0.1 }).finished.then(() => overlay.classList.remove('active')); } else overlay.classList.remove('active'); } });
}

async function initChrome(opts = {}) {
  $$('[data-theme-toggle]').forEach((btn) => btn.addEventListener('click', () => window.JualinTheme.toggle()));
  const page = document.body.dataset.page;
  $$('.nav a').forEach(a => { if (a.dataset.nav === page) a.setAttribute('aria-current', 'page'); });
  
  const navSeller = document.querySelector('.nav a[data-nav="seller"]'), navAdmin = document.querySelector('.nav a[data-nav="admin"]'), actionsDiv = document.querySelector('.topbar__actions');
  
  if (actionsDiv && !document.getElementById('profileMenu')) {
    const oldAuth = document.getElementById('authLink'), oldLogout = document.getElementById('logoutBtn');
    if (oldAuth && oldLogout) {
      const newHtml = `<a class="btn btn--ghost" href="login.html" id="authLink">Masuk</a><div class="profile-menu" id="profileMenu" hidden><button class="avatar-btn" id="avatarBtn" type="button" aria-label="Menu Profil"><span id="avatarInitial">U</span></button><div class="dropdown-menu" id="dropdownMenu"><a href="seller.html" class="dropdown-item">Jual Barang</a><a href="pesanan.html" class="dropdown-item">Pesanan Saya</a><a href="wishlist.html" class="dropdown-item">Favorit Saya</a><a href="chat.html" class="dropdown-item">Pesan</a><a href="profile.html" class="dropdown-item">Pengaturan Akun</a><div id="adminSlot"></div><div class="dropdown-divider"></div><button type="button" id="newLogoutBtn" class="dropdown-item" style="color: var(--danger)">Keluar</button></div></div>`;
      oldAuth.outerHTML = newHtml; oldLogout.remove();
    }
  }
  if (navSeller) navSeller.remove(); if (navAdmin) navAdmin.remove();
  const { data: { session } } = await db.auth.getSession(); let profile = null;
  if (session) { const { data } = await db.from('profiles').select('id, full_name, role').eq('id', session.user.id).maybeSingle(); profile = data; }
  const authLink = document.getElementById('authLink'), profileMenu = document.getElementById('profileMenu'), avatarInitial = document.getElementById('avatarInitial'), logoutBtn = document.getElementById('newLogoutBtn'), avatarBtn = document.getElementById('avatarBtn'), dropdownMenu = document.getElementById('dropdownMenu');
  if (session) {
    if (authLink) authLink.hidden = true;
    if (profileMenu) { profileMenu.hidden = false; const name = (profile?.full_name || 'User').trim(); avatarInitial.textContent = name.charAt(0).toUpperCase(); }
    if (profile?.role === 'admin') document.getElementById('adminSlot').innerHTML = `<a href="admin.html" class="dropdown-item">Panel Admin</a>`;
    if (avatarBtn && dropdownMenu) { avatarBtn.addEventListener('click', (e) => { e.stopPropagation(); dropdownMenu.classList.toggle('active'); }); document.addEventListener('click', (e) => { if (profileMenu && !profileMenu.contains(e.target)) dropdownMenu.classList.remove('active'); }); }
    if (logoutBtn) logoutBtn.addEventListener('click', async () => { await db.auth.signOut(); location.href = 'index.html'; });
  } else { if (authLink) authLink.hidden = false; if (profileMenu) profileMenu.hidden = true; }
  if (opts.requireAuth && !session) { const next = location.pathname.split('/').pop() + location.search; location.replace('login.html?next=' + encodeURIComponent(next)); return { session: null, profile: null }; }
  if (opts.requireAdmin && profile?.role !== 'admin') { location.replace('index.html'); return { session, profile }; }
  return { session, profile };
}

const pages = {};

/* ---------- INDEX ---------- */
pages.index = async function () {
  await initChrome();
  const grid = $('#grid'), empty = $('#emptyState'), countEl = $('#resultCount'), searchInput = $('#searchInput');
  const categorySel = $('#categorySelect'), conditionSel = $('#conditionSelect'), minPrice = $('#minPrice'), maxPrice = $('#maxPrice'), sortSel = $('#sortSelect'), resetBtn = $('#resetFilters');
  if (typeof gsap !== 'undefined') { gsap.from(".hero-editorial .display", { y: 40, opacity: 0, duration: 1, ease: "power3.out" }); gsap.from(".hero-editorial .hero__lead", { y: 20, opacity: 0, duration: 1, delay: 0.2, ease: "power3.out" }); gsap.from(".search-hero", { y: 20, opacity: 0, duration: 1, delay: 0.4, ease: "power3.out" }); }
  JUALIN.CATEGORIES.forEach(c => categorySel.insertAdjacentHTML('beforeend', `<option value="${c.value}">${esc(c.label)}</option>`));
  JUALIN.CONDITIONS.forEach(c => conditionSel.insertAdjacentHTML('beforeend', `<option value="${c.value}">${esc(c.label)}</option>`));
  const state = { q: '', kategori: '', kondisi: '', min: '', max: '', sort: 'terbaru' };
  function skeleton() { grid.innerHTML = Array.from({ length: 8 }).map(() => `<div class="card"><div class="skeleton" style="aspect-ratio:4/5"></div><div class="skeleton" style="height:11px;width:40%;border-radius:4px"></div><div class="skeleton" style="height:14px;width:85%;border-radius:4px"></div></div>`).join(''); }
  function cardMarkup(p) {
    const img = (p.image_urls && p.image_urls.length > 0) ? p.image_urls[0] : p.image_url;
    const media = img ? `<img class="card__img" src="${esc(img)}" alt="${esc(p.title)}" loading="lazy">` : `<div class="card__ph">${esc((p.title || '?').trim().charAt(0).toUpperCase())}</div>`;
    return `<a class="card" href="product.html?id=${encodeURIComponent(p.id)}"><div class="card__media">${media}</div><div class="card__body"><p class="card__kicker">${esc(labelKondisi(p.condition))} &middot; ${esc(labelKategori(p.category))}</p><h3 class="card__title">${esc(p.title)}</h3><p class="card__price">${rupiah(p.price)}</p><p class="card__seller">${esc(p.seller?.full_name || 'Penjual')}</p></div></a>`;
  }
  async function load() {
    skeleton(); countEl.textContent = 'Memuat barang';
    let q = db.from('products').select('id,title,price,condition,category,image_url,image_urls,created_at,seller:profiles!products_seller_id_fkey(full_name)').eq('status', 'aktif');
    if (state.kategori) q = q.eq('category', state.kategori);
    if (state.kondisi) q = q.eq('condition', state.kondisi);
    if (state.min) q = q.gte('price', Number(state.min));
    if (state.max) q = q.lte('price', Number(state.max));
    if (state.q) { const t = state.q.replace(/[,()%]/g, ' ').trim(); if (t) q = q.or(`title.ilike.%${t}%,description.ilike.%${t}%`); }
    if (state.sort === 'termurah') q = q.order('price', { ascending: true }); else if (state.sort === 'termahal') q = q.order('price', { ascending: false }); else q = q.order('created_at', { ascending: false });
    const { data, error } = await q.limit(60);
    if (error) { grid.innerHTML = ''; empty.hidden = false; empty.querySelector('.empty__title').textContent = 'Gagal memuat katalog'; empty.querySelector('.empty__text').textContent = errorText(error); countEl.textContent = '—'; return; }
    if (!data.length) { grid.innerHTML = ''; empty.hidden = false; countEl.textContent = '0 barang'; return; }
    empty.hidden = true; grid.innerHTML = data.map(cardMarkup).join(''); countEl.textContent = `${data.length} barang ditemukan`;
    if (typeof gsap !== 'undefined') gsap.fromTo(grid.querySelectorAll('.card'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: "power3.out", clearProps: "all" });
  }
  const reload = debounce(load, 300);
  searchInput.addEventListener('input', e => { state.q = e.target.value.trim(); reload(); });
  categorySel.addEventListener('change', e => { state.kategori = e.target.value; load(); });
  conditionSel.addEventListener('change', e => { state.kondisi = e.target.value; load(); });
  minPrice.addEventListener('input', debounce(e => { state.min = e.target.value; load(); }, 400));
  maxPrice.addEventListener('input', debounce(e => { state.max = e.target.value; load(); }, 400));
  sortSel.addEventListener('change', e => { state.sort = e.target.value; load(); });
  resetBtn.addEventListener('click', () => { Object.assign(state, { q: '', kategori: '', kondisi: '', min: '', max: '', sort: 'terbaru' }); searchInput.value = ''; categorySel.value = ''; conditionSel.value = ''; minPrice.value = ''; maxPrice.value = ''; sortSel.value = 'terbaru'; load(); });
  load();
};

/* ---------- PRODUCT ---------- */
pages.product = async function () {
  await initChrome();
  const id = qs('id'); if (!id) return location.replace('index.html');
  const wrap = $('#productDetail');
  const { data: p, error } = await db.from('products').select('*, seller:profiles!products_seller_id_fkey(id, full_name, created_at, location)').eq('id', id).maybeSingle();
  if (error || !p) { wrap.innerHTML = `<div class="empty"><p class="empty__title">Barang tidak ditemukan</p></div>`; return; }

  const { data: { session } } = await db.auth.getSession();
  let isWishlisted = false;
  if (session) {
    const { data: w } = await db.from('wishlists').select('id').eq('user_id', session.user.id).eq('product_id', id).maybeSingle();
    if (w) isWishlisted = true;
  }

  const { data: reviews } = await db.from('reviews').select('*, reviewer:profiles!reviews_reviewer_id_fkey(full_name)').eq('product_id', id).order('created_at', { ascending: false });
  
  const imgs = (p.image_urls && p.image_urls.length > 0) ? p.image_urls : (p.image_url ? [p.image_url] : []);
  let galleryHtml = '';
  if (imgs.length > 1) {
    galleryHtml = `<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:10px;scroll-snap-type:x mandatory;">${imgs.map(img => `<img src="${esc(img)}" style="width:100%;min-width:100%;max-height:500px;border-radius:var(--radius-lg);object-fit:cover;border:1px solid var(--line);scroll-snap-align:center;">`).join('')}</div>`;
  } else if (imgs.length === 1) {
    galleryHtml = `<img src="${esc(imgs[0])}" style="width:100%;border-radius:var(--radius-lg);object-fit:cover;border:1px solid var(--line)">`;
  } else {
    galleryHtml = `<div class="card__ph" style="aspect-ratio:1;border-radius:var(--radius-lg);font-size:64px">${esc(p.title.charAt(0))}</div>`;
  }

  const avgRating = reviews?.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 'Belum ada';
  const isAvailable = p.status === 'aktif';
  const loc = p.seller?.location ? ` &middot; ${esc(p.seller.location)}` : '';

  wrap.innerHTML = `
    <div class="detail-grid">
      <div style="position:relative">${galleryHtml}</div>
      <div class="stack" style="gap:24px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div>
            <p class="eyebrow">${esc(labelKategori(p.category))} &middot; ${esc(labelKondisi(p.condition))}${loc}</p>
            <h1 class="display" style="margin-top:8px;font-size:2.5rem;line-height:1.1">${esc(p.title)}</h1>
          </div>
          <button class="btn btn--ghost" style="width:48px;height:48px;border-radius:50%;padding:0;flex-shrink:0" onclick="window.toggleWishlist('${p.id}', this)">
            ${heartIcon(isWishlisted)}
          </button>
        </div>
        <p style="font-size:28px;font-weight:600;color:var(--brand);margin-top:-8px">${rupiah(p.price)}</p>
        
        <div style="padding-block:20px;border-block:1px solid var(--line);display:flex;align-items:center;justify-content:space-between">
          <a href="toko.html?id=${p.seller.id}" style="display:flex;align-items:center;gap:12px"><div style="width:44px;height:44px;background:var(--brand-soft);color:var(--brand);border-radius:50%;display:grid;place-items:center;font-weight:600;font-size:20px">${esc(p.seller.full_name.charAt(0))}</div><div><p style="font-weight:600;font-size:15px">${esc(p.seller.full_name)}</p><p class="small muted">Lihat toko</p></div></a>
          <div style="text-align:right"><div style="display:flex;justify-content:flex-end;gap:2px">${[1,2,3,4,5].map(n => bintang(reviews?.length && avgRating >= n ? 1 : 0)).join('')}</div><p class="small muted">${avgRating} (${reviews?.length || 0} ulasan)</p></div>
        </div>
        <div><h3 class="section-title">Deskripsi Barang</h3><p style="margin-top:8px;color:var(--ink-soft);white-space:pre-wrap;font-size:15px;line-height:1.7">${esc(p.description || 'Penjual tidak memberikan deskripsi.')}</p></div>
        
        ${isAvailable ? `
          <button class="btn btn--ghost" style="height:52px;font-size:16px;margin-top:10px" onclick="window.mulaiChat('${p.seller.id}')">Chat Penjual</button>
          <a href="checkout.html?id=${p.id}" class="btn btn--primary" style="height:52px;font-size:16px;">Beli Sekarang</a>
        ` : `<button class="btn btn--ghost" disabled style="height:52px;font-size:16px;margin-top:10px">Barang sudah terjual</button>`}
      </div>
    </div>
    <div style="margin-top:64px;border-top:1px solid var(--line);padding-top:32px"><h2 class="section-title" style="margin-bottom:24px">Ulasan Pembeli</h2><div class="stack" style="gap:16px">${!reviews?.length ? '<div class="empty"><p class="empty__title">Belum ada ulasan</p></div>' : reviews.map(r => `<div class="panel"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><p style="font-weight:600">${esc(r.reviewer.full_name)}</p><p class="small muted">${tanggal(r.created_at)}</p></div><div style="display:flex;gap:2px;margin-bottom:8px">${[1,2,3,4,5].map(n => bintang(r.rating >= n ? 1 : 0)).join('')}</div><p style="color:var(--ink-soft);font-size:14px">${esc(r.comment || 'Pembeli tidak meninggalkan pesan.')}</p></div>`).join('')}</div></div>
  `;
};

window.toggleWishlist = async function(productId, btn) {
  const { data: { session } } = await db.auth.getSession();
  if (!session) { location.href = 'login.html'; return; }
  const currentSvg = btn.querySelector('svg');
  const isActive = currentSvg.getAttribute('fill') === 'var(--danger)';
  if (isActive) {
    await db.from('wishlists').delete().eq('user_id', session.user.id).eq('product_id', productId);
    btn.innerHTML = heartIcon(false); toast('Dihapus dari favorit');
  } else {
    await db.from('wishlists').insert({ user_id: session.user.id, product_id: productId });
    btn.innerHTML = heartIcon(true); toast('Ditambahkan ke favorit');
  }
};

window.mulaiChat = async function(sellerId) {
  const { data: { session } } = await db.auth.getSession();
  if (!session) { location.href = 'login.html'; return; }
  if (session.user.id === sellerId) { toast('Ini toko kamu sendiri.'); return; }
  location.href = `chat.html?to=${sellerId}`;
};

/* ---------- CHAT ---------- */
pages.chat = async function () {
  const { session } = await initChrome({ requireAuth: true }); if (!session) return;
  const myId = session.user.id;
  const targetId = qs('to');
  const sidebar = $('#chatSidebar');
  const main = $('#chatMain');
  let activeContactId = targetId;
  let chatSubscription = null;

  async function loadContacts() {
    const { data, error } = await db.from('chats').select('*, sender:profiles!chats_sender_id_fkey(id, full_name), receiver:profiles!chats_receiver_id_fkey(id, full_name)').or(`sender_id.eq.${myId},receiver_id.eq.${myId}`).order('created_at', { ascending: false });
    if (error || !data) return;
    const contacts = {};
    data.forEach(c => { const other = c.sender_id === myId ? c.receiver : c.sender; if (other && !contacts[other.id]) contacts[other.id] = other; });
    if (targetId && !contacts[targetId]) { const { data: prof } = await db.from('profiles').select('id, full_name').eq('id', targetId).single(); if (prof) contacts[prof.id] = prof; }
    
    const list = Object.values(contacts);
    if (!list.length) { sidebar.innerHTML = '<div class="loading-text">Belum ada obrolan.</div>'; return; }
    
    sidebar.innerHTML = list.map(c => `
      <div class="chat-sidebar-item ${c.id === activeContactId ? 'active' : ''}" onclick="window.pilihKontak('${c.id}', '${esc(c.full_name)}', this)">
        <div style="width:40px;height:40px;background:var(--brand-soft);color:var(--brand);border-radius:50%;display:grid;place-items:center;font-weight:600">${esc(c.full_name.charAt(0))}</div>
        <div style="font-weight:600;font-size:14px">${esc(c.full_name)}</div>
      </div>
    `).join('');
  }

  window.pilihKontak = async function(contactId, contactName, el) {
    activeContactId = contactId;
    $$('.chat-sidebar-item').forEach(item => item.classList.remove('active'));
    if (el) el.classList.add('active');
    document.getElementById('chatSidebar').classList.remove('active');
    document.getElementById('chatMain').classList.add('active');

    main.innerHTML = `
      <div class="chat-header">
        <button class="chat-back-btn" onclick="window.tutupChatMobile()">&larr;</button>
        <div style="width:32px;height:32px;background:var(--brand-soft);color:var(--brand);border-radius:50%;display:grid;place-items:center;font-weight:600">${esc(contactName.charAt(0))}</div>
        ${esc(contactName)}
      </div>
      <div class="chat-messages" id="chatMessages"><p class="loading-text">Memuat pesan...</p></div>
      <form class="chat-input-area" id="chatForm">
        <input class="input" type="text" id="chatInput" placeholder="Ketik pesan..." autocomplete="off" required>
        <button class="btn btn--primary" type="submit" id="chatSend">Kirim</button>
      </form>
    `;

    loadMessages();
    if (chatSubscription) db.removeSubscription(chatSubscription);
    
    chatSubscription = db.channel('chat_room')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chats' }, payload => {
        const msg = payload.new;
        if ((msg.sender_id === myId && msg.receiver_id === activeContactId) || (msg.sender_id === activeContactId && msg.receiver_id === myId)) appendMessage(msg, true);
      }).subscribe();

    document.getElementById('chatForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('chatInput');
      const text = input.value.trim();
      if (!text) return;
      input.value = '';

      // Optimistic UI: Tampilkan pesan langsung sebelum disimpan ke DB
      appendMessage({ sender_id: myId, message: text }, false);

      const { error } = await db.from('chats').insert({ sender_id: myId, receiver_id: activeContactId, message: text });
      if (error) toast('Gagal mengirim pesan.');
    });
  };

  async function loadMessages() {
    const box = document.getElementById('chatMessages');
    const { data, error } = await db.from('chats').select('*').or(`and(sender_id.eq.${myId},receiver_id.eq.${activeContactId}),and(sender_id.eq.${activeContactId},receiver_id.eq.${myId})`).order('created_at', { ascending: true });
    if (error) { box.innerHTML = '<p class="loading-text">Gagal memuat pesan.</p>'; return; }
    
    box.innerHTML = '';
    if (data.length === 0) {
      box.innerHTML = `<div style="margin:auto; text-align:center; color:var(--muted); font-size:14px;">Belum ada pesan. Mulai obrolan!</div>`;
    } else {
      data.forEach(msg => appendMessage(msg, false));
    }
    box.scrollTop = box.scrollHeight;
  }

  function appendMessage(msg, isRealtime) {
    const box = document.getElementById('chatMessages');
    const emptyText = box.querySelector('div[style*="margin:auto"]');
    if (emptyText) emptyText.remove();

    const isMe = msg.sender_id === myId;
    box.insertAdjacentHTML('beforeend', `<div class="message-bubble ${isMe ? 'me' : 'them'}">${esc(msg.message)}</div>`);
    box.scrollTop = box.scrollHeight;
  }

  await loadContacts();
  if (activeContactId) {
    const activeEl = Array.from(sidebar.querySelectorAll('.chat-sidebar-item')).find(el => el.getAttribute('onclick').includes(activeContactId));
    if (activeEl) activeEl.click();
  }
};

window.tutupChatMobile = function() {
  document.getElementById('chatMain').classList.remove('active');
  document.getElementById('chatSidebar').classList.add('active');
};

/* ---------- WISHLIST ---------- */
pages.wishlist = async function () {
  const { session } = await initChrome({ requireAuth: true }); if (!session) return;
  const grid = $('#wishlistGrid'), empty = $('#wishlistEmpty');
  const { data, error } = await db.from('wishlists').select('product_id, product:products!wishlists_product_id_fkey(*, seller:profiles!products_seller_id_fkey(full_name))').eq('user_id', session.user.id).order('created_at', { ascending: false });
  if (error) { grid.innerHTML = `<p class="loading-text">${errorText(error)}</p>`; return; }
  if (!data || data.length === 0) { empty.hidden = false; grid.innerHTML = ''; return; }
  empty.hidden = true;
  grid.innerHTML = data.map(item => {
    const p = item.product; if (!p) return '';
    const img = (p.image_urls && p.image_urls.length > 0) ? p.image_urls[0] : p.image_url;
    const media = img ? `<img class="card__img" src="${esc(img)}" alt="${esc(p.title)}" loading="lazy">` : `<div class="card__ph">${esc((p.title || '?').trim().charAt(0).toUpperCase())}</div>`;
    return `<a class="card" href="product.html?id=${encodeURIComponent(p.id)}"><div class="card__media">${media}</div><div class="card__body"><p class="card__kicker">${esc(labelKondisi(p.condition))} &middot; ${esc(labelKategori(p.category))}</p><h3 class="card__title">${esc(p.title)}</h3><p class="card__price">${rupiah(p.price)}</p><p class="card__seller">${esc(p.seller?.full_name || 'Penjual')}</p></div></a>`;
  }).join('');
};

/* ---------- CHECKOUT ---------- */
pages.checkout = async function () {
  const productId = qs('id'); if (!productId) return location.replace('index.html');
  const { session } = await initChrome({ requireAuth: true }); if (!session) return;
  const itemSummary = $('#itemSummary'), shippingForm = $('#shippingForm'), submitBtn = $('#checkoutSubmit'), serviceFee = JUALIN.SERVICE_FEE;
  const codNotice = $('#codNotice'), sellerLocText = $('#sellerLocText'); let product = null, discount = 0;
  function unavailable(msg) { itemSummary.innerHTML = `<div class="empty"><p class="empty__title">Barang tidak tersedia</p><p class="empty__text">${esc(msg)}</p></div>`; submitBtn.disabled = true; }
  const { data, error } = await db.from('products').select('*,seller:profiles!products_seller_id_fkey(full_name, location)').eq('id', productId).maybeSingle();
  if (error || !data) return unavailable('Barang tidak ditemukan atau sudah dihapus.');
  product = data;
  if (product.status !== 'aktif') return unavailable('Barang ini sudah terjual atau dinonaktifkan.');
  if (product.seller_id === session.user.id) return unavailable('Kamu tidak dapat membeli barang milik sendiri.');
  const media = product.image_url ? `<img src="${esc(product.image_url)}" alt="${esc(product.title)}">` : '';
  itemSummary.innerHTML = `<div class="line-item"><div class="line-item__media">${media}</div><div><p class="line-item__title">${esc(product.title)}</p><p class="line-item__meta">${esc(labelKondisi(product.condition))} &middot; ${esc(labelKategori(product.category))}</p><p class="line-item__meta">Penjual: ${esc(product.seller?.full_name || 'Penjual')}</p></div><p class="line-item__price">${rupiah(product.price)}</p></div>`;
  
  function updateTotal() {
    $('#sumSubtotal').textContent = rupiah(product.price); $('#sumService').textContent = rupiah(serviceFee);
    const total = Number(product.price) + serviceFee - discount; $('#sumTotal').textContent = rupiah(total);
    if(discount > 0) { document.getElementById('discountRow').style.display = 'flex'; document.getElementById('sumDiscount').textContent = `-${rupiah(discount)}`; } else { document.getElementById('discountRow').style.display = 'none'; }
  }
  updateTotal();

  document.getElementById('applyVoucherBtn').addEventListener('click', async () => {
    const code = document.getElementById('voucherCode').value.trim().toUpperCase(); if(!code) return;
    const btn = document.getElementById('applyVoucherBtn'); setBusy(btn, true, 'Cek...');
    const { data: v, error } = await db.from('vouchers').select('*').eq('code', code).single(); setBusy(btn, false);
    if (error || !v) { toast('Kode voucher tidak valid'); return; }
    if (v.min_spend && product.price < v.min_spend) { toast(`Minimal belanja Rp${v.min_spend.toLocaleString()}`); return; }
    discount = Number(v.discount_amount); updateTotal(); toast('Voucher berhasil dipakai!');
  });

  document.querySelectorAll('input[name="delivery"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'cod') { codNotice.style.display = 'block'; sellerLocText.textContent = product.seller?.location || 'lokasi penjual (belum diatur)'; } else { codNotice.style.display = 'none'; }
    });
  });

  shippingForm.addEventListener('submit', async (e) => {
    e.preventDefault(); setBusy(submitBtn, true, 'Memproses...');
    const deliveryMethod = document.querySelector('input[name="delivery"]:checked').value;
    const finalTotal = Number(product.price) + serviceFee - discount;
    const payload = { product_id: product.id, buyer_id: session.user.id, seller_id: product.seller_id, gross_amount: Number(product.price), service_fee: serviceFee, total_amount: finalTotal, status: deliveryMethod === 'cod' ? 'diproses' : 'menunggu', payment_method: deliveryMethod === 'cod' ? 'COD' : null, delivery_method: deliveryMethod, shipping_name: $('#shipName').value.trim(), shipping_phone: $('#shipPhone').value.trim(), shipping_address: $('#shipAddress').value.trim(), note: $('#shipNote').value.trim() };
    if (!payload.shipping_name || !payload.shipping_phone || !payload.shipping_address) { setBusy(submitBtn, false); return toast('Lengkapi nama, telepon, dan alamat.'); }
    const { data: order, error: insErr } = await db.from('orders').insert(payload).select('id').single();
    if (insErr) { setBusy(submitBtn, false); return toast(errorText(insErr)); }
    if (deliveryMethod === 'cod') location.href = `pesanan.html`; else location.href = `bayar.html?order=${order.id}`;
  });
};

/* ---------- BAYAR ---------- */
pages.bayar = async function () {
  const orderId = qs('order'); if (!orderId) return location.replace('pesanan.html');
  const { session } = await initChrome({ requireAuth: true }); if (!session) return;
  const body = $('#payBody');
  const { data: order, error } = await db.from('orders').select('*,product:products!orders_product_id_fkey(title,image_url,price),seller:profiles!orders_seller_id_fkey(full_name)').eq('id', orderId).maybeSingle();
  if (error || !order) { body.innerHTML = `<div class="panel pay-state"><p class="empty__title">Pesanan tidak ditemukan</p><a class="btn btn--ghost" href="pesanan.html" style="margin-top:18px">Ke halaman pesanan</a></div>`; return; }
  if (order.buyer_id !== session.user.id) { body.innerHTML = `<div class="panel pay-state"><p class="empty__title">Akses ditolak</p><a class="btn btn--ghost" href="pesanan.html" style="margin-top:18px">Ke halaman pesanan</a></div>`; return; }
  const media = order.product?.image_url ? `<img src="${esc(order.product.image_url)}" alt="${esc(order.product.title)}">` : '';
  if (order.status !== 'menunggu') {
    body.innerHTML = `<div class="panel"><div class="line-item" style="margin-bottom:20px"><div class="line-item__media">${media}</div><div><p class="line-item__title">${esc(order.product?.title || 'Barang')}</p><p class="line-item__meta">Nomor pesanan ${shortId(order.id)}</p></div><p class="line-item__price">${rupiah(order.total_amount)}</p></div><div class="pay-state"><p class="empty__title">Pesanan sudah diproses</p><p class="empty__text">Status: ${esc(statusLabel(order.status))}.</p><a class="btn btn--primary" href="pesanan.html" style="margin-top:18px">Lihat riwayat</a></div></div>`; return;
  }
  body.innerHTML = `
    <section class="panel"><div class="panel__head"><h2 class="panel__title">Rincian pesanan</h2>${statusBadge(order.status)}</div><div class="line-item"><div class="line-item__media">${media}</div><div><p class="line-item__title">${esc(order.product?.title || 'Barang')}</p><p class="line-item__meta">${shortId(order.id)} &middot; ${tanggal(order.created_at)}</p><p class="line-item__meta">Penjual: ${esc(order.seller?.full_name || 'Penjual')}</p></div><p class="line-item__price">${rupiah(order.gross_amount)}</p></div><div style="margin-top:20px"><div class="summary__row"><span>Subtotal</span><span class="mono-num">${rupiah(order.gross_amount)}</span></div><div class="summary__row"><span>Biaya layanan</span><span class="mono-num">${rupiah(order.service_fee)}</span></div><div class="summary__row summary__row--total"><span>Total</span><span class="mono-num">${rupiah(order.total_amount)}</span></div></div></section>
    <section class="panel"><div class="panel__head"><h2 class="panel__title">Metode pembayaran</h2></div><div class="method-list"><label class="method"><input type="radio" name="method" value="transfer" checked><span class="method__dot"></span><span><span class="method__name">Transfer bank</span><span class="method__note" style="display:block">Verifikasi maksimal 1 jam kerja</span></span></label><label class="method"><input type="radio" name="method" value="virtual-account"><span class="method__dot"></span><span><span class="method__name">Virtual account</span><span class="method__note" style="display:block">Nomor bayar otomatis</span></span></label><label class="method"><input type="radio" name="method" value="e-wallet"><span class="method__dot"></span><span><span class="method__name">Dompet digital</span><span class="method__note" style="display:block">Saldo terpotong sesuai total</span></span></label><label class="method"><input type="radio" name="method" value="qris"><span class="method__dot"></span><span><span class="method__name">Kode QR</span><span class="method__note" style="display:block">Pindai via aplikasi pembayaran</span></span></label></div><p class="notice" style="margin-top:18px">Tombol konfirmasi memanggil fungsi <code>pay_order</code> untuk mensimulasikan webhook gateway.</p><button class="btn btn--primary btn--block" type="button" id="payButton" style="margin-top:18px">Konfirmasi pembayaran</button></section>`;
  $('#payButton').addEventListener('click', async () => {
    const method = $('input[name="method"]:checked')?.value || 'transfer';
    const payButton = $('#payButton'); setBusy(payButton, true, 'Memproses');
    const { error: rpcErr } = await db.rpc('pay_order', { p_order_id: order.id, p_method: method });
    setBusy(payButton, false); if (rpcErr) return toast(errorText(rpcErr));
    body.innerHTML = `<div class="panel"><div class="pay-state"><p class="empty__title">Pembayaran berhasil</p><p class="empty__text">Pesanan ${shortId(order.id)} sudah dibayar ${rupiah(order.total_amount)}.</p><div class="row" style="justify-content:center;margin-top:20px"><a class="btn btn--primary" href="pesanan.html">Lihat pesanan</a><a class="btn btn--ghost" href="index.html">Kembali ke katalog</a></div></div></div>`;
  });
};

/* ---------- PESANAN ---------- */
pages.pesanan = async function () {
  const { session } = await initChrome({ requireAuth: true }); if (!session) return;
  const userId = session.user.id;
  const list = $('#orderList'), count = $('#orderCount'), tabBeli = $('#tabBeli'), tabJual = $('#tabJual');
  let mode = 'beli', commissionMap = {}, reviewedOrders = new Set();

  tabBeli.addEventListener('click', () => setTab('beli')); tabJual.addEventListener('click', () => setTab('jual'));
  function setTab(next) { mode = next; tabBeli.setAttribute('aria-selected', String(next === 'beli')); tabJual.setAttribute('aria-selected', String(next === 'jual')); load(); }

  function getTimelineHtml(status) {
    const steps = [{ id: 'menunggu', label: 'Dibuat' }, { id: 'dibayar', label: 'Dibayar' }, { id: 'dikirim', label: 'Dikirim' }, { id: 'selesai', label: 'Selesai' }];
    const currentIdx = steps.findIndex(s => s.id === status);
    if (status === 'batal') return `<div class="order__timeline" style="justify-content:center;color:var(--danger)">Pesanan dibatalkan</div>`;
    return `<div class="order__timeline">${steps.map((s, idx) => { const isDone = idx <= currentIdx; const isActive = idx === currentIdx; const cls = isDone ? (isActive ? 'active' : 'done') : ''; return `<div class="timeline-step ${cls}"><div class="timeline-step__dot"></div><span>${s.label}</span></div>${idx < steps.length - 1 ? `<div class="timeline-line ${isDone && idx < currentIdx ? 'done' : ''}"></div>` : ''}`; }).join('')}</div>`;
  }

  function orderMarkup(o, isSale) {
    const media = o.product?.image_url ? `<img src="${esc(o.product.image_url)}" alt="${esc(o.product.title)}" loading="lazy">` : esc((o.product?.title || '?').trim().charAt(0).toUpperCase());
    const counterpart = isSale ? `Pembeli: ${esc(o.buyer?.full_name || 'Pembeli')}` : `Penjual: ${esc(o.seller?.full_name || 'Penjual')}`;
    const c = commissionMap[o.id];
    const finance = c ? `Komisi ${rupiah(c.amount)} &middot; Bersih ${rupiah(c.net_amount)}` : `Biaya layanan ${rupiah(o.service_fee)}`;
    
    let actionHtml = '';
    if (o.status === 'menunggu' && !isSale) {
      actionHtml = `<div class="stack" style="gap:8px; align-items:flex-end;"><a class="btn btn--primary btn--sm" href="bayar.html?order=${o.id}">Bayar</a><button class="btn btn--quiet btn--sm" onclick="window.batalkanPesanan('${o.id}', '${o.product_id}')">Batalkan</button></div>`;
    } else if (o.status === 'dibayar' && isSale) {
      actionHtml = `<div class="stack" style="gap:8px; align-items:flex-end;"><button class="btn btn--primary btn--sm" onclick="window.kirimBarang('${o.id}', this)">Kirim</button><button class="btn btn--danger btn--sm" onclick="window.batalkanPesanan('${o.id}', '${o.product_id}')">Tolak</button></div>`;
    } else if (o.status === 'dikirim' && !isSale) {
      actionHtml = `<button class="btn btn--primary btn--sm" onclick="window.terimaBarang('${o.id}', this)">Pesanan Diterima</button>`;
    } else if (o.status === 'selesai' && !isSale && !reviewedOrders.has(o.id)) {
      actionHtml = `<button class="btn btn--ghost btn--sm" onclick="window.beriUlasan('${o.id}', '${o.product_id}', '${o.seller_id}')">Beri Ulasan</button>`;
    }

    const trackingHtml = o.tracking_number ? `<p class="order__meta" style="margin-top:6px;font-weight:600;color:var(--brand)">Resi: ${esc(o.tracking_number)}</p>` : '';
    const deliveryTag = o.delivery_method === 'cod' ? `<span class="badge badge--wait" style="margin-left:8px">COD</span>` : '';

    return `<article class="order"><div class="order__content"><div class="order__media">${media}</div><div><p class="order__kicker">${shortId(o.id)} &middot; ${tanggal(o.created_at)} ${deliveryTag}</p><h2 class="order__title">${esc(o.product?.title || 'Barang')}</h2><p class="order__meta">${counterpart}</p><p class="order__meta">${finance}</p>${trackingHtml}</div></div><div class="order__side">${actionHtml}<p class="order__amount">${rupiah(o.total_amount)}</p></div>${getTimelineHtml(o.status)}</article>`;
  }

  async function load() {
    list.innerHTML = '<p class="loading-text">Memuat pesanan...</p>'; count.textContent = '—';
    const isSale = mode === 'jual';
    const select = isSale ? '*,product:products!orders_product_id_fkey(title,image_url),buyer:profiles!orders_buyer_id_fkey(full_name)' : '*,product:products!orders_product_id_fkey(title,image_url),seller:profiles!orders_seller_id_fkey(full_name)';
    const { data, error } = await db.from('orders').select(select).eq(isSale ? 'seller_id' : 'buyer_id', userId).order('created_at', { ascending: false });
    if (error) { list.innerHTML = `<p class="loading-text">${esc(errorText(error))}</p>`; return; }
    if (isSale) { const { data: c } = await db.from('commissions').select('order_id,amount,net_amount').eq('seller_id', userId); commissionMap = {}; (c || []).forEach(r => { commissionMap[r.order_id] = r; }); }
    else { const { data: r } = await db.from('reviews').select('order_id').eq('reviewer_id', userId); reviewedOrders = new Set((r || []).map(x => x.order_id)); }
    if (!data.length) { list.innerHTML = `<div class="empty"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" stroke-width="1.5" style="margin: 0 auto 16px;"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg><p class="empty__title">Belum ada ${isSale ? 'penjualan' : 'pembelian'}</p></div>`; count.textContent = '0 pesanan'; return; }
    count.textContent = `${data.length} pesanan`; list.innerHTML = data.map(o => orderMarkup(o, isSale)).join('');
  }
  load();
};

window.kirimBarang = function(orderId, btn) {
  showModal('Kirim Barang', `<label class="field"><span class="field__label">Nomor Resi Pengiriman</span><input class="input" type="text" id="inputResi" placeholder="Contoh: JP123456789"></label>`, async () => {
    const resi = document.getElementById('inputResi').value.trim(); if (!resi) { toast('Nomor resi wajib diisi'); return false; }
    setBusy(btn, true, 'Memproses...'); const { error } = await db.from('orders').update({ status: 'dikirim', tracking_number: resi }).eq('id', orderId); setBusy(btn, false);
    if (error) { toast(errorText(error)); return false; } toast('Barang berhasil dikirim!'); document.getElementById('tabJual').click();
  }, 'Kirim');
};

window.terimaBarang = async function(orderId, btn) {
  if (!confirm('Pastikan barang sudah diterima dengan baik. Lanjutkan?')) return;
  setBusy(btn, true, 'Memproses...'); const { error } = await db.from('orders').update({ status: 'selesai' }).eq('id', orderId); setBusy(btn, false);
  if (error) return toast(errorText(error)); toast('Pesanan selesai. Terima kasih!'); document.getElementById('tabBeli').click();
};

window.batalkanPesanan = async function(orderId, productId) {
  if (!confirm('Yakin ingin membatalkan pesanan ini? Barang akan aktif kembali di katalog.')) return;
  const { error: errOrder } = await db.from('orders').update({ status: 'batal' }).eq('id', orderId);
  if (errOrder) return toast('Gagal membatalkan pesanan: ' + errOrder.message);
  const { error: errProd } = await db.from('products').update({ status: 'aktif' }).eq('id', productId);
  if (errProd) console.error('Gagal mengaktifkan barang:', errProd);
  toast('Pesanan dibatalkan. Barang kembali ke katalog.');
  if (document.getElementById('tabJual')) document.getElementById('tabJual').click();
  if (document.getElementById('tabBeli')) document.getElementById('tabBeli').click();
};

window.beriUlasan = async function(orderId, productId, sellerId) {
  let starsHtml = '<div class="star-rating" id="starRating">';
  for (let i = 1; i <= 5; i++) starsHtml += `<svg data-val="${i}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
  starsHtml += '</div>';
  const content = `<p style="margin-bottom:12px;font-size:14px;color:var(--muted)">Seberapa puas kamu dengan barang ini?</p>${starsHtml}<label class="field" style="margin-top:20px"><span class="field__label">Ulasan (Opsional)</span><textarea class="textarea" id="inputUlasan" placeholder="Ceritakan pengalamanmu..." rows="3"></textarea></label>`;
  showModal('Beri Ulasan', content, async () => {
    const rating = parseInt(document.getElementById('currentRating').value); if (!rating || rating < 1) { toast('Pilih rating bintang terlebih dahulu'); return false; }
    const comment = document.getElementById('inputUlasan').value.trim(); const userId = (await db.auth.getUser()).data.user.id;
    const { error } = await db.from('reviews').insert({ order_id: orderId, product_id: productId, reviewer_id: userId, seller_id: sellerId, rating, comment });
    if (error) { toast(errorText(error)); return false; } toast('Terima kasih atas ulasan Anda!'); document.getElementById('tabBeli').click();
  }, 'Kirim Ulasan');
  setTimeout(() => {
    const ratingContainer = document.getElementById('starRating'); const stars = ratingContainer.querySelectorAll('svg');
    const hiddenInput = document.createElement('input'); hiddenInput.type = 'hidden'; hiddenInput.id = 'currentRating'; hiddenInput.value = '0'; ratingContainer.appendChild(hiddenInput);
    stars.forEach(star => {
      star.addEventListener('mouseover', () => { const val = parseInt(star.dataset.val); stars.forEach((s, idx) => { if (idx < val) s.classList.add('active'); else s.classList.remove('active'); }); });
      star.addEventListener('mouseout', () => { const currentVal = parseInt(hiddenInput.value); stars.forEach((s, idx) => { if (idx < currentVal) s.classList.add('active'); else s.classList.remove('active'); }); });
      star.addEventListener('click', () => { hiddenInput.value = star.dataset.val; });
    });
  }, 50);
};

/* ---------- PROFILE ---------- */
pages.profile = async function () {
  const { session, profile } = await initChrome({ requireAuth: true }); 
  if (!session) return;
  const emailInput = $('#profileEmail'), nameInput = $('#profileName'), newPassword = $('#newPassword'), saveProfileBtn = $('#saveProfileBtn'), savePasswordBtn = $('#savePasswordBtn');
  emailInput.value = session.user.email;
  nameInput.value = profile?.full_name || '';

  saveProfileBtn.addEventListener('click', async () => {
    setBusy(saveProfileBtn, true, 'Menyimpan...');
    const newName = nameInput.value.trim();
    if (!newName) { setBusy(saveProfileBtn, false); return toast('Nama tidak boleh kosong'); }
    const { error } = await db.from('profiles').update({ full_name: newName }).eq('id', session.user.id);
    setBusy(saveProfileBtn, false);
    if (error) return toast('Gagal update profil: ' + error.message);
    const initials = newName.charAt(0).toUpperCase();
    const avatarEl = document.getElementById('avatarInitial');
    if (avatarEl) avatarEl.textContent = initials;
    toast('Profil berhasil diperbarui!');
  });

  savePasswordBtn.addEventListener('click', async () => {
    const pass = newPassword.value;
    if (!pass) return toast('Masukkan kata sandi baru');
    if (pass.length < 6) return toast('Kata sandi minimal 6 karakter');
    setBusy(savePasswordBtn, true, 'Menyimpan...');
    const { error } = await db.auth.updateUser({ password: pass });
    setBusy(savePasswordBtn, false);
    if (error) return toast('Gagal update sandi: ' + error.message);
    toast('Kata sandi berhasil diperbarui!');
    newPassword.value = '';
  });
};

/* ---------- SELLER ---------- */
pages.seller = async function () {
  const { session } = await initChrome({ requireAuth: true }); if (!session) return;
  const userId = session.user.id;
  const form = $('#productForm'), formTitle = $('#formTitle'), cancelEdit = $('#cancelEdit'), submitBtn = $('#submitBtn'), productIdInput = $('#productId'), titleInput = $('#title'), priceInput = $('#price'), categorySel = $('#category'), conditionSel = $('#condition'), descriptionInput = $('#description'), rows = $('#productRows'), listCount = $('#listCount');
  const imageFileInput = $('#imageFile'), imagePreview = $('#imagePreview'), previewImg = $('#previewImg');
  const profileForm = $('#profileForm'), sellerLocation = $('#sellerLocation'), sellerBankName = $('#sellerBankName'), sellerBankAccount = $('#sellerBankAccount'), saveProfileBtn = $('#saveProfileBtn');
  let existingImageUrl = '';

  JUALIN.CATEGORIES.forEach(c => categorySel.insertAdjacentHTML('beforeend', `<option value="${c.value}">${esc(c.label)}</option>`));
  JUALIN.CONDITIONS.forEach(c => conditionSel.insertAdjacentHTML('beforeend', `<option value="${c.value}">${esc(c.label)}</option>`));
  let products = [];

  const { data: profile } = await db.from('profiles').select('location, bank_name, bank_account').eq('id', userId).single();
  if (profile) { sellerLocation.value = profile.location || ''; sellerBankName.value = profile.bank_name || ''; sellerBankAccount.value = profile.bank_account || ''; }

  profileForm.addEventListener('submit', async (e) => {
    e.preventDefault(); setBusy(saveProfileBtn, true, 'Menyimpan...');
    const { error } = await db.from('profiles').update({ location: sellerLocation.value.trim(), bank_name: sellerBankName.value.trim(), bank_account: sellerBankAccount.value.trim() }).eq('id', userId);
    setBusy(saveProfileBtn, false); if (error) return toast('Gagal simpan profil: ' + error.message); toast('Profil toko berhasil disimpan!');
  });

  function resetForm() { form.reset(); productIdInput.value = ''; formTitle.textContent = 'Tambah barang'; submitBtn.textContent = 'Simpan barang'; cancelEdit.hidden = true; existingImageUrl = ''; imagePreview.style.display = 'none'; imageFileInput.value = ''; }
  function fillForm(p) {
    productIdInput.value = p.id; titleInput.value = p.title; priceInput.value = Number(p.price); categorySel.value = p.category; conditionSel.value = p.condition; descriptionInput.value = p.description || '';
    formTitle.textContent = 'Ubah barang'; submitBtn.textContent = 'Simpan perubahan'; cancelEdit.hidden = false; form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    existingImageUrl = p.image_url || '';
    if (existingImageUrl) { previewImg.src = existingImageUrl; imagePreview.style.display = 'block'; } else { imagePreview.style.display = 'none'; }
    imageFileInput.value = '';
  }
  imageFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { toast('Maksimal 10MB'); imageFileInput.value = ''; imagePreview.style.display = 'none'; return; }
      previewImg.src = URL.createObjectURL(file); imagePreview.style.display = 'block';
    } else { imagePreview.style.display = 'none'; }
  });
  function renderTable() {
    listCount.textContent = `${products.length} barang`;
    if (!products.length) { rows.innerHTML = `<tr><td colspan="4" class="loading-text">Belum ada barang.</td></tr>`; return; }
    rows.innerHTML = products.map(p => {
      const canToggle = p.status !== 'terjual';
      const nextStatus = p.status === 'aktif' ? 'nonaktif' : 'aktif';
      const toggleLabel = p.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan';
      return `<tr><td><div style="display:flex;flex-direction:column;gap:2px;min-width:180px"><span style="font-weight:550">${esc(p.title)}</span><span class="small muted">${esc(labelKategori(p.category))} &middot; ${esc(labelKondisi(p.condition))}</span></div></td><td class="num">${rupiah(p.price)}</td><td>${statusBadge(p.status)}</td><td><div class="row" style="gap:6px"><button class="btn btn--ghost btn--sm" data-edit="${p.id}" type="button">Ubah</button>${canToggle ? `<button class="btn btn--quiet btn--sm" data-toggle="${p.id}" data-status="${nextStatus}" type="button">${toggleLabel}</button>` : ''}<button class="btn btn--danger btn--sm" data-delete="${p.id}" type="button">Hapus</button></div></td></tr>`;
    }).join('');
  }
  async function loadProducts() {
    const { data, error } = await db.from('products').select('*').eq('seller_id', userId).order('created_at', { ascending: false });
    if (error) { rows.innerHTML = `<tr><td colspan="4" class="loading-text">${esc(errorText(error))}</td></tr>`; return; }
    products = data || [];
    $('#statTotal').textContent = products.length; $('#statAktif').textContent = products.filter(p => p.status === 'aktif').length; $('#statTerjual').textContent = products.filter(p => p.status === 'terjual').length;
    renderTable();
  }
  async function loadEarnings() {
    const { data } = await db.from('commissions').select('gross_amount,amount,net_amount').eq('seller_id', userId);
    if (!data) return;
    $('#statBersih').textContent = rupiah(data.reduce((s, r) => s + Number(r.net_amount), 0));
    $('#statKomisi').textContent = `Komisi ${rupiah(data.reduce((s, r) => s + Number(r.amount), 0))}`;
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); setBusy(submitBtn, true, 'Menyimpan...');
    const file = imageFileInput.files[0]; let finalImageUrl = existingImageUrl;
    if (file) {
      setBusy(submitBtn, true, 'Mengunggah foto...');
      const fileExt = file.name.split('.').pop(); const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
      const { error: uploadError } = await db.storage.from('product-images').upload(fileName, file);
      if (uploadError) { setBusy(submitBtn, false); return toast('Gagal upload foto: ' + uploadError.message); }
      finalImageUrl = db.storage.from('product-images').getPublicUrl(fileName).data.publicUrl;
    }
    setBusy(submitBtn, true, 'Menyimpan data...');
    const payload = { seller_id: userId, title: titleInput.value.trim(), price: Number(priceInput.value), category: categorySel.value, condition: conditionSel.value, image_url: finalImageUrl, description: descriptionInput.value.trim() };
    if (payload.title.length < 3 || !payload.price) { setBusy(submitBtn, false); return toast('Lengkapi judul dan harga barang.'); }
    const editingId = productIdInput.value; let error;
    if (editingId) ({ error } = await db.from('products').update(payload).eq('id', editingId).eq('seller_id', userId));
    else ({ error } = await db.from('products').insert(payload));
    setBusy(submitBtn, false); if (error) return toast(errorText(error));
    toast(editingId ? 'Barang diperbarui.' : 'Barang ditambahkan.');
    resetForm(); loadProducts();
  });
  cancelEdit.addEventListener('click', resetForm);
  rows.addEventListener('click', async (e) => {
    const { edit, toggle, delete: del } = e.target.dataset;
    if (edit) { const p = products.find(x => x.id === edit); if (p) fillForm(p); return; }
    if (toggle) { const { error } = await db.from('products').update({ status: e.target.dataset.status }).eq('id', toggle).eq('seller_id', userId); if (error) return toast(errorText(error)); return loadProducts(); }
    if (del) { if (!confirm('Hapus barang ini secara permanen?')) return; const { error } = await db.from('products').delete().eq('id', del).eq('seller_id', userId); if (error) return toast(errorText(error)); toast('Barang dihapus.'); loadProducts(); }
  });
  loadProducts(); loadEarnings();
};

/* ---------- LOGIN ---------- */
pages.login = async function () {
  await initChrome();
  const next = qs('next') || 'index.html';
  const { data: { session } } = await db.auth.getSession();
  if (session) return location.replace(next);
  const tabLogin = $('#tabLogin'), tabRegister = $('#tabRegister'), loginForm = $('#loginForm'), registerForm = $('#registerForm'), loginError = $('#loginError'), registerError = $('#registerError');
  function showTab(mode) {
    const isLogin = mode === 'login';
    tabLogin.setAttribute('aria-selected', String(isLogin)); tabRegister.setAttribute('aria-selected', String(!isLogin));
    loginForm.hidden = !isLogin; registerForm.hidden = isLogin; loginError.hidden = true; registerError.hidden = true;
  }
  tabLogin.addEventListener('click', () => showTab('login')); tabRegister.addEventListener('click', () => showTab('register'));
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault(); const btn = $('#loginSubmit'); loginError.hidden = true; setBusy(btn, true, 'Memeriksa');
    const { error } = await db.auth.signInWithPassword({ email: $('#loginEmail').value.trim(), password: $('#loginPassword').value });
    if (error) { setBusy(btn, false); loginError.textContent = errorText(error); loginError.hidden = false; return; }
    location.replace(next);
  });
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault(); const btn = $('#registerSubmit'); registerError.hidden = true; setBusy(btn, true, 'Membuat akun');
    const { data, error } = await db.auth.signUp({ email: $('#registerEmail').value.trim(), password: $('#registerPassword').value, options: { data: { full_name: $('#registerName').value.trim() } } });
    if (error) { setBusy(btn, false); registerError.textContent = errorText(error); registerError.hidden = false; return; }
    if (data.session) location.replace(next);
    else { setBusy(btn, false); toast('Akun dibuat. Periksa email untuk konfirmasi.'); showTab('login'); }
  });
};

/* ---------- TOKO ---------- */
pages.toko = async function () {
  await initChrome();
  const sellerId = qs('id'); if (!sellerId) return location.replace('index.html');
  const head = $('#storeHead'), grid = $('#storeGrid');
  const { data: seller } = await db.from('profiles').select('full_name, created_at').eq('id', sellerId).single();
  if (!seller) { head.innerHTML = '<p class="empty__title">Toko tidak ditemukan</p>'; return; }
  head.innerHTML = `<div style="display:flex;align-items:center;gap:20px;padding-bottom:24px;border-bottom:1px solid var(--line)"><div style="width:80px;height:80px;background:var(--brand-soft);color:var(--brand);border-radius:50%;display:grid;place-items:center;font-weight:600;font-size:36px">${esc(seller.full_name.charAt(0))}</div><div><h1 class="page-head__title">${esc(seller.full_name)}</h1><p class="small muted" style="margin-top:4px">Penjual terverifikasi &middot; Bergabung sejak ${new Date(seller.created_at).getFullYear()}</p></div></div>`;
  const { data: products } = await db.from('products').select('*').eq('seller_id', sellerId).eq('status', 'aktif');
  if (!products?.length) { grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><p class="empty__title">Toko masih kosong</p></div>'; return; }
  grid.innerHTML = products.map(p => {
    const media = p.image_url ? `<img class="card__img" src="${esc(p.image_url)}" alt="${esc(p.title)}" loading="lazy">` : `<div class="card__ph">${esc(p.title.charAt(0))}</div>`;
    return `<a class="card" href="product.html?id=${encodeURIComponent(p.id)}"><div class="card__media">${media}</div><div class="card__body"><p class="card__kicker">${esc(labelKondisi(p.condition))} &middot; ${esc(labelKategori(p.category))}</p><h3 class="card__title">${esc(p.title)}</h3><p class="card__price">${rupiah(p.price)}</p></div></a>`;
  }).join('');
  if (typeof gsap !== 'undefined') gsap.fromTo(grid.querySelectorAll('.card'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: "power2.out", clearProps: "all" });
};

/* ---------- ADMIN ---------- */
pages.admin = async function () {
  const { session } = await initChrome({ requireAuth: true, requireAdmin: true }); if (!session) return;
  const rows = $('#trxRows');
  const { data: orders, error } = await db.from('orders').select('*, product:products!orders_product_id_fkey(title,status), buyer:profiles!orders_buyer_id_fkey(full_name), seller:profiles!orders_seller_id_fkey(full_name, bank_name, bank_account)').order('created_at', { ascending: false });
  if (error) { rows.innerHTML = `<tr><td colspan="8" class="loading-text">${esc(errorText(error))}</td></tr>`; return; }
  const { data: commissions } = await db.from('commissions').select('order_id,rate,amount,net_amount,gross_amount');
  const cMap = {}; (commissions || []).forEach(c => { cMap[c.order_id] = c; });
  const list = orders || [];
  const paid = list.filter(o => o.status !== 'menunggu' && o.status !== 'batal');
  const gross = paid.reduce((s, o) => s + Number(o.gross_amount), 0);
  const komisi = paid.reduce((s, o) => s + Number(cMap[o.id]?.amount || 0), 0);
  const terjual = list.filter(o => ['dibayar', 'dikirim', 'selesai'].includes(o.status)).length;
  $('#statTrx').textContent = paid.length; $('#statGross').textContent = rupiah(gross); $('#statKomisi').textContent = rupiah(komisi); $('#statTerjual').textContent = terjual; $('#trxCount').textContent = `${list.length} transaksi`;
  if (!list.length) { rows.innerHTML = `<tr><td colspan="8" class="loading-text">Belum ada transaksi.</td></tr>`; return; }
  rows.innerHTML = list.map(o => {
    const c = cMap[o.id];
    return `<tr><td class="small muted">${tanggal(o.created_at)}</td><td><div style="display:flex;flex-direction:column;gap:2px;min-width:180px"><span style="font-weight:550">${esc(o.product?.title || 'Barang')}</span><span class="small muted">${shortId(o.id)}</span></div></td><td class="small">${esc(o.buyer?.full_name || '—')}</td><td class="small"><div style="font-weight:550">${esc(o.seller?.full_name || '—')}</div>${o.seller?.bank_name ? `<div class="small muted" style="font-size:11px">${esc(o.seller.bank_name)}: ${esc(o.seller.bank_account)}</div>` : ''}</td><td class="num">${rupiah(o.gross_amount)}</td><td class="num">${c ? rupiah(c.amount) : '—'}</td><td class="num">${c ? rupiah(c.net_amount) : '—'}</td><td>${statusBadge(o.status)}</td></tr>`;
  }).join('');
};

(function boot() { const page = document.body.dataset.page; if (pages[page]) pages[page](); })();