# REZKIXII — Landing Page Portofolio + Admin Panel

Landing page portofolio interaktif (tema merah & hitam) dengan backend Node.js + SQLite dan admin panel untuk mengelola semua konten.

## Fitur

- **Hero** dengan statistik & sorotan merah animatif
- **Pop-up WhatsApp** (floating + chat box mini) yang menyimpan lead ke database dan membuka `wa.me`
- **Carousel video landscape** (16:9) yang bisa di-scroll
- **Section Reels** video vertikal (9:16)
- **Galeri grid 3×2** yang bisa di-slide antar halaman
- **Artikel** dengan halaman detail sendiri (`/artikel/:slug`)
- **Admin panel** (`/admin`) dengan login untuk kelola semua konten + upload gambar/video
- Semua teks (hero, statistik, kontak) bisa diedit dari admin

## Cara menjalankan

```bash
# 1. Install dependencies
npm install

# 2. (Penting) Edit file .env — ganti JWT_SECRET, password admin, dan nomor WhatsApp
nano .env

# 3. Isi data awal + buat akun admin
npm run seed

# 4. Jalankan server
npm start
```

Buka:
- Landing page → http://localhost:3000
- Admin panel → http://localhost:3000/admin

## Login admin default

Diatur di `.env` (default: `admin` / `admin123`). **Ganti sebelum dipakai online.**

## Cara update konten

Semua lewat **admin panel**:
- **Pengaturan** — teks hero, statistik, nomor WhatsApp, sosial media
- **Video Landscape / Reels / Galeri** — tambah/edit/hapus, bisa pakai URL atau unggah file langsung
- **Artikel** — tulis, edit, simpan sebagai draf atau publikasikan
- **Pesan Masuk** — lihat lead dari pop-up WhatsApp

File yang diunggah tersimpan di `public/uploads/`.

## Struktur

```
portfolio/
├── server.js              # Entry point Express
├── .env                   # Konfigurasi (JANGAN commit ke git)
├── db/
│   ├── index.js           # Schema & koneksi SQLite
│   └── seed.js            # Data awal + akun admin
├── routes/
│   ├── auth.js            # Login/logout JWT
│   ├── public.js          # API publik (data situs, lead)
│   └── admin.js           # CRUD + upload (butuh login)
└── public/
    ├── index.html         # Landing page
    ├── article.html       # Halaman artikel
    ├── css/style.css
    ├── js/app.js
    └── admin/             # Admin panel (HTML/CSS/JS)
```

## Deploy

Cocok untuk VPS (Railway, Render, Fly.io, atau VPS biasa dengan PM2). SQLite menyimpan data di file `db/portfolio.db` — pastikan folder ini persistent. Untuk upload file yang persistent di platform serverless, gunakan storage eksternal (S3, Cloudinary).

## Catatan keamanan

- Selalu ganti `JWT_SECRET` dan password admin di `.env`
- Di production, jalankan di belakang HTTPS (reverse proxy nginx/caddy)
- Cookie auth pakai `httpOnly` + `sameSite=lax`
