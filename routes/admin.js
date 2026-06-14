const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');
const { requireAuth } = require('./auth-middleware');

const router = express.Router();
router.use(requireAuth); // semua route admin butuh login

// ── Upload (gambar & video) ──
const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    cb(null, `${Date.now()}-${safe}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200MB untuk video
  fileFilter: (req, file, cb) => {
    if (/image\/|video\//.test(file.mimetype)) cb(null, true);
    else cb(new Error('Hanya file gambar atau video yang diizinkan'));
  },
});

router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Tidak ada file' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

// ── Settings ──
router.get('/settings', (req, res) => {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  res.json(Object.fromEntries(rows.map(r => [r.key, r.value])));
});
router.put('/settings', (req, res) => {
  const stmt = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );
  const tx = db.transaction((obj) => {
    for (const [k, v] of Object.entries(obj)) stmt.run(k, String(v ?? ''));
  });
  tx(req.body);
  res.json({ ok: true });
});

// ── Factory CRUD generik untuk tabel berurutan ──
function crud(table, fields) {
  const r = express.Router();

  r.get('/', (req, res) => {
    res.json(db.prepare(`SELECT * FROM ${table} ORDER BY sort_order, id`).all());
  });

  r.post('/', (req, res) => {
    const cols = fields.filter(f => f in req.body);
    const placeholders = cols.map(() => '?').join(',');
    const vals = cols.map(f => req.body[f]);
    const info = db.prepare(
      `INSERT INTO ${table} (${cols.join(',')}) VALUES (${placeholders})`
    ).run(...vals);
    res.json({ id: info.lastInsertRowid });
  });

  r.put('/:id', (req, res) => {
    const cols = fields.filter(f => f in req.body);
    if (!cols.length) return res.json({ ok: true });
    const setClause = cols.map(f => `${f} = ?`).join(', ');
    const vals = cols.map(f => req.body[f]);
    db.prepare(`UPDATE ${table} SET ${setClause} WHERE id = ?`).run(...vals, req.params.id);
    res.json({ ok: true });
  });

  r.delete('/:id', (req, res) => {
    db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(req.params.id);
    res.json({ ok: true });
  });

  // Reorder: terima array [{id, sort_order}]
  r.post('/reorder', (req, res) => {
    const stmt = db.prepare(`UPDATE ${table} SET sort_order = ? WHERE id = ?`);
    const tx = db.transaction((items) => {
      items.forEach(it => stmt.run(it.sort_order, it.id));
    });
    tx(req.body.items || []);
    res.json({ ok: true });
  });

  return r;
}

router.use('/landscape', crud('landscape_videos', ['title', 'description', 'video_url', 'thumbnail_url', 'sort_order']));
router.use('/reels', crud('reels', ['title', 'video_url', 'thumbnail_url', 'sort_order']));
router.use('/gallery', crud('gallery', ['title', 'image_url', 'sort_order']));
router.use('/marquee', crud('marquee_items', ['icon', 'text', 'sort_order']));
router.use('/pain-points', crud('pain_points', ['icon', 'title', 'description', 'sort_order']));
router.use('/services', crud('services', ['icon', 'title', 'description', 'highlighted', 'sort_order']));
router.use('/pricing', crud('pricing_plans', ['badge', 'name', 'price', 'period', 'original_price', 'discount_note', 'features', 'cta_text', 'ribbon_text', 'footnote', 'highlighted', 'sort_order']));
router.use('/process-steps', crud('process_steps', ['icon', 'title', 'description', 'sort_order']));
router.use('/portfolio', crud('portfolio_items', ['image_url', 'icon', 'badge', 'title', 'description', 'sort_order']));
router.use('/hero-slides', crud('hero_slides', ['kicker', 'title_pre', 'title_highlight', 'title_post', 'subtitle', 'cta_primary_icon', 'cta_primary', 'cta_secondary', 'urgency', 'badge_label', 'stat_value', 'stat_label', 'image_url', 'sort_order']));
router.use('/faqs', crud('faqs', ['question', 'answer', 'sort_order']));

// ── Artikel (CRUD khusus karena ada slug + updated_at) ──
function slugify(s) {
  return s.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

router.get('/articles', (req, res) => {
  res.json(db.prepare('SELECT * FROM articles ORDER BY created_at DESC').all());
});

router.post('/articles', (req, res) => {
  const { title, excerpt, content, cover_url, tag, published } = req.body;
  let slug = slugify(title || 'artikel');
  // pastikan unik
  let base = slug, n = 1;
  while (db.prepare('SELECT id FROM articles WHERE slug = ?').get(slug)) {
    slug = `${base}-${n++}`;
  }
  const info = db.prepare(
    'INSERT INTO articles (title, slug, excerpt, content, cover_url, tag, published) VALUES (?,?,?,?,?,?,?)'
  ).run(title, slug, excerpt || '', content || '', cover_url || '', tag || '', published ? 1 : 0);
  res.json({ id: info.lastInsertRowid, slug });
});

router.put('/articles/:id', (req, res) => {
  const { title, excerpt, content, cover_url, tag, published } = req.body;
  db.prepare(
    `UPDATE articles SET title=?, excerpt=?, content=?, cover_url=?, tag=?, published=?, updated_at=datetime('now') WHERE id=?`
  ).run(title, excerpt || '', content || '', cover_url || '', tag || '', published ? 1 : 0, req.params.id);
  res.json({ ok: true });
});

router.delete('/articles/:id', (req, res) => {
  db.prepare('DELETE FROM articles WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── Leads (lihat & hapus) ──
router.get('/leads', (req, res) => {
  res.json(db.prepare('SELECT * FROM leads ORDER BY created_at DESC').all());
});
router.delete('/leads/:id', (req, res) => {
  db.prepare('DELETE FROM leads WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
