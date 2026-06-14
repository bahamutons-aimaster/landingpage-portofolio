require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./index');

console.log('🌱 Menanam data awal...');

// ── Admin user ──
const username = process.env.ADMIN_USERNAME || 'admin';
const password = process.env.ADMIN_PASSWORD || 'admin123';
const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
if (!existingUser) {
  const hash = bcrypt.hashSync(password, 10);
  db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run(username, hash);
  console.log(`✓ Admin dibuat → user: ${username} / pass: ${password}`);
} else {
  console.log('✓ Admin sudah ada, dilewati.');
}

// ── Settings default ──
const settings = {
  // Brand & nav
  site_name: 'rezkixii',
  brand_name: 'rezki',
  brand_accent: 'xii',
  brand_tagline: 'creative strategist',
  nav_cta_icon: '💬',
  nav_cta_text: 'Coba Gratis 2 Minggu',

  // Hero
  hero_kicker: 'CREATIVE STRATEGIST • SOCIAL MEDIA & DIGITAL GROWTH',
  hero_title_pre: 'Berhenti Cuma ',
  hero_title_highlight: 'Posting.',
  hero_title_post: 'Mulai Bertumbuh.',
  hero_subtitle: 'Video konten, strategi social media, visual desain & digital ads — dirancang khusus buat UMKM & coffee shop yang siap naik kelas dan nambah omzet.',
  hero_cta_primary_icon: '🚀',
  hero_cta_primary: 'Klaim Free Trial Sekarang',
  hero_cta_secondary: 'Lihat Paket & Harga',
  hero_urgency: 'Hanya 5 slot free trial tersisa bulan ini.',
  hero_badge_label: '50+ Brand',
  hero_stat_value: '+212%',
  hero_stat_label: 'Rata-rata kenaikan reach',

  // Pain points
  pain_eyebrow: 'PAIN POINT',
  pain_title_pre: 'Kontenmu rajin tapi ',
  pain_title_highlight: 'sepi?',
  pain_title_post: ' Bukan kamu doang.',
  pain_subtitle: 'Banyak owner UMKM ngerasa hal yang sama. Masalahnya bukan rajin atau nggak — tapi strategi.',

  // Solutions / services
  solution_eyebrow: 'SOLUSI KAMI',
  solution_title_pre: 'Satu Tim, ',
  solution_title_highlight: 'Semua Kebutuhan',
  solution_title_post: ' Digital-mu',
  solution_subtitle: 'Bukan sekadar buat konten. Kami bangun ekosistem digital yang kerja untuk bisnismu 24/7.',

  // Pricing
  pricing_eyebrow: 'HARGA & PAKET',
  pricing_title_pre: 'Pilih Cara Bisnismu ',
  pricing_title_highlight: 'Bertumbuh',
  pricing_title_post: '',
  pricing_subtitle: 'Mulai gratis, scale sesuka hati. Tanpa kontrak panjang, tanpa risiko.',
  pricing_note_1: '🔒 Coba 2 minggu gratis · Bisa berhenti kapan saja · Tanpa kontrak panjang',
  pricing_note_2: '⚠️ Harga promo bisa berubah sewaktu-waktu — kunci sekarang.',

  // Process
  process_eyebrow: 'CARA KERJA',
  process_title_pre: 'Simpel, Terukur, ',
  process_title_highlight: 'Hasilnya Nyata',
  process_title_post: '',
  process_subtitle: '4 langkah dari nol ke brand yang dikenal pelanggan.',

  // Portfolio carousel
  portfolio_eyebrow: 'PORTOFOLIO',
  portfolio_title_pre: 'Hasil yang ',
  portfolio_title_highlight: 'Berbicara',
  portfolio_title_post: ' Sendiri',
  portfolio_subtitle: 'Bukan janji-janji. Ini hasil nyata klien kami — angka, reach, dan omzet yang naik.',

  // FAQ
  faq_eyebrow: 'FAQ',
  faq_title_pre: 'Pertanyaan yang ',
  faq_title_highlight: 'Sering Ditanya',
  faq_title_post: '',
  faq_subtitle: '',

  // Final CTA (banner merah sebelum footer)
  cta_title_pre: 'Slot Terbatas. ',
  cta_title_highlight: '',
  cta_title_post: 'Pelangganmu Nggak Nunggu.',
  cta_subtitle: 'Kompetitormu sudah mulai memperebutkan perhatian pelanggan yang sama. Setiap hari yang kamu tunda = omzet yang hilang.',
  cta_button_icon: '🚀',
  cta_button_text: 'Klaim Free Trial 2 Minggu — Gratis',
  cta_note: '🔒 Tanpa risiko · Tanpa komitmen · Tanpa kartu kredit',

  // Footer
  footer_description: 'Creative Strategist spesialis UMKM & coffee shop. Kami bantu brand kamu tumbuh lewat konten strategis, visual premium, dan iklan yang menghasilkan.',
  footer_services_title: 'Layanan',
  footer_services: 'Video Konten\nStrategi Social Media\nVisual Desain\nDigital Ads',
  footer_contact_title: 'Kontak',
  footer_location: 'Indonesia',
  footer_made_with: 'Made with ♥ for UMKM Indonesia',
  tiktok_url: 'https://tiktok.com/',

  // Section lama (Video Karya, Reels, Galeri, Artikel)
  video_eyebrow: 'VIDEO KARYA',
  video_title: 'Karya video pilihan',
  video_subtitle: 'Produksi video yang pernah kami kerjakan. Geser untuk menjelajah.',
  reels_eyebrow: 'KONTEN PENDEK',
  reels_title: 'Reels & konten vertikal',
  reels_subtitle: 'Konten cepat yang dirancang untuk menghentikan jempol dan membangun momentum.',
  gallery_eyebrow: 'GALERI',
  gallery_title: 'Visual & desain',
  gallery_subtitle: 'Cuplikan karya statis — geser antar halaman untuk melihat lebih banyak.',
  articles_eyebrow: 'WAWASAN',
  articles_title: 'Artikel & catatan',
  articles_subtitle: 'Pemikiran tentang strategi, konten, dan pertumbuhan brand.',

  // Kontak & WhatsApp
  contact_email: 'halo@rezkixii.com',
  whatsapp_number: process.env.WHATSAPP_NUMBER || '6281234567890',
  whatsapp_greeting: 'Halo! 👋 Ada yang bisa saya bantu soal proyek Anda?',
  instagram_url: 'https://instagram.com/',
  linkedin_url: 'https://linkedin.com/',
};
const upsertSetting = db.prepare(
  'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO NOTHING'
);
for (const [k, v] of Object.entries(settings)) upsertSetting.run(k, v);
console.log('✓ Settings default ditanam.');

// ── Marquee / ticker ──
const countMarquee = db.prepare('SELECT COUNT(*) c FROM marquee_items').get().c;
if (countMarquee === 0) {
  const insM = db.prepare('INSERT INTO marquee_items (icon, text, sort_order) VALUES (?,?,?)');
  [
    ['🎬', 'KONTEN DIPRODUKSI'],
    ['🎯', 'RATA-RATA +180% ENGAGEMENT'],
    ['💰', 'ROAS IKLAN TERUKUR'],
    ['', 'KLIEN A'],
    ['', 'KLIEN B'],
    ['', 'KLIEN C'],
    ['', 'KLIEN D'],
    ['☕', 'COFFEE SHOP LOKAL'],
    ['🏢', 'UMKM'],
  ].forEach(([icon, text], i) => insM.run(icon, text, i + 1));
  console.log('✓ Marquee contoh ditambahkan.');
}

// ── Pain points ──
const countPain = db.prepare('SELECT COUNT(*) c FROM pain_points').get().c;
if (countPain === 0) {
  const insP = db.prepare('INSERT INTO pain_points (icon, title, description, sort_order) VALUES (?,?,?,?)');
  insP.run('😵', 'Posting tiap hari, engagement gitu-gitu aja', 'Sudah capek-capek buat konten, tapi like, comment, follower baru nggak bergerak. Konten tanpa strategi = kerja sia-sia.', 1);
  insP.run('🔥', 'Budget iklan habis, hasil nol', 'Sudah bayar boost post, tapi yang datang bukan target market — atau malah nggak ada yang datang sama sekali. Uang kebakar.', 2);
  insP.run('🎨', 'Visual brand nggak konsisten & kurang "mahal"', 'Feed-mu terlihat asal-asalan, nggak ada benang merahnya. Calon pelanggan scroll dan lanjut — karena kesan pertama itu segalanya.', 3);
  insP.run('⏰', 'Nggak ada waktu mikirin strategi', 'Kamu sibuk operasional, produksi, dan servis. Strategi konten selalu di-skip. Sementara kompetitormu udah mulai memperebutkan perhatian pelanggan yang sama.', 4);
  console.log('✓ Pain points contoh ditambahkan.');
}

// ── Services ──
const countServices = db.prepare('SELECT COUNT(*) c FROM services').get().c;
if (countServices === 0) {
  const insS = db.prepare('INSERT INTO services (icon, title, description, highlighted, sort_order) VALUES (?,?,?,?,?)');
  insS.run('🎬', 'Video Konten', 'Video pendek yang scroll-stopping — bukan asal jadi, tapi dirancang untuk bikin orang berhenti, nonton sampai habis, dan langsung DM.', 0, 1);
  insS.run('📊', 'Strategi Social Media', 'Blueprint konten bulanan, jadwal posting optimal, caption yang convert — sehingga setiap postingan punya tujuan yang jelas.', 0, 2);
  insS.run('✨', 'Visual Desain', 'Feed konsisten, feed guide, template Canva/Figma, dan desain yang bikin brand kamu kelihatan 10x lebih profesional dan premium.', 1, 3);
  insS.run('🎯', 'Digital Ads', 'Meta Ads & TikTok Ads yang tertarget, teroptimasi, dengan laporan jelas — bukan bakar uang, tapi investasi dengan ROAS terukur.', 0, 4);
  console.log('✓ Layanan contoh ditambahkan.');
}

// ── Pricing plans ──
const countPricing = db.prepare('SELECT COUNT(*) c FROM pricing_plans').get().c;
if (countPricing === 0) {
  const insPr = db.prepare(`INSERT INTO pricing_plans
    (badge, name, price, period, original_price, discount_note, features, cta_text, ribbon_text, footnote, highlighted, sort_order)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);

  insPr.run(
    'COBA DULU', 'Free Trial', 'Rp0', '/ 2 Minggu', '', 'Tanpa risiko · Tanpa komitmen',
    '15 konten siap pakai (caption + visual)\nBasic strategi social media 2 minggu\nAudit akun sosial media gratis\n1 konsultasi via WhatsApp\nNggak perlu kartu kredit',
    'Mulai Gratis →', '', '⚡ Slot terbatas tiap bulan', 0, 1
  );
  insPr.run(
    'KONSISTEN TUMBUH', 'Starter', 'Rp2.000.000', '/ bulan', 'Rp6.000.000 / 3 bulan', '🎉 Ambil 3 bulan → Rp5.700.000 (hemat Rp300.000)',
    '20 konten per bulan (caption + visual)\nStrategi konten bulanan\nFeed guide & brand template\nJadwal posting terencana\nLaporan bulanan sederhana\nSupport via WhatsApp',
    'Pilih Starter →', '', '', 0, 2
  );
  insPr.run(
    'ALL-IN GROWTH', 'Business', 'Rp3.200.000', '/ bulan', '', 'Recommended untuk scale-up cepat',
    'Semua benefit Starter, plus:\nVideo konten storytelling premium\n5 motion graphic content / bulan\nMeta Ads / TikTok Ads management\nFree budget iklan Rp100.000\nFull strategy deck bulanan\nReport & analitik mendalam\nPriority support 7 hari',
    'Naik Kelas Sekarang 🚀', '⭐ PALING POPULER · BEST VALUE', '', 1, 3
  );
  console.log('✓ Paket harga contoh ditambahkan.');
}

// ── Process steps ──
const countProcess = db.prepare('SELECT COUNT(*) c FROM process_steps').get().c;
if (countProcess === 0) {
  const insPs = db.prepare('INSERT INTO process_steps (icon, title, description, sort_order) VALUES (?,?,?,?)');
  insPs.run('🔍', 'Audit & Strategi', 'Kami bedah akun sosial-mu dari nol — audiens, kompetitor, posisi brand — lalu bikin strategi yang spesifik buat kamu.', 1);
  insPs.run('🎬', 'Produksi Konten', 'Tim kami eksekusi semua konten — video, desain grafis, caption, motion graphic — sesuai strategi dan tone brand kamu.', 2);
  insPs.run('🎯', 'Eksekusi & Iklan', 'Jadwal posting dikelola, iklan dioptimasi harian, dan engagement aktif dijaga — kamu fokus operasional, kami urus digital.', 3);
  insPs.run('📈', 'Report & Scale', 'Laporan mingguan dan bulanan yang mudah dipahami. Apa yang berhasil di-scale, yang kurang oke langsung direvisi.', 4);
  console.log('✓ Proses kerja contoh ditambahkan.');
}

// ── Portfolio carousel ──
const countPortfolio = db.prepare('SELECT COUNT(*) c FROM portfolio_items').get().c;
if (countPortfolio === 0) {
  const insPf = db.prepare('INSERT INTO portfolio_items (image_url, icon, badge, title, description, sort_order) VALUES (?,?,?,?,?,?)');
  insPf.run('', '✨', '+380% Engagement', 'Bakery — Rebranding Visual', 'Feed baru, brand baru, pelanggan baru', 1);
  insPf.run('', '📊', 'x2 Omzet', 'Minuman Kekinian — Full Strategy', 'Strategi konten + iklan, omzet 2x lipat dalam 60 hari', 2);
  insPf.run('', '🏆', '10k Follower', 'Toko Online — Growth Sprint', '0 ke 10.000 follower organik, 90 hari', 3);
  console.log('✓ Portofolio contoh ditambahkan.');
}

// ── Hero slides ──
const countHero = db.prepare('SELECT COUNT(*) c FROM hero_slides').get().c;
if (countHero === 0) {
  const insH = db.prepare(`INSERT INTO hero_slides
    (kicker, title_pre, title_highlight, title_post, subtitle, cta_primary_icon, cta_primary, cta_secondary, urgency, badge_label, stat_value, stat_label, image_url, sort_order)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  insH.run(
    'CREATIVE STRATEGIST • SOCIAL MEDIA & DIGITAL GROWTH',
    'Berhenti Cuma ', 'Posting.', 'Mulai Bertumbuh.',
    'Video konten, strategi social media, visual desain & digital ads — dirancang khusus buat UMKM & coffee shop yang siap naik kelas dan nambah omzet.',
    '🚀', 'Klaim Free Trial Sekarang', 'Lihat Paket & Harga',
    '5 slot free trial tersisa bulan ini.', '50+ Brand', '+212%', 'Rata-rata kenaikan reach',
    '/img/hero-illustration.svg', 1
  );
  insH.run(
  'KONTEN YANG MENJUAL, BUKAN SEKADAR RAMAI',
  'Konten Sepi? ', 'Bukan Salahmu.', 'Tapi Strateginya.',
  'Kami ubah feed yang gitu-gitu aja jadi mesin yang menarik perhatian, membangun kepercayaan, dan mendatangkan pelanggan baru tiap minggu.',
  '🎯', 'Mulai Free Trial', 'Lihat Cara Kerja',
  'Konsultasi awal gratis, tanpa kartu kredit.',
  '180% Avg',
  'Kenaikan engagement',
  '',
  '/img/hero-illustration.svg', 2
  );
  insH.run(
    'COFFEE SHOP & UMKM LOKAL NAIK KELAS',
    'Dari Warung Lokal ', 'Jadi Brand', ' yang Diingat.',
    'Visual premium, strategi konten matang, dan iklan terukur — semua dalam satu tim yang fokus bikin bisnismu tumbuh.',
    '☕', 'Coba Gratis Sekarang', 'Lihat Portofolio',
    'Slot terbatas tiap bulan — amankan sekarang.', '50+ Brand', '+212%', 'Rata-rata kenaikan reach', '/img/hero-illustration.svg', 3
  );
  console.log('✓ Hero slides contoh ditambahkan.');
}

// ── FAQ ──
const countFaq = db.prepare('SELECT COUNT(*) c FROM faqs').get().c;
if (countFaq === 0) {
  const insF = db.prepare('INSERT INTO faqs (question, answer, sort_order) VALUES (?,?,?)');
  insF.run('Cocok untuk usaha kecil atau baru mulai?', 'Sangat cocok. Justru paket kami dirancang khusus buat UMKM dan coffee shop yang baru mulai membangun kehadiran digital. Mulai dari Free Trial 2 minggu tanpa risiko, lalu naik kelas saat kamu siap.', 1);
  insF.run('Apa bedanya paket Starter dan Business?', 'Starter fokus pada produksi konten konsisten + strategi bulanan (cocok untuk membangun fondasi). Business mencakup semua benefit Starter plus video storytelling premium, motion graphic, manajemen iklan Meta/TikTok, dan laporan analitik mendalam — untuk kamu yang siap scale cepat.', 2);
  insF.run('Free trial beneran gratis? Ada hidden fee?', 'Beneran gratis, tanpa hidden fee dan tanpa perlu kartu kredit. Kamu dapat 15 konten siap pakai, audit akun, dan 1 konsultasi via WhatsApp selama 2 minggu. Tidak ada kewajiban lanjut setelahnya.', 3);
  insF.run('Berapa lama sampai bisa lihat hasil nyata?', 'Umumnya engagement mulai naik di 2–4 minggu pertama karena konten jadi lebih terarah. Untuk hasil omzet dan pertumbuhan follower yang signifikan, biasanya terlihat di 60–90 hari dengan strategi yang konsisten.', 4);
  insF.run('Bisa berhenti kapan saja?', 'Bisa. Tidak ada kontrak panjang yang mengikat. Kamu bebas berhenti, upgrade, atau downgrade paket kapan saja sesuai kebutuhan bisnismu.', 5);
  console.log('✓ FAQ contoh ditambahkan.');
}

// ── Konten lama: video landscape, reels, gallery, articles ──
const countLandscape = db.prepare('SELECT COUNT(*) c FROM landscape_videos').get().c;
if (countLandscape === 0) {
  const insL = db.prepare('INSERT INTO landscape_videos (title, description, video_url, thumbnail_url, sort_order) VALUES (?,?,?,?,?)');
  insL.run('Kampanye Brand Awareness — Kopi Nusantara', 'Video hero untuk peluncuran produk, 1.2 juta views organik.', 'https://www.w3schools.com/html/mov_bbb.mp4', '', 1);
  insL.run('TVC Digital — Fintech Lokal', 'Konsep, storyboard, hingga eksekusi produksi.', 'https://www.w3schools.com/html/movie.mp4', '', 2);
  insL.run('Company Profile — Manufaktur', 'Profil korporat sinematik untuk investor.', 'https://www.w3schools.com/html/mov_bbb.mp4', '', 3);
  console.log('✓ Video landscape contoh ditambahkan.');
}

const countReels = db.prepare('SELECT COUNT(*) c FROM reels').get().c;
if (countReels === 0) {
  const insR = db.prepare('INSERT INTO reels (title, video_url, thumbnail_url, sort_order) VALUES (?,?,?,?)');
  for (let i = 1; i <= 5; i++) {
    insR.run(`Reels Portofolio #${i}`, 'https://www.w3schools.com/html/mov_bbb.mp4', '', i);
  }
  console.log('✓ Reels contoh ditambahkan.');
}

const countGallery = db.prepare('SELECT COUNT(*) c FROM gallery').get().c;
if (countGallery === 0) {
  const insG = db.prepare('INSERT INTO gallery (title, image_url, sort_order) VALUES (?,?,?)');
  const colors = ['fde8ea','f7c6cb','fde8ea','f3b6bd','fde8ea','f7c6cb','f3b6bd','fde8ea','f7c6cb','f3b6bd','fde8ea','f7c6cb'];
  colors.forEach((c, i) => {
    insG.run(`Karya ${i + 1}`, `https://placehold.co/800x800/${c}/c81e2a?text=Karya+${i + 1}`, i + 1);
  });
  console.log('✓ Galeri contoh ditambahkan.');
}

const countArticles = db.prepare('SELECT COUNT(*) c FROM articles').get().c;
if (countArticles === 0) {
  const insA = db.prepare('INSERT INTO articles (title, slug, excerpt, content, cover_url, tag) VALUES (?,?,?,?,?,?)');
  insA.run(
    'Cara menyusun funnel konten yang benar-benar konversi',
    'funnel-konten-konversi',
    'Bukan soal banyak posting, tapi posting yang tepat di tahap yang tepat. Berikut kerangka 3 lapis yang kami pakai.',
    'Banyak brand memproduksi konten tanpa peta. Hasilnya ramai tapi tidak menjual.\n\nFunnel yang baik punya tiga lapis: kesadaran, pertimbangan, dan keputusan. Di tiap lapis, format dan pesan berbeda.\n\nLapis kesadaran fokus menarik perhatian — gunakan hook kuat dan distribusi luas. Lapis pertimbangan membangun kepercayaan lewat bukti dan edukasi. Lapis keputusan mendorong aksi dengan penawaran jelas.',
    'https://placehold.co/1200x630/fde8ea/c81e2a?text=Funnel+Konten', 'Strategi'
  );
  insA.run(
    'Anggaran iklan kecil? Begini cara memaksimalkannya',
    'anggaran-iklan-kecil-maksimal',
    'Budget terbatas bukan alasan hasil pas-pasan. Prioritas dan iterasi cepat adalah kuncinya.',
    'Dengan budget kecil, setiap eksperimen harus murah dan cepat dibaca.\n\nMulai dari audiens paling sempit yang paling mungkin membeli. Uji 2–3 variasi kreatif, matikan yang lemah dalam 48 jam, gandakan yang menang.\n\nJangan sebar tipis ke banyak platform. Kuasai satu kanal dulu sampai profitable, baru ekspansi.',
    'https://placehold.co/1200x630/f7c6cb/c81e2a?text=Anggaran+Iklan', 'Iklan'
  );
  insA.run(
    'Membangun brand voice yang konsisten di semua kanal',
    'brand-voice-konsisten',
    'Voice yang konsisten bikin brand mudah dikenali dan dipercaya. Ini cara mendefinisikannya.',
    'Brand voice adalah kepribadian brand dalam bentuk kata.\n\nMulai dengan tiga kata sifat inti. Tentukan apa yang brand katakan dan tidak katakan. Buat contoh do & don\'t yang konkret.\n\nDokumentasikan dalam panduan satu halaman supaya semua tim — internal maupun agensi — bicara dengan suara yang sama.',
    'https://placehold.co/1200x630/f3b6bd/c81e2a?text=Brand+Voice', 'Branding'
  );
  console.log('✓ Artikel contoh ditambahkan.');
}

console.log('✅ Seeding selesai.');
