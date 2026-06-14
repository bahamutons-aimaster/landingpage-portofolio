require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');

const authRoutes = require('./routes/auth');
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API
app.use('/api/auth', authRoutes);
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

// Static
app.use(express.static(path.join(__dirname, 'public')));

// Halaman artikel (SEO-friendly route, di-handle client-side)
app.get('/artikel/:slug', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'article.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server jalan di http://localhost:${PORT}`);
  console.log(`   Landing page  → http://localhost:${PORT}`);
  console.log(`   Admin panel   → http://localhost:${PORT}/admin\n`);
});
