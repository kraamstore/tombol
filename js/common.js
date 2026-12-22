/* Dipakai halaman publik dan admin (termasuk pratinjau). */
var GL = (function () {
  'use strict';
  var URL_API = (window.APP_CONFIG || {}).GAS_URL || '';

  var IKON = {
    kamera: '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>',
    putar: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.500z"/>',
    musik: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    chat: '<path d="M4 5h16v11H10l-6 4z"/>',
    tas: '<path d="M5 8h14l-1 13H6z"/><path d="M9 9V6a3 3 0 016 0v3"/>',
    hati: '<path d="M12 20S3 14.500 3 8.500A4.500 4.500 0 0112 6a4.500 4.500 0 019 2.500C21 14.500 12 20 12 20z"/>',
    tautan: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 00-5.700 0l-3 3A4 4 0 0011 18.700l1-1"/>',
    surel: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    telepon: '<path d="M5 3h4l2 5-2.500 1.500a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>',
    gamepad: '<path d="M7 7h10a5 5 0 015 5l-1 5c-.700 2-3 2-4 0l-1-2H8l-1 2c-1 2-3.300 2-4 0l-1-5a5 5 0 015-5z"/><path d="M8 9.500v4M6 11.500h4"/><path d="M15.500 10.500h.01M17.500 12.500h.01"/>',
    bintang: '<path d="M12 3l2.700 5.800 6.300.700-4.700 4.300 1.300 6.200L12 16.800 6.400 20l1.300-6.200L3 9.500l6.300-.7z"/>',
    petir: '<path d="M13 2L4 14h7l-1 8 10-13h-7z"/>',
    panah: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  /* Ikon padat untuk bentuk "kaca". Kuncinya sama dengan IKON. */
  var IKON_PADAT = {
    kamera: '<path d="M9.300 4h5.400a1.500 1.500 0 011.300.750L17 6.500h1.500A2.500 2.500 0 0121 9v8.500a2.500 2.500 0 01-2.500 2.500h-13A2.500 2.500 0 013 17.500V9a2.500 2.500 0 012.500-2.500H7l1-1.750A1.500 1.500 0 019.300 4zM12 8.800a4.200 4.200 0 100 8.400 4.200 4.200 0 000-8.400zm0 1.900a2.300 2.300 0 110 4.600 2.300 2.300 0 010-4.600z"/>',
    putar: '<path d="M8 5.200c0-1 1.100-1.600 2-1.100l10 6.700c.900.600.900 1.800 0 2.400l-10 6.700c-.900.500-2-.100-2-1.100z"/>',
    musik: '<path d="M19.200 2.600a1 1 0 011.300 1v12.200a3.400 3.400 0 11-2-3.100V8L10 9.700v8.600a3.400 3.400 0 11-2-3.100V5.800a1 1 0 01.800-1z"/>',
    chat: '<path d="M6 4h12a3 3 0 013 3v7a3 3 0 01-3 3h-6.500l-4.300 3.600A.750.750 0 016 20v-3a3 3 0 01-3-3V7a3 3 0 013-3zm2 5.300a1.200 1.200 0 100 2.400 1.200 1.200 0 000-2.400zm4 0a1.200 1.200 0 100 2.400 1.200 1.200 0 000-2.400zm4 0a1.200 1.200 0 100 2.400 1.200 1.200 0 000-2.400z"/>',
    tas: '<path d="M12 2a4 4 0 014 4v1h2a1.500 1.500 0 011.500 1.400l.900 11A1.500 1.500 0 0118.900 21H5.100a1.500 1.500 0 01-1.500-1.600l.900-11A1.500 1.500 0 016 7h2V6a4 4 0 014-4zm0 2a2 2 0 00-2 2v1h4V6a2 2 0 00-2-2z"/>',
    hati: '<path d="M12 20.500S3 15 3 8.900A4.700 4.700 0 0112 6.700a4.700 4.700 0 019 2.200c0 6.100-9 11.600-9 11.600z"/>',
    tautan: '<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3A4 4 0 0011 18.700l1-1"/>',
    surel: '<path d="M5.500 5h13A2.500 2.500 0 0121 7.300l-9 5.600-9-5.600A2.500 2.500 0 015.500 5zM3 9.600l8.500 5.300a1 1 0 001 0L21 9.600v6.900a2.500 2.500 0 01-2.500 2.500h-13A2.500 2.500 0 013 16.500z"/>',
    telepon: '<path d="M5.200 3h3.200a1.200 1.200 0 011.100.800l1.500 3.900a1.200 1.200 0 01-.500 1.500L8.900 10.200a11.500 11.500 0 004.900 4.900l1-1.600a1.200 1.200 0 011.500-.500l3.900 1.500a1.200 1.200 0 01.800 1.100v3.200a2.200 2.200 0 01-2.300 2.200A16 16 0 013 5.300 2.200 2.200 0 015.200 3z"/>',
    gamepad: '<path d="M7 6.500h10a5.200 5.200 0 015.200 4.600l.6 5.200c.300 2.900-3.300 4.100-4.800 1.700L16.500 15.500h-9L6 18c-1.500 2.400-5.100 1.200-4.800-1.700l.6-5.200A5.200 5.200 0 017 6.500zm.200 2.400v1.500H5.700v1.500h1.500v1.500h1.500v-1.500h1.500v-1.500H8.700V8.900zM15.300 9a1.100 1.100 0 100 2.200 1.100 1.100 0 000-2.200zm2.400 2.300a1.100 1.100 0 100 2.200 1.100 1.100 0 000-2.200z"/>',
    bintang: '<path d="M11.100 3.200a1 1 0 011.800 0l2.300 4.900 5.300.700a1 1 0 01.550 1.700l-3.900 3.700 1 5.300a1 1 0 01-1.450 1.050L12 17.950 7.300 20.550a1 1 0 01-1.450-1.050l1-5.300-3.900-3.700a1 1 0 01.550-1.700l5.300-.700z"/>',
    petir: '<path d="M13.700 2.300L4.300 13.200a.800.800 0 00.600 1.300h5.300l-1 6.600a.700.700 0 001.250.550l9.300-11.200a.800.800 0 00-.600-1.300h-5.200l1-6.300a.700.700 0 00-1.250-.550z"/>'
  };
  var FONT = {
    elegan: ["'Instrument Sans', system-ui, sans-serif", "'Instrument Sans', system-ui, sans-serif"],
    orbitron: ["'Orbitron', sans-serif", "'Rajdhani', sans-serif"],
    pixel: ["'Press Start 2P', monospace", "'Rajdhani', sans-serif"],
    bersih: ["'Rajdhani', sans-serif", "'Rajdhani', sans-serif"]
  };
  var WARNA_STIKER = { gamepad: '#00E5FF', bintang: '#FF2BD6', petir: '#B6FF3B', hati: '#FF4D5E' };

  function el(tag, attr, anak) {
    var e = document.createElement(tag), k;
    for (k in attr || {}) {
      if (k === 'text') e.textContent = attr[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attr[k]);
      else if (attr[k] !== false && attr[k] != null) e.setAttribute(k, attr[k] === true ? '' : attr[k]);
    }
    [].concat(anak || []).forEach(function (a) { if (a) e.appendChild(typeof a === 'string' ? document.createTextNode(a) : a); });
    return e;
  }
  function ikon(nama) {
    var s = document.createElement('span');
    s.className = 'ikon';
    s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IKON[nama] || IKON.tautan) + '</svg>';
    return s;
  }
  function ikonPadat(nama) {
    var s = ikon(nama);
    s.className = 'ikon padat';
    s.firstChild.innerHTML = IKON_PADAT[nama] || IKON_PADAT.tautan;
    return s;
  }
  function panahGanda() {
    var s = ikon('panah');
    s.firstChild.innerHTML = '<path d="M6.500 8.500L12 3.500l5.500 5"/><path class="samar" d="M6.500 15.500l5.500 5 5.500-5"/>';
    return s;
  }

  /* ---------- warna (hanya untuk tampilan) ---------- */
  function linier(hex) {
    return [1, 3, 5].map(function (i) {
      var c = parseInt(String(hex).substr(i, 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
  }
  function tinta(hex) { // warna ikon yang terbaca di atas lingkaran
    var c = linier(hex);
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.3 ? '#0B0A22' : '#FFFFFF';
  }
  /* Nada gradien diambil dari "Warna latar": rona dan kepekatannya (OKLCH). */
  function nada(hex) {
    var c = linier(hex);
    var l = Math.cbrt(0.4122 * c[0] + 0.5363 * c[1] + 0.0514 * c[2]);
    var m = Math.cbrt(0.2119 * c[0] + 0.6807 * c[1] + 0.1074 * c[2]);
    var s = Math.cbrt(0.0883 * c[0] + 0.2817 * c[1] + 0.6300 * c[2]);
    var a = 1.9780 * l - 2.4286 * m + 0.4506 * s, b = 0.0259 * l + 0.7828 * m - 0.8087 * s;
    return { rona: Math.atan2(b, a) * 180 / Math.PI + 5, pekat: Math.min(1, Math.sqrt(a * a + b * b) / 0.024) };
  }

  function kirim(action, data, token) {
    var ctrl = new AbortController(), batas = setTimeout(function () { ctrl.abort(); }, 30000);
    return fetch(URL_API, action ? {
      method: 'POST', signal: ctrl.signal,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: action, data: data, token: token })
    } : { signal: ctrl.signal })
      .then(function (r) { return r.json(); })
      .catch(function () { throw { code: 'JARINGAN', message: 'Tidak dapat terhubung ke server.' }; })
      .then(function (r) { clearTimeout(batas); if (!r.success) throw r; return r.data; });
  }

  function gambar(url, kelas) {
    if (url.indexOf('stiker:') === 0) {
      var n = url.slice(7), s = ikon(n);
      s.className = 'ikon stiker ' + (kelas || '');
      s.style.color = WARNA_STIKER[n];
      return s;
    }
    return el('img', { src: url, alt: '', class: kelas, draggable: 'false' });
  }

  function terapkanTema(akar, t) {
    var f = FONT[t.font] || FONT.orbitron;
    akar.style.setProperty('--aksen', t.aksen);
    akar.style.setProperty('--latar', t.latar);
    akar.style.setProperty('--font-judul', f[0]);
    akar.style.setProperty('--font-isi', f[1]);
    akar.style.setProperty('--jarak-judul', t.font === 'elegan' ? '-.02em' : '.03em');
    var n = nada(t.latar);
    akar.style.setProperty('--rona', n.rona.toFixed(1));
    akar.style.setProperty('--pekat', n.pekat.toFixed(2));
  }

  /* Satu perender untuk halaman publik DAN pratinjau, supaya posisi persis sama. */
  function render(akar, d, opsi) {
    opsi = opsi || {};
    var t = d.tema;
    terapkanTema(akar, t);
    akar.textContent = '';
    var bg = el('div', { class: 'latar' });
    if (t.bg_url) bg.style.backgroundImage = 'url(' + JSON.stringify(t.bg_url) + ')';
    var tirai = el('div', { class: 'tirai' });
    tirai.style.opacity = t.bg_url ? Number(t.gelap) / 100 : 0;

    var panggung = el('div', { class: 'panggung' });
    d.dekorasi.forEach(function (x) {
      if (!x.aktif) return;
      var w = el('div', { class: 'dekor ' + x.lapisan, 'data-id': x.id }, el('div', { class: 'gerak ' + x.efek }, gambar(x.url_gambar)));
      w.style.left = x.x_persen + '%';
      w.style.top = x.y_persen + '%';
      w.style.width = x.lebar_persen + '%';
      panggung.appendChild(w);
    });

    var avatar = el('div', { class: 'avatar' }, t.avatar_url ? gambar(t.avatar_url) : ikon('gamepad'));
    var daftar = el('nav', { class: 'daftar', 'aria-label': 'Tautan' });
    d.tombol.filter(function (b) { return b.aktif; }).sort(function (a, b) { return a.urutan - b.urutan; }).forEach(function (b) {
      var web = /^https:/i.test(b.url), kaca = b.bentuk === 'kaca';
      var a = el('a', {
        class: 'tombol ' + b.bentuk + ' ' + b.efek,
        href: opsi.pratinjau ? null : b.url,
        target: web ? '_blank' : null, rel: web ? 'noopener' : null,
        onclick: function () { if (opsi.klik) opsi.klik(b.id); }
      }, el('span', { class: 'isi' }, [kaca ? ikonPadat(b.ikon) : ikon(b.ikon), el('span', { class: 'label', text: b.label }), kaca ? panahGanda() : ikon('panah')]));
      a.style.setProperty('--warna', b.warna);
      if (kaca) a.style.setProperty('--tinta', tinta(b.warna));
      daftar.appendChild(a);
    });
    if (!daftar.children.length) daftar.appendChild(el('p', { class: 'kosong', text: 'Belum ada tautan' }));

    var kolom = el('div', { class: 'kolom' }, [
      el('header', {}, [avatar, el('h1', { text: t.nama }), el('p', { text: t.bio })]),
      daftar,
      el('footer', {}, [ikon('gamepad'), 'Didukung oleh GameLink Hub'])
    ]);
    [bg, tirai, panggung, kolom].forEach(function (n) { akar.appendChild(n); });
  }

  return { el: el, ikon: ikon, kirim: kirim, render: render, IKON: IKON, siap: /^https?:\/\//.test(URL_API), url: URL_API };
})();
