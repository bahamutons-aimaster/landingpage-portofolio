const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'portfolio.db');
const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── Schema ──
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );

  -- Pengaturan situs (key-value) untuk hero, kontak, dll.
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  -- Carousel video landscape
  CREATE TABLE IF NOT EXISTS landscape_videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    video_url TEXT NOT NULL,
    thumbnail_url TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  -- Video reels (portrait)
  CREATE TABLE IF NOT EXISTS reels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    video_url TEXT NOT NULL,
    thumbnail_url TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  -- Grid gambar portofolio
  CREATE TABLE IF NOT EXISTS gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    image_url TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  -- Artikel / blog
  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    excerpt TEXT,
    content TEXT,
    cover_url TEXT,
    tag TEXT,
    published INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  -- Pesan masuk dari pop-up WhatsApp (log lead)
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    phone TEXT,
    message TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  -- Marquee/ticker berjalan di bawah nav
  CREATE TABLE IF NOT EXISTS marquee_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    icon TEXT,
    text TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0
  );

  -- Pain points (masalah yang dialami calon klien)
  CREATE TABLE IF NOT EXISTS pain_points (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    icon TEXT,
    title TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0
  );

  -- Layanan / solusi yang ditawarkan
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    icon TEXT,
    title TEXT NOT NULL,
    description TEXT,
    highlighted INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0
  );

  -- Paket harga
  CREATE TABLE IF NOT EXISTS pricing_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    badge TEXT,
    name TEXT NOT NULL,
    price TEXT,
    period TEXT,
    original_price TEXT,
    discount_note TEXT,
    features TEXT,
    cta_text TEXT,
    ribbon_text TEXT,
    footnote TEXT,
    highlighted INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0
  );

  -- Langkah proses kerja
  CREATE TABLE IF NOT EXISTS process_steps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    icon TEXT,
    title TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0
  );

  -- Portofolio (carousel hasil/showcase)
  CREATE TABLE IF NOT EXISTS portfolio_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    image_url TEXT,
    icon TEXT,
    badge TEXT,
    title TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0
  );

  -- Slide hero (carousel header)
  CREATE TABLE IF NOT EXISTS hero_slides (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kicker TEXT,
    title_pre TEXT,
    title_highlight TEXT,
    title_post TEXT,
    subtitle TEXT,
    cta_primary_icon TEXT,
    cta_primary TEXT,
    cta_secondary TEXT,
    urgency TEXT,
    badge_label TEXT,
    stat_value TEXT,
    stat_label TEXT,
    image_url TEXT,
    sort_order INTEGER DEFAULT 0
  );

  -- FAQ (accordion)
  CREATE TABLE IF NOT EXISTS faqs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer TEXT,
    sort_order INTEGER DEFAULT 0
  );
`);

module.exports = db;
