// ============================================================
//  REZKIXII — Admin panel
// ============================================================
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

const api = {
  get: (u) => fetch('/api/admin' + u).then(r => r.json()),
  post: (u, body) => fetch('/api/admin' + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()),
  put: (u, body) => fetch('/api/admin' + u, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()),
  del: (u) => fetch('/api/admin' + u, { method: 'DELETE' }).then(r => r.json()),
};

function esc(s){return String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
let toastTimer;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2800);}

// ── Auth flow ──
document.addEventListener('DOMContentLoaded', init);
async function init() {
  try {
    const res = await fetch('/api/auth/me');
    if (res.ok) showDash();
    else showLogin();
  } catch { showLogin(); }

  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('#loginErr').textContent = '';
    const username = $('#loginUser').value.trim();
    const password = $('#loginPass').value;
    try {
      const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
      const data = await res.json();
      if (!res.ok) { $('#loginErr').textContent = data.error || 'Gagal masuk'; return; }
      showDash();
    } catch { $('#loginErr').textContent = 'Terjadi kesalahan koneksi'; }
  });

  $('#logoutBtn').addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    location.reload();
  });

  $$('.sb-link').forEach(b => b.addEventListener('click', () => {
    $$('.sb-link').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    loadTab(b.dataset.tab);
  }));

  $('#modalClose').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', (e) => { if (e.target === $('#modal')) closeModal(); });
}

function showLogin() {
  $('#loginScreen').style.display = 'grid';
  $('#dash').style.display = 'none';
}
function showDash() {
  $('#loginScreen').style.display = 'none';
  $('#dash').style.display = 'grid';
  loadTab('settings');
}

// ── Modal helpers ──
function openModal(title, bodyHTML) { $('#modalTitle').textContent = title; $('#modalBody').innerHTML = bodyHTML; $('#modal').classList.add('open'); }
function closeModal() { $('#modal').classList.remove('open'); $('#modalBody').innerHTML = ''; }

// ── Upload helper: returns a field with text input + upload button ──
function uploadField(id, label, value = '', accept = 'image/*,video/*') {
  return `
    <div class="field">
      <label>${label}</label>
      <div class="upload-row">
        <input type="text" id="${id}" value="${esc(value)}" placeholder="URL atau unggah file" />
        <label class="btn-ghost upload-btn">Unggah
          <input type="file" accept="${accept}" onchange="handleUpload(this,'${id}')" />
        </label>
      </div>
      <img class="preview-img" id="${id}_prev" src="${esc(value)}" style="${value ? '' : 'display:none'}" onerror="this.style.display='none'" />
    </div>`;
}
async function handleUpload(input, targetId) {
  const file = input.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append('file', file);
  toast('Mengunggah…');
  try {
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.url) {
      $('#' + targetId).value = data.url;
      const prev = $('#' + targetId + '_prev');
      if (prev) { prev.src = data.url; prev.style.display = 'block'; }
      toast('Berhasil diunggah ✓');
    } else toast(data.error || 'Gagal unggah');
  } catch { toast('Gagal mengunggah file'); }
}

// ── Tab router ──
function loadTab(tab) {
  ({
    settings: tabSettings,
    hero: tabHero,
    marquee: tabMarquee,
    painpoints: tabPainPoints,
    services: tabServices,
    pricing: tabPricing,
    process: tabProcess,
    portfolio: tabPortfolio,
    faq: tabFaq,
    landscape: tabLandscape,
    reels: tabReels,
    gallery: tabGallery,
    articles: tabArticles,
    leads: tabLeads,
  }[tab] || tabSettings)();
}

// ============================================================
//  SETTINGS
// ============================================================
const SETTINGS_GROUPS = [
  {
    title: 'Brand & Navigasi',
    fields: [
      ['site_name', 'Nama situs (judul tab browser)'],
      ['brand_name', 'Nama brand (bagian hitam)'],
      ['brand_accent', 'Aksen brand (bagian merah)'],
      ['brand_tagline', 'Tagline di sebelah logo'],
      ['nav_cta_icon', 'Ikon tombol CTA navbar (emoji)'],
      ['nav_cta_text', 'Teks tombol CTA navbar'],
    ],
  },
  {
    title: 'Hero',
    fields: [
      ['hero_kicker', 'Label kecil di atas judul'],
      ['hero_title_pre', 'Judul — bagian sebelum highlight'],
      ['hero_title_highlight', 'Judul — bagian highlight (merah)'],
      ['hero_title_post', 'Judul — bagian setelah highlight'],
      ['hero_subtitle', 'Subjudul', 'textarea'],
      ['hero_cta_primary_icon', 'Ikon tombol utama (emoji)'],
      ['hero_cta_primary', 'Teks tombol utama'],
      ['hero_cta_secondary', 'Teks tombol kedua'],
      ['hero_urgency', 'Teks urgensi (cth: 5 slot free trial tersisa bulan ini.)'],
      ['hero_badge_label', 'Label badge kanan atas (cth: 50+ Brand)'],
      ['hero_stat_value', 'Nilai statistik badge (cth: +212%)'],
      ['hero_stat_label', 'Label statistik badge'],
    ],
  },
  {
    title: 'Pain Point',
    fields: [
      ['pain_eyebrow', 'Label kecil (eyebrow)'],
      ['pain_title_pre', 'Judul — sebelum highlight'],
      ['pain_title_highlight', 'Judul — highlight (merah)'],
      ['pain_title_post', 'Judul — setelah highlight'],
      ['pain_subtitle', 'Subjudul', 'textarea'],
    ],
  },
  {
    title: 'Solusi / Layanan',
    fields: [
      ['solution_eyebrow', 'Label kecil (eyebrow)'],
      ['solution_title_pre', 'Judul — sebelum highlight'],
      ['solution_title_highlight', 'Judul — highlight (merah)'],
      ['solution_title_post', 'Judul — setelah highlight'],
      ['solution_subtitle', 'Subjudul', 'textarea'],
    ],
  },
  {
    title: 'Harga & Paket',
    fields: [
      ['pricing_eyebrow', 'Label kecil (eyebrow)'],
      ['pricing_title_pre', 'Judul — sebelum highlight'],
      ['pricing_title_highlight', 'Judul — highlight (merah)'],
      ['pricing_title_post', 'Judul — setelah highlight'],
      ['pricing_subtitle', 'Subjudul', 'textarea'],
      ['pricing_note_1', 'Catatan baris 1 (di bawah paket)'],
      ['pricing_note_2', 'Catatan baris 2 — tampil merah (peringatan)'],
    ],
  },
  {
    title: 'Cara Kerja (Proses)',
    fields: [
      ['process_eyebrow', 'Label kecil (eyebrow)'],
      ['process_title_pre', 'Judul — sebelum highlight'],
      ['process_title_highlight', 'Judul — highlight (merah)'],
      ['process_title_post', 'Judul — setelah highlight'],
      ['process_subtitle', 'Subjudul', 'textarea'],
    ],
  },
  {
    title: 'Portofolio (Hasil)',
    fields: [
      ['portfolio_eyebrow', 'Label kecil (eyebrow)'],
      ['portfolio_title_pre', 'Judul — sebelum highlight'],
      ['portfolio_title_highlight', 'Judul — highlight (merah)'],
      ['portfolio_title_post', 'Judul — setelah highlight'],
      ['portfolio_subtitle', 'Subjudul', 'textarea'],
    ],
  },
  {
    title: 'FAQ',
    fields: [
      ['faq_eyebrow', 'Label kecil (eyebrow)'],
      ['faq_title_pre', 'Judul — sebelum highlight'],
      ['faq_title_highlight', 'Judul — highlight (merah)'],
      ['faq_title_post', 'Judul — setelah highlight'],
    ],
  },
  {
    title: 'Banner Ajakan (CTA merah sebelum footer)',
    fields: [
      ['cta_title_pre', 'Judul — bagian 1'],
      ['cta_title_highlight', 'Judul — highlight (kuning)'],
      ['cta_title_post', 'Judul — bagian akhir'],
      ['cta_subtitle', 'Subjudul', 'textarea'],
      ['cta_button_icon', 'Ikon tombol (emoji)'],
      ['cta_button_text', 'Teks tombol'],
      ['cta_note', 'Catatan kecil di bawah tombol'],
    ],
  },
  {
    title: 'Footer',
    fields: [
      ['footer_description', 'Deskripsi brand', 'textarea'],
      ['footer_services_title', 'Judul kolom layanan'],
      ['footer_services', 'Daftar layanan (satu per baris)', 'textarea'],
      ['footer_contact_title', 'Judul kolom kontak'],
      ['footer_location', 'Lokasi (cth: Indonesia)'],
      ['footer_made_with', 'Teks "Made with ♥..."'],
      ['tiktok_url', 'URL TikTok'],
    ],
  },
  {
    title: 'Video Karya (lama)',
    fields: [
      ['video_eyebrow', 'Label kecil (eyebrow)'],
      ['video_title', 'Judul section'],
      ['video_subtitle', 'Subjudul', 'textarea'],
    ],
  },
  {
    title: 'Reels (lama)',
    fields: [
      ['reels_eyebrow', 'Label kecil (eyebrow)'],
      ['reels_title', 'Judul section'],
      ['reels_subtitle', 'Subjudul', 'textarea'],
    ],
  },
  {
    title: 'Galeri (lama)',
    fields: [
      ['gallery_eyebrow', 'Label kecil (eyebrow)'],
      ['gallery_title', 'Judul section'],
      ['gallery_subtitle', 'Subjudul', 'textarea'],
    ],
  },
  {
    title: 'Artikel (lama)',
    fields: [
      ['articles_eyebrow', 'Label kecil (eyebrow)'],
      ['articles_title', 'Judul section'],
      ['articles_subtitle', 'Subjudul', 'textarea'],
    ],
  },
  {
    title: 'Kontak & WhatsApp',
    fields: [
      ['whatsapp_number', 'Nomor WhatsApp (cth: 6281234567890)'],
      ['contact_email', 'Email kontak'],
      ['whatsapp_greeting', 'Sapaan di pop-up WhatsApp', 'textarea'],
      ['instagram_url', 'URL Instagram'],
      ['linkedin_url', 'URL LinkedIn'],
    ],
  },
];

async function tabSettings() {
  const s = await api.get('/settings');
  const f = (key, label, type = 'text') =>
    type === 'textarea'
      ? `<div class="field full-row"><label>${label}</label><textarea id="set_${key}">${esc(s[key] || '')}</textarea></div>`
      : `<div class="field"><label>${label}</label><input type="text" id="set_${key}" value="${esc(s[key] || '')}" /></div>`;

  const allKeys = [];
  const groupsHtml = SETTINGS_GROUPS.map(g => {
    const fieldsHtml = g.fields.map(([key, label, type]) => { allKeys.push(key); return f(key, label, type); }).join('');
    return `<div class="full-row"><h3 style="font-family:var(--display);margin:22px 0 4px">${g.title}</h3></div>${fieldsHtml}`;
  }).join('');

  $('#tabRoot').innerHTML = `
    <div class="page-head"><div><h1>Pengaturan</h1><p>Semua teks judul, subjudul, dan label di tiap section landing page.</p></div>
      <button class="btn-red" id="saveSettings">Simpan perubahan</button></div>
    <div class="settings-grid">${groupsHtml}</div>`;

  $('#saveSettings').addEventListener('click', async () => {
    const body = {};
    allKeys.forEach(k => body[k] = $('#set_' + k).value);
    await api.put('/settings', body);
    toast('Pengaturan disimpan ✓');
  });
}

// ============================================================
//  HERO SLIDES
// ============================================================
async function tabHero() {
  const items = await api.get('/hero-slides');
  $('#tabRoot').innerHTML = head('Hero Slider', 'Slide di bagian paling atas (header). Bisa beberapa slide dengan animasi geser otomatis.', 'Tambah slide', 'addHero') +
    list(items, (it, i) => it.image_url
      ? itemRow({ thumb: it.image_url, thumbClass: 'square', title: `Slide ${i+1}: ${it.title_pre||''}${it.title_highlight||''}`, sub: it.subtitle, onEdit: `editHero(${it.id})`, onDel: `delItem('hero-slides',${it.id},tabHero)` })
      : iconRow({ icon: '🖼️', title: `Slide ${i+1}: ${it.title_pre||''}${it.title_highlight||''}`, sub: it.subtitle, onEdit: `editHero(${it.id})`, onDel: `delItem('hero-slides',${it.id},tabHero)` })
    , 'Belum ada slide hero. Klik "Tambah slide".');
  window._hero = items;
  $('#addBtn').onclick = () => heroForm();
}
function addHero(){heroForm();}
function editHero(id){heroForm(window._hero.find(x=>x.id===id));}
function heroForm(item = {}) {
  openModal(item.id ? 'Edit slide hero' : 'Tambah slide hero', `
    <div class="field full-row"><label>Label kecil (kicker)</label><input type="text" id="h_kicker" value="${esc(item.kicker||'')}" placeholder="CREATIVE STRATEGIST • ..." /></div>
    <div class="field"><label>Judul — sebelum highlight</label><input type="text" id="h_pre" value="${esc(item.title_pre||'')}" placeholder="Berhenti Cuma " /></div>
    <div class="field"><label>Judul — highlight (merah)</label><input type="text" id="h_hl" value="${esc(item.title_highlight||'')}" placeholder="Posting." /></div>
    <div class="field full-row"><label>Judul — setelah highlight</label><input type="text" id="h_post" value="${esc(item.title_post||'')}" placeholder="Mulai Bertumbuh." /></div>
    <div class="field full-row"><label>Subjudul</label><textarea id="h_sub">${esc(item.subtitle||'')}</textarea></div>
    <div class="field"><label>Ikon tombol utama (emoji)</label><input type="text" id="h_cpi" value="${esc(item.cta_primary_icon||'')}" placeholder="🚀" /></div>
    <div class="field"><label>Teks tombol utama</label><input type="text" id="h_cp" value="${esc(item.cta_primary||'')}" /></div>
    <div class="field"><label>Teks tombol kedua</label><input type="text" id="h_cs" value="${esc(item.cta_secondary||'')}" /></div>
    <div class="field"><label>Teks urgensi (cth: 5 slot tersisa...)</label><input type="text" id="h_urg" value="${esc(item.urgency||'')}" /></div>
    <div class="field"><label>Label badge kanan atas</label><input type="text" id="h_badge" value="${esc(item.badge_label||'')}" placeholder="50+ Brand" /></div>
    <div class="field"><label>Nilai statistik badge</label><input type="text" id="h_sv" value="${esc(item.stat_value||'')}" placeholder="+212%" /></div>
    <div class="field full-row"><label>Label statistik badge</label><input type="text" id="h_sl" value="${esc(item.stat_label||'')}" placeholder="Rata-rata kenaikan reach" /></div>
    ${uploadField('h_img','Ilustrasi / gambar slide',item.image_url||'','image/*')}
    <div class="field"><label>Urutan</label><input type="number" id="h_sort" value="${item.sort_order ?? 0}" /></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-red" onclick="saveHero(${item.id||0})">Simpan</button>
    </div>`);
}
async function saveHero(id) {
  const body = {
    kicker: $('#h_kicker').value, title_pre: $('#h_pre').value, title_highlight: $('#h_hl').value, title_post: $('#h_post').value,
    subtitle: $('#h_sub').value, cta_primary_icon: $('#h_cpi').value, cta_primary: $('#h_cp').value, cta_secondary: $('#h_cs').value,
    urgency: $('#h_urg').value, badge_label: $('#h_badge').value, stat_value: $('#h_sv').value, stat_label: $('#h_sl').value,
    image_url: $('#h_img').value, sort_order: +$('#h_sort').value || 0,
  };
  if (!body.title_pre && !body.title_highlight && !body.title_post) return toast('Isi minimal salah satu bagian judul');
  if (id) await api.put('/hero-slides/' + id, body); else await api.post('/hero-slides', body);
  closeModal(); toast('Tersimpan ✓'); tabHero();
}

// ============================================================
//  FAQ
// ============================================================
async function tabFaq() {
  const items = await api.get('/faqs');
  $('#tabRoot').innerHTML = head('FAQ', 'Pertanyaan yang sering ditanya (accordion di bagian bawah halaman).', 'Tambah pertanyaan', 'addFaq') +
    list(items, it => iconRow({
      icon: '❓', title: it.question, sub: it.answer,
      onEdit: `editFaq(${it.id})`, onDel: `delItem('faqs',${it.id},tabFaq)`
    }), 'Belum ada FAQ.');
  window._faq = items;
  $('#addBtn').onclick = () => faqForm();
}
function addFaq(){faqForm();}
function editFaq(id){faqForm(window._faq.find(x=>x.id===id));}
function faqForm(item = {}) {
  openModal(item.id ? 'Edit pertanyaan' : 'Tambah pertanyaan', `
    <div class="field full-row"><label>Pertanyaan</label><input type="text" id="fq_q" value="${esc(item.question||'')}" /></div>
    <div class="field full-row"><label>Jawaban</label><textarea id="fq_a" style="min-height:140px">${esc(item.answer||'')}</textarea></div>
    <div class="field"><label>Urutan</label><input type="number" id="fq_sort" value="${item.sort_order ?? 0}" /></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-red" onclick="saveFaq(${item.id||0})">Simpan</button>
    </div>`);
}
async function saveFaq(id) {
  const body = { question: $('#fq_q').value, answer: $('#fq_a').value, sort_order: +$('#fq_sort').value || 0 };
  if (!body.question) return toast('Pertanyaan wajib diisi');
  if (id) await api.put('/faqs/' + id, body); else await api.post('/faqs', body);
  closeModal(); toast('Tersimpan ✓'); tabFaq();
}

// ============================================================
//  MARQUEE
// ============================================================
async function tabMarquee() {
  const items = await api.get('/marquee');
  $('#tabRoot').innerHTML = head('Marquee', 'Teks berjalan di bawah hero (cth: "RATA-RATA +180% ENGAGEMENT").', 'Tambah item', 'addMarquee') +
    list(items, it => iconRow({
      icon: it.icon, title: it.text || '(tanpa teks)', sub: `Urutan: ${it.sort_order ?? 0}`,
      onEdit: `editMarquee(${it.id})`, onDel: `delItem('marquee',${it.id},tabMarquee)`
    }), 'Belum ada item marquee.');
  window._marquee = items;
  $('#addBtn').onclick = () => marqueeForm();
}
function addMarquee(){marqueeForm();}
function editMarquee(id){marqueeForm(window._marquee.find(x=>x.id===id));}
function marqueeForm(item = {}) {
  openModal(item.id ? 'Edit item marquee' : 'Tambah item marquee', `
    <div class="field"><label>Ikon (emoji, opsional)</label><input type="text" id="mq_icon" value="${esc(item.icon||'')}" placeholder="🎯" /></div>
    <div class="field"><label>Teks</label><input type="text" id="mq_text" value="${esc(item.text||'')}" placeholder="RATA-RATA +180% ENGAGEMENT" /></div>
    <div class="field"><label>Urutan</label><input type="number" id="mq_sort" value="${item.sort_order ?? 0}" /></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-red" onclick="saveMarquee(${item.id||0})">Simpan</button>
    </div>`);
}
async function saveMarquee(id) {
  const body = { icon: $('#mq_icon').value, text: $('#mq_text').value, sort_order: +$('#mq_sort').value || 0 };
  if (!body.text) return toast('Teks wajib diisi');
  if (id) await api.put('/marquee/' + id, body); else await api.post('/marquee', body);
  closeModal(); toast('Tersimpan ✓'); tabMarquee();
}

// ============================================================
//  PAIN POINTS
// ============================================================
async function tabPainPoints() {
  const items = await api.get('/pain-points');
  $('#tabRoot').innerHTML = head('Pain Points', 'Kartu masalah yang dialami calon klien (section "Pain Point").', 'Tambah pain point', 'addPainPoint') +
    list(items, it => iconRow({
      icon: it.icon, title: it.title, sub: it.description,
      onEdit: `editPainPoint(${it.id})`, onDel: `delItem('pain-points',${it.id},tabPainPoints)`
    }), 'Belum ada pain point.');
  window._painpoints = items;
  $('#addBtn').onclick = () => painPointForm();
}
function addPainPoint(){painPointForm();}
function editPainPoint(id){painPointForm(window._painpoints.find(x=>x.id===id));}
function painPointForm(item = {}) {
  openModal(item.id ? 'Edit pain point' : 'Tambah pain point', `
    <div class="field"><label>Ikon (emoji)</label><input type="text" id="pp_icon" value="${esc(item.icon||'')}" placeholder="😵" /></div>
    <div class="field full-row"><label>Judul</label><input type="text" id="pp_title" value="${esc(item.title||'')}" /></div>
    <div class="field full-row"><label>Deskripsi</label><textarea id="pp_desc">${esc(item.description||'')}</textarea></div>
    <div class="field"><label>Urutan</label><input type="number" id="pp_sort" value="${item.sort_order ?? 0}" /></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-red" onclick="savePainPoint(${item.id||0})">Simpan</button>
    </div>`);
}
async function savePainPoint(id) {
  const body = { icon: $('#pp_icon').value, title: $('#pp_title').value, description: $('#pp_desc').value, sort_order: +$('#pp_sort').value || 0 };
  if (!body.title) return toast('Judul wajib diisi');
  if (id) await api.put('/pain-points/' + id, body); else await api.post('/pain-points', body);
  closeModal(); toast('Tersimpan ✓'); tabPainPoints();
}

// ============================================================
//  SERVICES (Solusi)
// ============================================================
async function tabServices() {
  const items = await api.get('/services');
  $('#tabRoot').innerHTML = head('Layanan', 'Kartu solusi/layanan (section "Satu Tim, Semua Kebutuhan Digital-mu").', 'Tambah layanan', 'addService') +
    list(items, it => iconRow({
      icon: it.icon, title: it.title + (it.highlighted ? ' ⭐' : ''), sub: it.description,
      onEdit: `editService(${it.id})`, onDel: `delItem('services',${it.id},tabServices)`
    }), 'Belum ada layanan.');
  window._services = items;
  $('#addBtn').onclick = () => serviceForm();
}
function addService(){serviceForm();}
function editService(id){serviceForm(window._services.find(x=>x.id===id));}
function serviceForm(item = {}) {
  openModal(item.id ? 'Edit layanan' : 'Tambah layanan', `
    <div class="field"><label>Ikon (emoji)</label><input type="text" id="sv_icon" value="${esc(item.icon||'')}" placeholder="🎬" /></div>
    <div class="field full-row"><label>Judul</label><input type="text" id="sv_title" value="${esc(item.title||'')}" /></div>
    <div class="field full-row"><label>Deskripsi</label><textarea id="sv_desc">${esc(item.description||'')}</textarea></div>
    <div class="field"><label>Urutan</label><input type="number" id="sv_sort" value="${item.sort_order ?? 0}" /></div>
    <div class="checkbox-row"><input type="checkbox" id="sv_hl" ${item.highlighted ? 'checked' : ''} /><label for="sv_hl" style="margin:0">Tonjolkan kartu ini (warna merah)</label></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-red" onclick="saveService(${item.id||0})">Simpan</button>
    </div>`);
}
async function saveService(id) {
  const body = { icon: $('#sv_icon').value, title: $('#sv_title').value, description: $('#sv_desc').value, sort_order: +$('#sv_sort').value || 0, highlighted: $('#sv_hl').checked ? 1 : 0 };
  if (!body.title) return toast('Judul wajib diisi');
  if (id) await api.put('/services/' + id, body); else await api.post('/services', body);
  closeModal(); toast('Tersimpan ✓'); tabServices();
}

// ============================================================
//  PRICING PLANS
// ============================================================
async function tabPricing() {
  const items = await api.get('/pricing');
  $('#tabRoot').innerHTML = head('Paket Harga', 'Kartu paket harga (section "Pilih Cara Bisnismu Bertumbuh").', 'Tambah paket', 'addPricing') +
    list(items, it => `
      <div class="item">
        <div class="item-thumb icon-thumb">${esc(it.badge ? '🏷️' : '💰')}</div>
        <div class="item-info">
          <strong>${esc(it.name)} ${it.highlighted ? '⭐' : ''}</strong>
          <small>${esc(it.price || '')} ${esc(it.period || '')} ${it.badge ? '· ' + esc(it.badge) : ''}</small>
        </div>
        <div class="item-actions">
          <button class="mini-btn" onclick="editPricing(${it.id})">Edit</button>
          <button class="mini-btn danger" onclick="delItem('pricing',${it.id},tabPricing)">Hapus</button>
        </div>
      </div>`, 'Belum ada paket harga.');
  window._pricing = items;
  $('#addBtn').onclick = () => pricingForm();
}
function addPricing(){pricingForm();}
function editPricing(id){pricingForm(window._pricing.find(x=>x.id===id));}
function pricingForm(item = {}) {
  openModal(item.id ? 'Edit paket' : 'Tambah paket', `
    <div class="field"><label>Badge kecil (cth: COBA DULU)</label><input type="text" id="pr_badge" value="${esc(item.badge||'')}" /></div>
    <div class="field"><label>Nama paket</label><input type="text" id="pr_name" value="${esc(item.name||'')}" /></div>
    <div class="field"><label>Harga (cth: Rp2.000.000)</label><input type="text" id="pr_price" value="${esc(item.price||'')}" /></div>
    <div class="field"><label>Periode (cth: / bulan)</label><input type="text" id="pr_period" value="${esc(item.period||'')}" /></div>
    <div class="field"><label>Harga asli / coret (opsional)</label><input type="text" id="pr_orig" value="${esc(item.original_price||'')}" /></div>
    <div class="field"><label>Catatan harga (opsional, cth: promo)</label><input type="text" id="pr_disc" value="${esc(item.discount_note||'')}" /></div>
    <div class="field full-row"><label>Daftar fitur (satu per baris)</label><textarea id="pr_feat" style="min-height:140px">${esc(item.features||'')}</textarea></div>
    <div class="field"><label>Teks tombol CTA</label><input type="text" id="pr_cta" value="${esc(item.cta_text||'')}" /></div>
    <div class="field"><label>Teks pita atas (opsional, cth: ⭐ PALING POPULER)</label><input type="text" id="pr_ribbon" value="${esc(item.ribbon_text||'')}" /></div>
    <div class="field full-row"><label>Catatan kaki (opsional)</label><input type="text" id="pr_foot" value="${esc(item.footnote||'')}" /></div>
    <div class="field"><label>Urutan</label><input type="number" id="pr_sort" value="${item.sort_order ?? 0}" /></div>
    <div class="checkbox-row"><input type="checkbox" id="pr_hl" ${item.highlighted ? 'checked' : ''} /><label for="pr_hl" style="margin:0">Tonjolkan paket ini (border merah + pita)</label></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-red" onclick="savePricing(${item.id||0})">Simpan</button>
    </div>`);
}
async function savePricing(id) {
  const body = {
    badge: $('#pr_badge').value, name: $('#pr_name').value, price: $('#pr_price').value, period: $('#pr_period').value,
    original_price: $('#pr_orig').value, discount_note: $('#pr_disc').value, features: $('#pr_feat').value,
    cta_text: $('#pr_cta').value, ribbon_text: $('#pr_ribbon').value, footnote: $('#pr_foot').value,
    sort_order: +$('#pr_sort').value || 0, highlighted: $('#pr_hl').checked ? 1 : 0,
  };
  if (!body.name) return toast('Nama paket wajib diisi');
  if (id) await api.put('/pricing/' + id, body); else await api.post('/pricing', body);
  closeModal(); toast('Tersimpan ✓'); tabPricing();
}

// ============================================================
//  PROCESS STEPS
// ============================================================
async function tabProcess() {
  const items = await api.get('/process-steps');
  $('#tabRoot').innerHTML = head('Proses Kerja', 'Langkah-langkah kerja bernomor (section "Simpel, Terukur, Hasilnya Nyata"). Nomor urut otomatis sesuai urutan.', 'Tambah langkah', 'addProcess') +
    list(items, (it, i) => iconRow({
      icon: it.icon, title: `${i+1}. ${it.title}`, sub: it.description,
      onEdit: `editProcess(${it.id})`, onDel: `delItem('process-steps',${it.id},tabProcess)`
    }), 'Belum ada langkah proses.');
  window._process = items;
  $('#addBtn').onclick = () => processForm();
}
function addProcess(){processForm();}
function editProcess(id){processForm(window._process.find(x=>x.id===id));}
function processForm(item = {}) {
  openModal(item.id ? 'Edit langkah' : 'Tambah langkah', `
    <div class="field"><label>Ikon (emoji)</label><input type="text" id="ps_icon" value="${esc(item.icon||'')}" placeholder="🔍" /></div>
    <div class="field full-row"><label>Judul</label><input type="text" id="ps_title" value="${esc(item.title||'')}" /></div>
    <div class="field full-row"><label>Deskripsi</label><textarea id="ps_desc">${esc(item.description||'')}</textarea></div>
    <div class="field"><label>Urutan</label><input type="number" id="ps_sort" value="${item.sort_order ?? 0}" /></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-red" onclick="saveProcess(${item.id||0})">Simpan</button>
    </div>`);
}
async function saveProcess(id) {
  const body = { icon: $('#ps_icon').value, title: $('#ps_title').value, description: $('#ps_desc').value, sort_order: +$('#ps_sort').value || 0 };
  if (!body.title) return toast('Judul wajib diisi');
  if (id) await api.put('/process-steps/' + id, body); else await api.post('/process-steps', body);
  closeModal(); toast('Tersimpan ✓'); tabProcess();
}

// ============================================================
//  PORTFOLIO (carousel hasil)
// ============================================================
async function tabPortfolio() {
  const items = await api.get('/portfolio');
  $('#tabRoot').innerHTML = head('Portofolio', 'Kartu carousel hasil/testimoni (section "Hasil yang Berbicara Sendiri"). Kosongkan gambar untuk pakai placeholder.', 'Tambah item', 'addPortfolio') +
    list(items, (it, i) => it.image_url
      ? itemRow({ thumb: it.image_url, thumbClass: 'square', title: it.title, sub: `${it.badge||''} — ${it.description||''}`, onEdit: `editPortfolio(${it.id})`, onDel: `delItem('portfolio',${it.id},tabPortfolio)` })
      : iconRow({ icon: it.icon, title: it.title, sub: `${it.badge||''} — ${it.description||''} (placeholder · Portofolio ${i+1})`, onEdit: `editPortfolio(${it.id})`, onDel: `delItem('portfolio',${it.id},tabPortfolio)` })
    , 'Belum ada item portofolio.');
  window._portfolio = items;
  $('#addBtn').onclick = () => portfolioForm();
}
function addPortfolio(){portfolioForm();}
function editPortfolio(id){portfolioForm(window._portfolio.find(x=>x.id===id));}
function portfolioForm(item = {}) {
  openModal(item.id ? 'Edit item portofolio' : 'Tambah item portofolio', `
    ${uploadField('pf_img','Gambar (kosongkan untuk placeholder)',item.image_url||'','image/*')}
    <div class="field"><label>Ikon placeholder (emoji, dipakai jika gambar kosong)</label><input type="text" id="pf_icon" value="${esc(item.icon||'')}" placeholder="✨" /></div>
    <div class="field"><label>Badge / tag (cth: +380% Engagement)</label><input type="text" id="pf_badge" value="${esc(item.badge||'')}" /></div>
    <div class="field full-row"><label>Judul</label><input type="text" id="pf_title" value="${esc(item.title||'')}" /></div>
    <div class="field full-row"><label>Deskripsi</label><textarea id="pf_desc">${esc(item.description||'')}</textarea></div>
    <div class="field"><label>Urutan</label><input type="number" id="pf_sort" value="${item.sort_order ?? 0}" /></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-red" onclick="savePortfolio(${item.id||0})">Simpan</button>
    </div>`);
}
async function savePortfolio(id) {
  const body = { image_url: $('#pf_img').value, icon: $('#pf_icon').value, badge: $('#pf_badge').value, title: $('#pf_title').value, description: $('#pf_desc').value, sort_order: +$('#pf_sort').value || 0 };
  if (!body.title) return toast('Judul wajib diisi');
  if (id) await api.put('/portfolio/' + id, body); else await api.post('/portfolio', body);
  closeModal(); toast('Tersimpan ✓'); tabPortfolio();
}

// ============================================================
//  LANDSCAPE VIDEOS
// ============================================================
async function tabLandscape() {
  const items = await api.get('/landscape');
  $('#tabRoot').innerHTML = head('Video Landscape', 'Carousel video portofolio 16:9.', 'Tambah video', 'addLandscape') +
    list(items, it => itemRow({
      thumb: it.thumbnail_url || '', thumbClass: '',
      title: it.title, sub: it.description || it.video_url,
      onEdit: `editLandscape(${it.id})`, onDel: `delItem('landscape',${it.id},tabLandscape)`
    }), 'Belum ada video. Klik "Tambah video".');
  window._landscape = items;
  $('#addBtn').onclick = () => landscapeForm();
}
function addLandscape(){landscapeForm();}
function editLandscape(id){landscapeForm(window._landscape.find(x=>x.id===id));}
function landscapeForm(item = {}) {
  openModal(item.id ? 'Edit video' : 'Tambah video', `
    <div class="field"><label>Judul</label><input type="text" id="l_title" value="${esc(item.title||'')}" /></div>
    <div class="field"><label>Deskripsi</label><textarea id="l_desc">${esc(item.description||'')}</textarea></div>
    ${uploadField('l_video','Video (URL atau unggah)',item.video_url||'','video/*')}
    ${uploadField('l_thumb','Thumbnail (opsional)',item.thumbnail_url||'','image/*')}
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-red" onclick="saveLandscape(${item.id||0})">Simpan</button>
    </div>`);
}
async function saveLandscape(id) {
  const body = { title: $('#l_title').value, description: $('#l_desc').value, video_url: $('#l_video').value, thumbnail_url: $('#l_thumb').value };
  if (!body.title || !body.video_url) return toast('Judul dan video wajib diisi');
  if (id) await api.put('/landscape/' + id, body); else await api.post('/landscape', body);
  closeModal(); toast('Tersimpan ✓'); tabLandscape();
}

// ============================================================
//  REELS
// ============================================================
async function tabReels() {
  const items = await api.get('/reels');
  $('#tabRoot').innerHTML = head('Reels', 'Video vertikal 9:16.', 'Tambah reel', 'addReel') +
    list(items, it => itemRow({
      thumb: it.thumbnail_url || '', thumbClass: 'portrait',
      title: it.title, sub: it.video_url,
      onEdit: `editReel(${it.id})`, onDel: `delItem('reels',${it.id},tabReels)`
    }), 'Belum ada reels.');
  window._reels = items;
  $('#addBtn').onclick = () => reelForm();
}
function addReel(){reelForm();}
function editReel(id){reelForm(window._reels.find(x=>x.id===id));}
function reelForm(item = {}) {
  openModal(item.id ? 'Edit reel' : 'Tambah reel', `
    <div class="field"><label>Judul</label><input type="text" id="r_title" value="${esc(item.title||'')}" /></div>
    ${uploadField('r_video','Video vertikal',item.video_url||'','video/*')}
    ${uploadField('r_thumb','Thumbnail (opsional)',item.thumbnail_url||'','image/*')}
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-red" onclick="saveReel(${item.id||0})">Simpan</button>
    </div>`);
}
async function saveReel(id) {
  const body = { title: $('#r_title').value, video_url: $('#r_video').value, thumbnail_url: $('#r_thumb').value };
  if (!body.title || !body.video_url) return toast('Judul dan video wajib diisi');
  if (id) await api.put('/reels/' + id, body); else await api.post('/reels', body);
  closeModal(); toast('Tersimpan ✓'); tabReels();
}

// ============================================================
//  GALLERY
// ============================================================
async function tabGallery() {
  const items = await api.get('/gallery');
  $('#tabRoot').innerHTML = head('Galeri', 'Gambar grid 3×2 yang bisa di-slide. Tampil 6 per halaman.', 'Tambah gambar', 'addGallery') +
    list(items, it => itemRow({
      thumb: it.image_url || '', thumbClass: 'square',
      title: it.title || '(tanpa judul)', sub: it.image_url,
      onEdit: `editGallery(${it.id})`, onDel: `delItem('gallery',${it.id},tabGallery)`
    }), 'Belum ada gambar.');
  window._gallery = items;
  $('#addBtn').onclick = () => galleryForm();
}
function addGallery(){galleryForm();}
function editGallery(id){galleryForm(window._gallery.find(x=>x.id===id));}
function galleryForm(item = {}) {
  openModal(item.id ? 'Edit gambar' : 'Tambah gambar', `
    <div class="field"><label>Judul (opsional)</label><input type="text" id="g_title" value="${esc(item.title||'')}" /></div>
    ${uploadField('g_img','Gambar',item.image_url||'','image/*')}
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-red" onclick="saveGallery(${item.id||0})">Simpan</button>
    </div>`);
}
async function saveGallery(id) {
  const body = { title: $('#g_title').value, image_url: $('#g_img').value };
  if (!body.image_url) return toast('Gambar wajib diisi');
  if (id) await api.put('/gallery/' + id, body); else await api.post('/gallery', body);
  closeModal(); toast('Tersimpan ✓'); tabGallery();
}

// ============================================================
//  ARTICLES
// ============================================================
async function tabArticles() {
  const items = await api.get('/articles');
  $('#tabRoot').innerHTML = head('Artikel', 'Tulis, edit, dan publikasikan artikel.', 'Tulis artikel', 'addArticle') +
    list(items, it => `
      <div class="item">
        <img class="item-thumb" src="${esc(it.cover_url||'')}" onerror="this.style.opacity=.3" />
        <div class="item-info">
          <strong>${esc(it.title)} ${it.published ? '' : '<small style="color:var(--ash-dim)">(draf)</small>'}</strong>
          <small>${esc(it.tag||'')} · ${esc(it.excerpt||'')}</small>
        </div>
        <div class="item-actions">
          <button class="mini-btn" onclick="editArticle(${it.id})">Edit</button>
          <button class="mini-btn danger" onclick="delItem('articles',${it.id},tabArticles)">Hapus</button>
        </div>
      </div>`, 'Belum ada artikel.');
  window._articles = items;
  $('#addBtn').onclick = () => articleForm();
}
function addArticle(){articleForm();}
function editArticle(id){articleForm(window._articles.find(x=>x.id===id));}
function articleForm(item = {}) {
  openModal(item.id ? 'Edit artikel' : 'Tulis artikel', `
    <div class="field"><label>Judul</label><input type="text" id="a_title" value="${esc(item.title||'')}" /></div>
    <div class="field"><label>Tag / kategori</label><input type="text" id="a_tag" value="${esc(item.tag||'')}" placeholder="cth: Strategi" /></div>
    <div class="field"><label>Ringkasan (excerpt)</label><textarea id="a_excerpt">${esc(item.excerpt||'')}</textarea></div>
    <div class="field"><label>Isi artikel (pisahkan paragraf dengan enter)</label><textarea id="a_content" style="min-height:200px">${esc(item.content||'')}</textarea></div>
    ${uploadField('a_cover','Gambar sampul',item.cover_url||'','image/*')}
    <div class="checkbox-row"><input type="checkbox" id="a_pub" ${item.published===0?'':'checked'} /><label for="a_pub" style="margin:0">Publikasikan (tampilkan di situs)</label></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-red" onclick="saveArticle(${item.id||0})">Simpan</button>
    </div>`);
}
async function saveArticle(id) {
  const body = {
    title: $('#a_title').value, tag: $('#a_tag').value,
    excerpt: $('#a_excerpt').value, content: $('#a_content').value,
    cover_url: $('#a_cover').value, published: $('#a_pub').checked ? 1 : 0,
  };
  if (!body.title) return toast('Judul wajib diisi');
  if (id) await api.put('/articles/' + id, body); else await api.post('/articles', body);
  closeModal(); toast('Tersimpan ✓'); tabArticles();
}

// ============================================================
//  LEADS
// ============================================================
async function tabLeads() {
  const items = await api.get('/leads');
  $('#tabRoot').innerHTML = `
    <div class="page-head"><div><h1>Pesan Masuk</h1><p>Lead dari pop-up WhatsApp.</p></div></div>` +
    list(items, it => `
      <div class="item">
        <div class="item-info">
          <strong>${esc(it.name||'(tanpa nama)')}</strong>
          <small>${esc(it.message||'')}</small>
          <small style="color:var(--ash-dim)">${new Date(it.created_at).toLocaleString('id-ID')}</small>
        </div>
        <div class="item-actions">
          <button class="mini-btn danger" onclick="delItem('leads',${it.id},tabLeads)">Hapus</button>
        </div>
      </div>`, 'Belum ada pesan masuk.');
}

// ── Shared renderers ──
function head(title, sub, btnLabel, addFn) {
  return `<div class="page-head"><div><h1>${title}</h1><p>${sub}</p></div>
    <button class="btn-red" id="addBtn">+ ${btnLabel}</button></div>`;
}
function list(items, rowFn, emptyMsg) {
  if (!items.length) return `<div class="empty">${emptyMsg}</div>`;
  return `<div class="items">${items.map(rowFn).join('')}</div>`;
}
function itemRow({ thumb, thumbClass, title, sub, onEdit, onDel }) {
  return `<div class="item">
    <img class="item-thumb ${thumbClass}" src="${esc(thumb)}" onerror="this.style.opacity=.25" />
    <div class="item-info"><strong>${esc(title)}</strong><small>${esc(sub||'')}</small></div>
    <div class="item-actions">
      <button class="mini-btn" onclick="${onEdit}">Edit</button>
      <button class="mini-btn danger" onclick="${onDel}">Hapus</button>
    </div></div>`;
}
function iconRow({ icon, title, sub, onEdit, onDel }) {
  return `<div class="item">
    <div class="item-thumb icon-thumb">${esc(icon || '✨')}</div>
    <div class="item-info"><strong>${esc(title)}</strong><small>${esc(sub||'')}</small></div>
    <div class="item-actions">
      <button class="mini-btn" onclick="${onEdit}">Edit</button>
      <button class="mini-btn danger" onclick="${onDel}">Hapus</button>
    </div></div>`;
}
async function delItem(table, id, reload) {
  if (!confirm('Yakin hapus item ini?')) return;
  await api.del('/' + table + '/' + id);
  toast('Dihapus');
  reload();
}
