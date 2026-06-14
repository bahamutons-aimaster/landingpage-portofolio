// ============================================================
//  REZKIXII — Frontend logic
// ============================================================
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

let SITE = null;

// ── Boot ──
document.addEventListener('DOMContentLoaded', async () => {
  $('#year').textContent = new Date().getFullYear();
  setupNav();
  setupWhatsApp();
  setupLightbox();
  setupRipple();
  await loadSite();
  setupReveal();
});

// ── Fetch semua data ──
async function loadSite() {
  try {
    const res = await fetch('/api/site');
    SITE = await res.json();
    bindSettings(SITE.settings);
    renderHeroSlider(SITE.heroSlides, SITE.settings);
    renderMarquee(SITE.marquee);
    renderPainPoints(SITE.painPoints);
    renderServices(SITE.services);
    renderPricing(SITE.pricingPlans);
    renderProcessSteps(SITE.processSteps);
    renderPortfolio(SITE.portfolioItems);
    renderFaqs(SITE.faqs);
    renderLandscape(SITE.landscapeVideos);
    renderReels(SITE.reels);
    renderGallery(SITE.gallery);
    renderArticles(SITE.articles);
    renderFooter(SITE.settings);
    renderWaAvatar(SITE.settings);
  } catch (e) {
    console.error('Gagal memuat data situs:', e);
    toast('Gagal memuat konten. Pastikan server berjalan.');
  }
}

// ── Hero slider — dual-line typewriter, instant start, consistent timing ──
function renderHeroSlider(slides, settings) {
  const track = $('#heroSlidesTrack');
  if (!track) return;

  if (!slides || !slides.length) {
    slides = [{
      kicker:           settings.hero_kicker,
      title_pre:        settings.hero_title_pre,
      title_highlight:  settings.hero_title_highlight,
      title_post:       settings.hero_title_post,
      subtitle:         settings.hero_subtitle,
      cta_primary_icon: settings.hero_cta_primary_icon,
      cta_primary:      settings.hero_cta_primary,
      cta_secondary:    settings.hero_cta_secondary,
      urgency:          settings.hero_urgency,
      badge_label:      settings.hero_badge_label,
      stat_value:       settings.hero_stat_value,
      stat_label:       settings.hero_stat_label,
      image_url:        '/img/hero-illustration.svg',
    }];
  }

  const base = slides[0];

  // ── Build static frame ──
  // title_pre  = baris 1 statis (putih)
  // title_highlight = baris 2 berganti (merah) — diambil dari tiap slide
  // title_post = baris 3 statis (putih), opsional
  track.innerHTML = `
    <div class="hero-slide active">
      <div class="hero-grid">
        <div class="hero-copy">
          ${base.kicker
            ? `<span class="hero-kicker"><span class="pip"></span>${esc(base.kicker)}</span>`
            : ''}
          <h1>
            ${base.title_pre
              ? `<span class="hero-line-static">${esc(base.title_pre)}</span>`
              : ''}
            <span class="hero-tw-line" id="heroTW1"></span><span class="hero-tw-cursor" id="heroCur"></span>
            ${base.title_post
              ? `<span class="hero-line-static">${esc(base.title_post)}</span>`
              : ''}
          </h1>
          ${base.subtitle
            ? `<p class="sub" id="heroSub">${esc(base.subtitle)}</p>`
            : ''}
          <div class="hero-actions">
            ${base.cta_primary
              ? `<a href="#" class="btn btn-primary" data-open-wa>
                   ${base.cta_primary_icon ? `<span>${esc(base.cta_primary_icon)}</span>` : ''}
                   <span>${esc(base.cta_primary)}</span>
                 </a>`
              : ''}
            ${base.cta_secondary
              ? `<a href="#paket" class="btn btn-ghost"><span>${esc(base.cta_secondary)}</span></a>`
              : ''}
          </div>
          ${base.urgency
            ? `<div class="hero-urgency"><span class="pip"></span>⚡ Hanya <strong>${esc(base.urgency)}</strong></div>`
            : ''}
        </div>
        <div class="hero-visual">
          <div class="blob"></div>
          <img id="heroImg"
               src="${esc(base.image_url || '/img/hero-illustration.svg')}"
               alt="Ilustrasi"
               onerror="this.src='/img/hero-illustration.svg'" />
          <div id="heroBadge">
            ${base.badge_label
              ? `<div class="float-badge top-right"><span class="ico">⭐</span><span>${esc(base.badge_label)}</span></div>`
              : ''}
          </div>
          <div id="heroStat">
            ${base.stat_value
              ? `<div class="float-badge bottom-left"><span class="ico">📈</span><div><span>${esc(base.stat_value)}</span><span class="sub">${esc(base.stat_label || '')}</span></div></div>`
              : ''}
          </div>
        </div>
      </div>
    </div>`;

  // Sembunyikan prev/next arrow
  ['#heroPrev','#heroNext'].forEach(sel => {
    const el = $(sel); if (el) el.style.display = 'none';
  });

  const tw1El   = $('#heroTW1');
  const curEl   = $('#heroCur');
  const imgEl   = $('#heroImg');
  const subEl   = $('#heroSub');

  // Kata-kata dari tiap slide — baris 2 (merah) berganti
  // Format: "KATA1\nKATA2" = 2 baris merah (opsional split newline)
  const words = slides.map(s => s.title_highlight || '').filter(Boolean);
  if (!words.length) return;

  // ── Dots ──
  const dotsEl = $('#heroDots');
  if (dotsEl && slides.length > 1) {
    dotsEl.innerHTML = words.map((_, i) =>
      `<button class="hero-dot${i===0?' active':''}" data-i="${i}" aria-label="Kata ${i+1}"></button>`
    ).join('');
    $$('.hero-dot', dotsEl).forEach(d =>
      d.addEventListener('click', () => jumpTo(+d.dataset.i))
    );
  }
  function syncDots(i) {
    $$('.hero-dot').forEach((d, j) => d.classList.toggle('active', j === i));
  }

  // ── Typewriter engine ──
  // Jeda KONSISTEN: setiap siklus penuh (ketik + jeda + hapus) = ~3.5 detik
  const CHAR_SPD  = 55;   // ms/karakter mengetik
  const DEL_SPD   = 28;   // ms/karakter menghapus
  const HOLD_MS   = 1800; // jeda saat kata penuh tampil
  const EMPTY_MS  = 120;  // jeda setelah dihapus habis

  let wIdx    = 0;
  let cIdx    = 0;
  let del     = false;
  let twTimer = null;
  let paused  = false;

  function setTW(text) {
    tw1El.textContent = text;
  }

  function updateSlide(i) {
    const s = slides[i] || slides[0];
    // Crossfade gambar hanya kalau src berbeda
    if (imgEl) {
      const newSrc = s.image_url || '/img/hero-illustration.svg';
      if (!imgEl.src.endsWith(newSrc)) {
        imgEl.style.opacity = '0';
        setTimeout(() => { imgEl.src = newSrc; imgEl.style.opacity = '1'; }, 380);
      }
    }
    if (subEl && s.subtitle) subEl.textContent = s.subtitle;
    const badgeEl = $('#heroBadge');
    const statEl  = $('#heroStat');
    if (badgeEl && s.badge_label)
      badgeEl.innerHTML = `<div class="float-badge top-right"><span class="ico">⭐</span><span>${esc(s.badge_label)}</span></div>`;
    if (statEl && s.stat_value)
      statEl.innerHTML  = `<div class="float-badge bottom-left"><span class="ico">📈</span><div><span>${esc(s.stat_value)}</span><span class="sub">${esc(s.stat_label||'')}</span></div></div>`;
  }

  function tick() {
    if (paused) return;
    const word = words[wIdx];

    if (!del) {
      // ── mengetik ──
      cIdx++;
      setTW(word.slice(0, cIdx));
      curEl.classList.add('solid');

      if (cIdx >= word.length) {
        // kata penuh → update slide content, tahan, lalu hapus
        updateSlide(wIdx);
        syncDots(wIdx);
        curEl.classList.remove('solid');
        twTimer = setTimeout(() => { del = true; tick(); }, HOLD_MS);
        return;
      }
    } else {
      // ── menghapus ──
      cIdx--;
      setTW(word.slice(0, cIdx));
      curEl.classList.add('solid');

      if (cIdx <= 0) {
        // habis dihapus → pindah kata berikutnya
        del  = false;
        wIdx = (wIdx + 1) % words.length;
        cIdx = 0;
        twTimer = setTimeout(tick, EMPTY_MS);
        return;
      }
    }

    twTimer = setTimeout(tick, del ? DEL_SPD : CHAR_SPD);
  }

  function jumpTo(i) {
    clearTimeout(twTimer);
    wIdx = i; cIdx = 0; del = false;
    setTW('');
    syncDots(i);
    // mulai langsung tanpa jeda
    tick();
  }

  // Pause on hover
  const slider = $('#heroSlider');
  if (slider) {
    slider.addEventListener('mouseenter', () => { paused = true; clearTimeout(twTimer); });
    slider.addEventListener('mouseleave', () => { paused = false; tick(); });
  }

  // ── Mulai LANGSUNG tanpa setTimeout ──
  tick();
}

// ── FAQ accordion ──
function renderFaqs(items) {
  const list = $('#faqList');
  if (!list) return;
  if (!items || !items.length) { list.innerHTML = empty('Belum ada FAQ.'); return; }
  list.innerHTML = items.map(f => `
    <div class="faq-item">
      <button class="faq-q">
        <span>${esc(f.question)}</span>
        <span class="chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg></span>
      </button>
      <div class="faq-a"><div class="faq-a-inner">${esc(f.answer || '')}</div></div>
    </div>`).join('');

  $$('.faq-item', list).forEach(item => {
    const q = $('.faq-q', item);
    const a = $('.faq-a', item);
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // tutup semua
      $$('.faq-item', list).forEach(other => {
        other.classList.remove('open');
        $('.faq-a', other).style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });
}

// ── Footer ──
function renderFooter(s) {
  // sosial
  const wrap = $('#footerSocials');
  if (wrap) {
    const socials = [];
    if (s.instagram_url) socials.push({ url: s.instagram_url, svg: '<path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zm0 3.68a6.16 6.16 0 100 12.32 6.16 6.16 0 000-12.32zm0 10.16a4 4 0 110-8 4 4 0 010 8zm6.4-10.4a1.44 1.44 0 100 2.88 1.44 1.44 0 000-2.88z"/>' });
    if (s.tiktok_url) socials.push({ url: s.tiktok_url, svg: '<path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>' });
    if (s.linkedin_url) socials.push({ url: s.linkedin_url, svg: '<path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14zM8.34 17V10H6v7h2.34zM7.17 8.86a1.36 1.36 0 100-2.72 1.36 1.36 0 000 2.72zM18 17v-3.84c0-2.05-1.1-3-2.56-3-1.18 0-1.7.65-2 1.1V10H11.1v7h2.34v-3.9c0-1.03.2-2.02 1.46-2.02 1.25 0 1.27 1.16 1.27 2.09V17H18z"/>' });
    if (s.whatsapp_number) socials.push({ url: `https://wa.me/${s.whatsapp_number}`, svg: '<path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.978-1.607z"/>' });
    wrap.innerHTML = socials.map(so => `<a href="${esc(so.url)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor">${so.svg}</svg></a>`).join('');
  }

  // layanan
  const serv = $('#footerServices');
  if (serv) {
    const items = (s.footer_services || '').split('\n').map(x => x.trim()).filter(Boolean);
    serv.innerHTML = items.map(x => `<li><a href="#layanan">${esc(x)}</a></li>`).join('');
  }

  // kontak
  const contact = $('#footerContact');
  if (contact) {
    const rows = [];
    if (s.whatsapp_number) {
      const display = s.whatsapp_number.replace(/^62/, '0');
      rows.push(`<li><span class="ico">💬</span> WhatsApp: ${esc(display)}</li>`);
    }
    if (s.contact_email) rows.push(`<li><span class="ico">✉️</span> ${esc(s.contact_email)}</li>`);
    if (s.footer_location) rows.push(`<li><span class="ico">📍</span> ${esc(s.footer_location)}</li>`);
    contact.innerHTML = rows.join('');
  }
}

// ── Bind teks settings ke elemen data-bind ──
function bindSettings(s) {
  $$('[data-bind]').forEach(el => {
    const key = el.getAttribute('data-bind');
    if (s[key] != null && s[key] !== '') el.textContent = s[key];
  });
  $$('[data-bind-html]').forEach(el => {
    const key = el.getAttribute('data-bind-html');
    if (s[key]) el.innerHTML = s[key];
  });
  if (s.hero_urgency) {
    const urgencyHolder = $('.hero-urgency strong');
    if (urgencyHolder) urgencyHolder.textContent = s.hero_urgency;
  }
  if (s.brand_name) {
    document.title = `${s.brand_name}${s.brand_accent || ''} — ${s.brand_tagline || 'Creative Strategist'}`;
  }
}

// ── Marquee / ticker ──
function renderMarquee(items) {
  const track = $('#marqueeTrack');
  if (!items || !items.length) { track.innerHTML = ''; return; }
  const piece = items.map(m => `
    <span class="marquee-item">${m.icon ? `<span class="ico">${esc(m.icon)}</span>` : ''}${esc(m.text)}</span>
    <span class="sep">✦</span>`).join('');
  // digandakan agar loop mulus
  track.innerHTML = piece + piece;
}

// ── Pain points ──
function renderPainPoints(items) {
  const grid = $('#painGrid');
  if (!items || !items.length) { grid.innerHTML = empty('Belum ada data.'); return; }
  grid.innerHTML = items.map(p => `
    <div class="pain-card">
      <div class="pain-ico">${esc(p.icon || '⚡')}</div>
      <div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description || '')}</p>
      </div>
    </div>`).join('');
}

// ── Services / solusi ──
function renderServices(items) {
  const grid = $('#solutionsGrid');
  if (!items || !items.length) { grid.innerHTML = empty('Belum ada data.'); return; }
  grid.innerHTML = items.map(s => `
    <div class="service-card ${s.highlighted ? 'highlight' : ''}">
      <div class="service-ico">${esc(s.icon || '✨')}</div>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.description || '')}</p>
    </div>`).join('');
}

// ── Pricing ──
function renderPricing(items) {
  const grid = $('#pricingGrid');
  if (!items || !items.length) { grid.innerHTML = empty('Belum ada paket.'); return; }
  grid.innerHTML = items.map(p => {
    const features = (p.features || '').split('\n').map(f => f.trim()).filter(Boolean);
    return `
    <div class="price-card ${p.highlighted ? 'highlight' : ''}">
      ${p.ribbon_text ? `<div class="price-ribbon">${esc(p.ribbon_text)}</div>` : ''}
      ${p.badge ? `<span class="price-badge">${esc(p.badge)}</span>` : ''}
      <h3>${esc(p.name)}</h3>
      <div class="price-value">
        <span class="amount">${esc(p.price)}</span>
        <span class="period">${esc(p.period || '')}</span>
      </div>
      ${p.original_price ? `<div class="price-original">${esc(p.original_price)}</div>` : ''}
      ${p.discount_note ? `<div class="price-note">${esc(p.discount_note)}</div>` : ''}
      <ul class="price-features">
        ${features.map(f => `<li>${esc(f)}</li>`).join('')}
      </ul>
      <a href="#" class="btn ${p.highlighted ? 'btn-primary' : 'btn-ghost'}" data-open-wa>${esc(p.cta_text || 'Pilih Paket →')}</a>
      ${p.footnote ? `<div class="price-footnote">${esc(p.footnote)}</div>` : ''}
    </div>`;
  }).join('');
}

// ── Process steps ──
function renderProcessSteps(items) {
  const grid = $('#processGrid');
  if (!items || !items.length) { grid.innerHTML = empty('Belum ada data.'); return; }
  grid.innerHTML = items.map((p, i) => `
    <div class="process-step">
      <div class="process-num">${i + 1}</div>
      <div class="pico">${esc(p.icon || '')}</div>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.description || '')}</p>
    </div>`).join('');
}

// ── Portfolio carousel (infinite loop) ──
function renderPortfolio(items) {
  const track = $('#portfolioTrack');
  const dots = $('#pfDots');
  if (!items || !items.length) { track.innerHTML = empty('Belum ada portofolio.'); if (dots) dots.innerHTML = ''; return; }

  const n = items.length;
  const cardHTML = (p, realIdx) => `
    <div class="portfolio-card">
      <div class="portfolio-img">
        ${p.image_url
          ? `<img src="${esc(p.image_url)}" alt="${esc(p.title)}" loading="lazy" />`
          : `<div class="pf-ico">${esc(p.icon || '✨')}</div><div class="pf-placeholder">GANTI GAMBAR · Portofolio ${realIdx + 1}</div>`}
      </div>
      <div class="portfolio-body">
        ${p.badge ? `<span class="portfolio-tag">${esc(p.badge)}</span>` : ''}
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description || '')}</p>
      </div>
    </div>`;

  const CLONES = Math.min(n, 3);
  const head = items.slice(-CLONES);
  const tail = items.slice(0, CLONES);
  const full = [...head, ...items, ...tail];
  // realIndex untuk label placeholder
  track.innerHTML = full.map((p, i) => {
    const real = ((i - CLONES) % n + n) % n;
    return cardHTML(p, real);
  }).join('');

  const cards = $$('.portfolio-card', track);
  let pos = CLONES;
  let animating = false;
  let step = 0; // lebar 1 kartu + gap, diukur setelah layout

  function measure() {
    if (cards.length < 2) { step = cards[0].getBoundingClientRect().width; return; }
    // jarak antar awal dua kartu = lebar kartu + gap (akurat, tak perlu tahu gap)
    step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
  }
  function setX(animate) {
    track.style.transition = animate ? 'transform 0.55s cubic-bezier(.4,0,.2,1)' : 'none';
    track.style.transform = `translateX(-${pos * step}px)`;
  }
  function syncDots() {
    const real = ((pos - CLONES) % n + n) % n;
    if (dots) $$('.cdot', dots).forEach((d, i) => d.classList.toggle('active', i === real));
  }
  function go(dir) {
    if (animating) return;
    animating = true;
    pos += dir;
    setX(true);
    syncDots();
  }
  track.addEventListener('transitionend', () => {
    animating = false;
    if (pos >= n + CLONES) { pos -= n; setX(false); }
    else if (pos < CLONES) { pos += n; setX(false); }
  });

  if (dots) {
    dots.innerHTML = items.map((_, i) => `<button class="cdot ${i === 0 ? 'active' : ''}" data-i="${i}" aria-label="Slide ${i + 1}"></button>`).join('');
    $$('.cdot', dots).forEach(d => d.addEventListener('click', () => {
      if (animating) return;
      pos = +d.dataset.i + CLONES; animating = true; setX(true); syncDots();
    }));
  }
  $('#pfPrev').onclick = () => go(-1);
  $('#pfNext').onclick = () => go(1);

  let auto = setInterval(() => go(1), 4500);
  const carousel = track.closest('.portfolio-carousel');
  carousel.addEventListener('mouseenter', () => clearInterval(auto));
  carousel.addEventListener('mouseleave', () => { auto = setInterval(() => go(1), 4500); });

  // ukur setelah layout & font siap; ulang saat resize
  function init() { measure(); setX(false); }
  if (document.readyState === 'complete') requestAnimationFrame(init);
  else window.addEventListener('load', () => requestAnimationFrame(init));
  // jaga-jaga ukur ulang beberapa saat kemudian (font/gambar mempengaruhi lebar)
  setTimeout(init, 300);
  setTimeout(init, 800);
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(init, 150); }, { passive: true });
}

// ── Carousel video landscape ──
function renderLandscape(items) {
  const track = $('#landscapeTrack');
  if (!items.length) { track.innerHTML = empty('Belum ada video.'); return; }
  track.innerHTML = items.map(v => `
    <div class="vid-card">
      <div class="vid-frame" data-video="${esc(v.video_url)}">
        ${v.thumbnail_url
          ? `<img class="poster" src="${esc(v.thumbnail_url)}" alt="${esc(v.title)}" loading="lazy" />`
          : `<video src="${esc(v.video_url)}#t=0.5" preload="metadata" muted></video>`}
        <div class="play-btn"><span class="circle"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></div>
      </div>
      <div class="vid-meta">
        <h3>${esc(v.title)}</h3>
        ${v.description ? `<p>${esc(v.description)}</p>` : ''}
      </div>
    </div>`).join('');

  $$('.vid-frame', track).forEach(f => {
    f.addEventListener('click', () => openVideo(f.dataset.video));
  });

  const step = () => track.querySelector('.vid-card')?.offsetWidth + 24 || 400;
  $('#lsPrev').onclick = () => track.scrollBy({ left: -step(), behavior: 'smooth' });
  $('#lsNext').onclick = () => track.scrollBy({ left: step(), behavior: 'smooth' });
}

// ── Reels ──
function renderReels(items) {
  const track = $('#reelsTrack');
  if (!items.length) { track.innerHTML = empty('Belum ada reels.'); return; }
  track.innerHTML = items.map(r => `
    <div class="reel-card" data-video="${esc(r.video_url)}">
      ${r.thumbnail_url
        ? `<img class="poster" src="${esc(r.thumbnail_url)}" alt="${esc(r.title)}" loading="lazy" />`
        : `<video src="${esc(r.video_url)}#t=0.5" preload="metadata" muted></video>`}
      <div class="reel-play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></div>
      <div class="reel-overlay"><h4>${esc(r.title)}</h4></div>
    </div>`).join('');
  $$('.reel-card', track).forEach(c => {
    c.addEventListener('click', () => openVideo(c.dataset.video, true));
  });
}

// ── Gallery 3x2 sliding ──
let galPage = 0, galPages = 1;
function renderGallery(items) {
  const rail = $('#galleryRail');
  const dots = $('#galleryDots');
  if (!items.length) { rail.innerHTML = `<div class="gallery-page">${empty('Belum ada gambar.')}</div>`; return; }

  const PER = 6;
  galPages = Math.ceil(items.length / PER);
  galPage = 0;
  let html = '';
  for (let p = 0; p < galPages; p++) {
    const slice = items.slice(p * PER, p * PER + PER);
    html += `<div class="gallery-page">` + slice.map(g => `
      <div class="g-item" data-img="${esc(g.image_url)}">
        <img src="${esc(g.image_url)}" alt="${esc(g.title || '')}" loading="lazy" />
        ${g.title ? `<div class="cap">${esc(g.title)}</div>` : ''}
      </div>`).join('') + `</div>`;
  }
  rail.innerHTML = html;
  dots.innerHTML = Array.from({ length: galPages }, (_, i) =>
    `<button class="gdot ${i === 0 ? 'active' : ''}" data-page="${i}" aria-label="Halaman ${i + 1}"></button>`).join('');

  $$('.g-item', rail).forEach(it => it.addEventListener('click', () => openImage(it.dataset.img)));
  $$('.gdot', dots).forEach(d => d.addEventListener('click', () => goGallery(+d.dataset.page)));
  $('#gPrev').onclick = () => goGallery((galPage - 1 + galPages) % galPages);
  $('#gNext').onclick = () => goGallery((galPage + 1) % galPages);
  updateGallery();
}
function goGallery(p) { galPage = p; updateGallery(); }
function updateGallery() {
  $('#galleryRail').style.transform = `translateX(-${galPage * 100}%)`;
  $$('.gdot').forEach((d, i) => d.classList.toggle('active', i === galPage));
}

// ── Articles ──
function renderArticles(items) {
  const grid = $('#articlesGrid');
  if (!items.length) { grid.innerHTML = empty('Belum ada artikel.'); return; }
  grid.innerHTML = items.map(a => `
    <a class="article-card" href="/artikel/${esc(a.slug)}">
      <div class="article-cover">
        <img src="${esc(a.cover_url || 'https://placehold.co/1200x630/fde8ea/c81e2a?text=Artikel')}" alt="${esc(a.title)}" loading="lazy" />
      </div>
      <div class="article-body">
        ${a.tag ? `<span class="article-tag">${esc(a.tag)}</span>` : ''}
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.excerpt || '')}</p>
        <span class="article-more">Baca selengkapnya →</span>
      </div>
    </a>`).join('');
}

function renderWaAvatar(s) {
  const letter = (s.brand_name || s.site_name || 'R').trim().charAt(0).toUpperCase();
  $('#waAvatar').textContent = letter;
}

// ── Nav ──
function setupNav() {
  const nav = $('#nav');
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 30), { passive: true });
  const toggle = $('#navToggle'), links = $('#navLinks');
  toggle.addEventListener('click', () => links.classList.toggle('open'));
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
}

// ── Reveal on scroll ──
function setupReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));
}

// ── WhatsApp popup ──
function openWa() {
  const panel = $('#waPanel');
  if (!panel) return;
  panel.classList.add('open');
  $('#waLauncher .badge')?.style.setProperty('display', 'none');
  $('#waName')?.focus();
}
function setupWhatsApp() {
  const launcher = $('#waLauncher'), panel = $('#waPanel'), close = $('#waClose');
  const hide = () => panel.classList.remove('open');
  launcher.addEventListener('click', () => panel.classList.contains('open') ? hide() : openWa());
  close.addEventListener('click', hide);
  // tombol statis; tombol dinamis (slide/pricing) di-bind saat render
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-wa]');
    if (btn) { e.preventDefault(); openWa(); }
  });

  const now = new Date();
  $('#waTime').textContent = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  $('#waSend').addEventListener('click', async () => {
    const name = $('#waName').value.trim();
    const message = $('#waMsg').value.trim();
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, message }),
      });
      const data = await res.json();
      window.open(data.waLink, '_blank');
      $('#waName').value = ''; $('#waMsg').value = '';
      hide();
      toast('Membuka WhatsApp… 🚀');
    } catch {
      toast('Gagal mengirim. Coba lagi.');
    }
  });
}

// ── Lightbox ──
function setupLightbox() {
  const lb = $('#lightbox');
  $('#lightboxClose').addEventListener('click', closeLightbox);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
}
function openVideo(url, portrait = false) {
  const c = $('#lightboxContent');
  c.innerHTML = `<video src="${esc(url)}" controls autoplay playsinline style="${portrait ? 'max-height:80vh;width:auto;margin:0 auto;' : ''}"></video>`;
  $('#lightbox').classList.add('open');
}
function openImage(url) {
  $('#lightboxContent').innerHTML = `<img src="${esc(url)}" alt="" />`;
  $('#lightbox').classList.add('open');
}
function closeLightbox() {
  $('#lightbox').classList.remove('open');
  $('#lightboxContent').innerHTML = '';
}

// ── Ripple touch/click effect — semua .btn & .cnav-btn ──
function setupRipple() {
  // Pasang ke elemen yang sudah ada & elemen baru yang di-render nanti
  function attachRipple(el) {
    if (el._rippleAttached) return;
    el._rippleAttached = true;
    el.addEventListener('pointerdown', function(e) {
      const rect   = el.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height) * 2;
      const x      = e.clientX - rect.left - size / 2;
      const y      = e.clientY - rect.top  - size / 2;
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;`;
      el.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  }

  // Pasang ke semua .btn & .cnav-btn yang sudah ada
  $$('.btn, .cnav-btn, .hero-arrow').forEach(attachRipple);

  // Observer untuk elemen yang di-render belakangan (cards, pricing, dll)
  const observer = new MutationObserver(mutations => {
    mutations.forEach(m => m.addedNodes.forEach(node => {
      if (node.nodeType !== 1) return;
      if (node.matches?.('.btn, .cnav-btn, .hero-arrow')) attachRipple(node);
      node.querySelectorAll?.('.btn, .cnav-btn, .hero-arrow').forEach(attachRipple);
    }));
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

// ── Utils ──
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
function empty(msg) { return `<p style="color:var(--muted);padding:40px 0">${msg}</p>`; }
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}
