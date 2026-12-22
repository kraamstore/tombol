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
  var FONT = {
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
      var web = /^https:/i.test(b.url);
      var a = el('a', {
        class: 'tombol ' + b.bentuk + ' ' + b.efek,
        href: opsi.pratinjau ? null : b.url,
        target: web ? '_blank' : null, rel: web ? 'noopener' : null,
        onclick: function () { if (opsi.klik) opsi.klik(b.id); }
      }, el('span', { class: 'isi' }, [ikon(b.ikon), el('span', { class: 'label', text: b.label }), ikon('panah')]));
      a.style.setProperty('--warna', b.warna);
      daftar.appendChild(a);
    });
    if (!daftar.children.length) daftar.appendChild(el('p', { class: 'kosong', text: 'Belum ada tautan' }));

    var kolom = el('div', { class: 'kolom' }, [
      el('header', {}, [avatar, el('h1', { text: t.nama }), el('p', { text: t.bio })]),
      daftar,
      el('footer', {}, [ikon('gamepad'), 'Didukung oleh GameLink Hub'])
    ]);
    [bg, tirai, el('div', { class: 'kisi' }), panggung, kolom].forEach(function (n) { akar.appendChild(n); });
  }

  return { el: el, ikon: ikon, kirim: kirim, render: render, IKON: IKON, siap: /^https?:\/\//.test(URL_API), url: URL_API };
})();
