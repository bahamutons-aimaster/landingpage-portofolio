const express = require('express');
const db = require('../db');
const router = express.Router();

// Helper: ambil semua settings sebagai objek
function getSettings() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  return Object.fromEntries(rows.map(r => [r.key, r.value]));
}

// Semua data yang dibutuhkan landing page dalam satu panggilan
router.get('/site', (req, res) => {
  res.json({
    settings: getSettings(),
    heroSlides: db.prepare('SELECT * FROM hero_slides ORDER BY sort_order, id').all(),
    marquee: db.prepare('SELECT * FROM marquee_items ORDER BY sort_order, id').all(),
    painPoints: db.prepare('SELECT * FROM pain_points ORDER BY sort_order, id').all(),
    services: db.prepare('SELECT * FROM services ORDER BY sort_order, id').all(),
    pricingPlans: db.prepare('SELECT * FROM pricing_plans ORDER BY sort_order, id').all(),
    processSteps: db.prepare('SELECT * FROM process_steps ORDER BY sort_order, id').all(),
    portfolioItems: db.prepare('SELECT * FROM portfolio_items ORDER BY sort_order, id').all(),
    faqs: db.prepare('SELECT * FROM faqs ORDER BY sort_order, id').all(),
    landscapeVideos: db.prepare('SELECT * FROM landscape_videos ORDER BY sort_order, id').all(),
    reels: db.prepare('SELECT * FROM reels ORDER BY sort_order, id').all(),
    gallery: db.prepare('SELECT * FROM gallery ORDER BY sort_order, id').all(),
    articles: db.prepare('SELECT id, title, slug, excerpt, cover_url, tag, created_at FROM articles WHERE published = 1 ORDER BY created_at DESC').all(),
  });
});

// Detail satu artikel
router.get('/articles/:slug', (req, res) => {
  const article = db.prepare('SELECT * FROM articles WHERE slug = ? AND published = 1').get(req.params.slug);
  if (!article) return res.status(404).json({ error: 'Artikel tidak ditemukan' });
  res.json(article);
});

// Simpan lead dari pop-up WhatsApp + kembalikan link wa.me
router.post('/lead', (req, res) => {
  const { name, phone, message } = req.body;
  db.prepare('INSERT INTO leads (name, phone, message) VALUES (?,?,?)')
    .run(name || '', phone || '', message || '');

  const settings = getSettings();
  const wa = settings.whatsapp_number || '6281234567890';
  const text = encodeURIComponent(
    `Halo, saya ${name || 'calon klien'}.\n${message || ''}`.trim()
  );
  res.json({ ok: true, waLink: `https://wa.me/${wa}?text=${text}` });
});

module.exports = router;
