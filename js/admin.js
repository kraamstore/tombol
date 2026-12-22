(function () {
  'use strict';
  var el = GL.el, ikon = GL.ikon;
  var app = document.getElementById('app');
  var token = ambil('gl_token');
  var asli = null, draf = null, tab = 'tombol', pilih = null, edit = null, rentang = 7, sibuk = false;
  var BAGIAN = ['tombol', 'tema', 'dekorasi'];

  function ambil(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function taruh(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }
  function salin(o) { return JSON.parse(JSON.stringify(o)); }
  function idBaru() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function berubah() { return BAGIAN.filter(function (k) { return JSON.stringify(asli[k]) !== JSON.stringify(draf[k]); }); }

  function toast(teks, jenis) {
    var t = el('div', { class: 'toast ' + (jenis || 'ok'), role: 'status', text: teks });
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  }
  function terima(d) {
    asli = d; draf = salin(d);
    taruh('gl_admin', JSON.stringify(d));
  }
  function keluar() {
    token = ''; asli = draf = null;
    try { sessionStorage.removeItem('gl_token'); sessionStorage.removeItem('gl_admin'); } catch (e) { }
    layarMasuk();
  }
  function gagal(e) {
    if (e.code === 'AUTH') keluar();
    toast(e.message, 'salah');
  }

  /* ---------- masuk ---------- */
  function layarMasuk() {
    var sandi = el('input', { type: 'password', id: 'sandi', autocomplete: 'current-password', required: true });
    var err = el('p', { class: 'galat', role: 'alert' });
    var btn = el('button', { class: 'btn utama', type: 'submit', text: 'Masuk' });
    app.textContent = '';
    app.appendChild(el('form', {
      class: 'kartu masuk', onsubmit: function (ev) {
        ev.preventDefault();
        err.textContent = ''; btn.disabled = true; btn.textContent = 'Memeriksa…';
        GL.kirim('login', { sandi: sandi.value }).then(function (r) {
          token = r.token; taruh('gl_token', token); terima(r.admin); gambarKerangka();
        }).catch(function (e) {
          err.textContent = e.message; btn.disabled = false; btn.textContent = 'Masuk';
        });
      }
    }, [
      el('h1', { text: 'Masuk Admin' }),
      el('label', { for: 'sandi', text: 'Kata sandi' }), sandi,
      el('label', { class: 'centang' }, [el('input', { type: 'checkbox', onchange: function () { sandi.type = this.checked ? 'text' : 'password'; } }), 'Tampilkan sandi']),
      err, btn
    ]));
  }

  /* ---------- kerangka ---------- */
  var isi, bilah;
  function gambarKerangka() {
    var nav = el('nav', { class: 'menu' });
    [['tombol', 'Tombol', 'tautan'], ['tema', 'Tema', 'bintang'], ['dekorasi', 'Dekorasi', 'gamepad'], ['statistik', 'Statistik', 'petir']].forEach(function (m) {
      nav.appendChild(el('button', {
        type: 'button', 'data-tab': m[0],
        onclick: function () { tab = m[0]; edit = null; gambarIsi(); window.scrollTo(0, 0); }
      }, [ikon(m[2]), m[1]]));
    });
    isi = el('main', { class: 'isi-admin' });
    bilah = el('div', { class: 'bilah' }, [
      el('button', { type: 'button', class: 'btn', text: 'Batal', onclick: function () { draf = salin(asli); edit = null; pilih = null; gambarIsi(); } }),
      el('button', { type: 'button', class: 'btn utama simpan', text: 'Simpan', onclick: simpan })
    ]);
    app.textContent = '';
    app.appendChild(el('div', { class: 'atas' }, [
      el('b', { text: 'GameLink Hub' }),
      el('a', { href: './', target: '_blank', rel: 'noopener', text: 'Lihat halaman' }),
      el('button', { type: 'button', class: 'keluar', text: 'Keluar', onclick: keluar })
    ]));
    [isi, bilah, nav].forEach(function (n) { app.appendChild(n); });
    gambarIsi();
  }

  function tandai() {
    var ubah = berubah().length > 0;
    bilah.hidden = !ubah && !sibuk;
    var s = bilah.querySelector('.simpan');
    s.disabled = sibuk; s.textContent = sibuk ? 'Menyimpan…' : 'Simpan';
    bilah.firstChild.disabled = sibuk;
  }

  function gambarIsi() {
    [].forEach.call(app.querySelectorAll('.menu button'), function (b) {
      b.setAttribute('aria-current', b.getAttribute('data-tab') === tab ? 'page' : 'false');
    });
    isi.textContent = '';
    ({ tombol: tabTombol, tema: tabTema, dekorasi: tabDekorasi, statistik: tabStatistik })[tab]();
    tandai();
  }

  function simpan() {
    var kirim = { rev: asli.rev };
    berubah().forEach(function (k) { kirim[k] = salin(draf[k]); });
    sibuk = true; tandai();
    isi.inert = true; // cegah ubahan hilang saat jawaban server tiba
    GL.kirim('admin.simpan', kirim, token).then(function (d) {
      sibuk = false; isi.inert = false; terima(d); edit = null; gambarIsi(); toast('Tersimpan');
    }).catch(function (e) {
      sibuk = false; isi.inert = false;
      if (e.code !== 'AUTH') tandai();
      gagal(e);
    });
  }

  /* ---------- alat formulir ---------- */
  function bidang(label, kontrol) { return el('label', { class: 'bidang' }, [el('span', { text: label }), kontrol]); }
  function teks(obj, k, attr, lalu) {
    var i = el('input', Object.assign({ type: 'text', value: obj[k] }, attr));
    i.addEventListener('input', function () { obj[k] = i.value; if (lalu) lalu(); tandai(); });
    return i;
  }
  function pilihan(obj, k, daftar, lalu) {
    var s = el('select', {}, daftar.map(function (d) { return el('option', { value: d[0], text: d[1] }); }));
    s.value = obj[k];
    s.addEventListener('change', function () { obj[k] = s.value; if (lalu) lalu(); tandai(); });
    return s;
  }
  function saklar(obj, k, label, lalu) {
    var c = el('input', { type: 'checkbox' });
    c.checked = !!obj[k];
    c.addEventListener('change', function () { obj[k] = c.checked; if (lalu) lalu(); tandai(); });
    return el('label', { class: 'centang' }, [c, label]);
  }
  function judul(t, sub) { return el('div', { class: 'judul' }, [el('h2', { text: t }), el('p', { text: sub })]); }

  /* ---------- tab Tombol ---------- */
  function tabTombol() {
    var aktif = draf.tombol.filter(function (b) { return b.aktif; }).length;
    isi.appendChild(judul('Daftar Tombol', aktif + ' aktif • ' + (draf.tombol.length - aktif) + ' tersembunyi'));
    isi.appendChild(el('button', {
      type: 'button', class: 'btn utama lebar', text: '+ Tambah Tombol', onclick: function () {
        var b = { id: idBaru(), label: '', url: 'https://', ikon: 'tautan', warna: draf.tema.aksen, bentuk: 'kaca', efek: 'glow', urutan: draf.tombol.length + 1, aktif: true };
        draf.tombol.push(b); edit = b.id; gambarIsi();
      }
    }));
    var daftar = el('ul', { class: 'baris' });
    draf.tombol.forEach(function (b, i) { daftar.appendChild(barisTombol(b, i, daftar)); });
    isi.appendChild(daftar);
    if (!draf.tombol.length) isi.appendChild(el('p', { class: 'kosong', text: 'Belum ada tombol. Tekan Tambah Tombol.' }));
  }

  function pindah(dari, ke) {
    if (ke < 0 || ke >= draf.tombol.length || ke === dari) return;
    draf.tombol.splice(ke, 0, draf.tombol.splice(dari, 1)[0]);
    draf.tombol.forEach(function (b, i) { b.urutan = i + 1; });
    gambarIsi();
  }

  function barisTombol(b, i, daftar) {
    var geser = el('button', { type: 'button', class: 'geser', 'aria-label': 'Geser untuk mengurutkan, atau tekan panah atas/bawah', text: '⠿' });
    var li = el('li', { class: 'kartu' });
    geser.addEventListener('keydown', function (e) {
      var ke = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : -1;
      if (ke < 0 || ke >= draf.tombol.length) return;
      e.preventDefault(); pindah(i, ke);
      isi.querySelectorAll('.geser')[ke].focus();
    });
    geser.addEventListener('pointerdown', function (e) {
      e.preventDefault(); geser.setPointerCapture(e.pointerId); li.classList.add('diangkat');
      var y0 = e.clientY, y = y0;
      function gerak(ev) { y = ev.clientY; li.style.transform = 'translateY(' + (y - y0) + 'px)'; }
      function lepas() {
        geser.removeEventListener('pointermove', gerak);
        li.style.transform = ''; li.classList.remove('diangkat');
        var ke = 0;
        [].forEach.call(daftar.children, function (x) {
          if (x === li) return;
          var r = x.getBoundingClientRect();
          if (y > r.top + r.height / 2) ke++;
        });
        pindah(i, ke);
      }
      geser.addEventListener('pointermove', gerak);
      geser.addEventListener('pointerup', lepas, { once: true });
    });
    var ik = ikon(b.ikon); ik.style.color = b.warna;
    li.appendChild(el('div', { class: 'ringkas' }, [
      geser, ik,
      el('div', { class: 'nama' }, [el('b', { text: b.label || '(tanpa label)' }), el('small', { text: b.url })]),
      el('button', {
        type: 'button', class: 'pil ' + (b.aktif ? 'on' : ''), text: b.aktif ? 'Aktif' : 'Sembunyi',
        onclick: function () { b.aktif = !b.aktif; gambarIsi(); }
      }),
      el('button', { type: 'button', class: 'kecil', text: edit === b.id ? 'Tutup' : 'Ubah', onclick: function () { edit = edit === b.id ? null : b.id; gambarIsi(); } })
    ]));
    if (edit === b.id) {
      var segar = function () {
        li.querySelector('.nama b').textContent = b.label || '(tanpa label)';
        li.querySelector('.nama small').textContent = b.url;
        ik.innerHTML = ikon(b.ikon).innerHTML; ik.style.color = b.warna;
      };
      li.appendChild(el('div', { class: 'form' }, [
        bidang('Label', teks(b, 'label', { maxlength: 60 }, segar)),
        bidang('URL (https://, mailto:, tel:)', teks(b, 'url', { inputmode: 'url', maxlength: 500 }, segar)),
        el('div', { class: 'dua' }, [
          bidang('Ikon', pilihan(b, 'ikon', Object.keys(GL.IKON).filter(function (k) { return k !== 'panah'; }).map(function (k) { return [k, k]; }), segar)),
          bidang('Warna', teks(b, 'warna', { type: 'color' }, segar)),
          bidang('Bentuk', pilihan(b, 'bentuk', [['kaca', 'Kaca (elegan)'], ['hud', 'HUD (sudut potong)'], ['bulat', 'Bulat'], ['kotak', 'Kotak']])),
          bidang('Efek', pilihan(b, 'efek', [['glow', 'Menyala saat disentuh'], ['denyut', 'Berdenyut'], ['kilau', 'Kilau lewat'], ['diam', 'Tanpa efek']]))
        ]),
        el('button', {
          type: 'button', class: 'btn bahaya', text: 'Hapus tombol', onclick: function () {
            if (!confirm('Hapus tombol "' + (b.label || 'tanpa label') + '"?')) return;
            draf.tombol.splice(i, 1); edit = null; gambarIsi();
          }
        })
      ]));
    }
    return li;
  }

  /* ---------- pratinjau ponsel ---------- */
  function ponsel() {
    var layar = el('div', { class: 'halaman pratinjau' });
    var bingkai = el('div', { class: 'ponsel' }, layar);
    function segar() {
      GL.render(layar, draf, { pratinjau: true });
      layar.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; });
    }
    function skala() { layar.style.transform = 'scale(' + bingkai.clientWidth / 390 + ')'; }
    segar();
    new ResizeObserver(skala).observe(bingkai);
    return { el: bingkai, layar: layar, segar: segar };
  }

  /* ---------- tab Tema ---------- */
  function tabTema() {
    var t = draf.tema, p = ponsel();
    isi.appendChild(judul('Tema', 'Perubahan langsung terlihat di pratinjau'));
    var gelap = teks(t, 'gelap', { type: 'range', min: 0, max: 90 }, p.segar);
    var lama = el('input', { type: 'password', autocomplete: 'current-password' });
    var baru = el('input', { type: 'password', autocomplete: 'new-password', minlength: 8 });
    isi.appendChild(el('div', { class: 'belah' }, [p.el, el('div', {}, [
      el('div', { class: 'kartu form' }, [
        bidang('Nama', teks(t, 'nama', { maxlength: 40 }, p.segar)),
        bidang('Bio', teks(t, 'bio', { maxlength: 160 }, p.segar)),
        bidang('Foto profil (https:// atau aset/foto.png)', teks(t, 'avatar_url', {}, p.segar)),
        el('div', { class: 'dua' }, [
          bidang('Warna aksen', teks(t, 'aksen', { type: 'color' }, p.segar)),
          bidang('Warna latar', teks(t, 'latar', { type: 'color' }, p.segar))
        ]),
        bidang('Font', pilihan(t, 'font', [['elegan', 'Elegan (Instrument Sans)'], ['orbitron', 'Orbitron + Rajdhani'], ['pixel', 'Pixel retro'], ['bersih', 'Rajdhani saja']], p.segar)),
        bidang('Background gambar / GIF (https:// atau aset/latar.gif)', teks(t, 'bg_url', { placeholder: 'kosongkan untuk gradien bawaan' }, p.segar)),
        bidang('Tingkat gelap background', gelap)
      ]),
      el('details', { class: 'kartu' }, [el('summary', { text: 'Ganti kata sandi' }), el('form', {
        class: 'form', onsubmit: function (ev) {
          ev.preventDefault();
          GL.kirim('admin.sandi', { lama: lama.value, baru: baru.value }, token).then(function (r) {
            token = r.token; taruh('gl_token', token); ev.target.reset(); toast('Kata sandi diganti');
          }).catch(gagal);
        }
      }, [bidang('Sandi lama', lama), bidang('Sandi baru (min. 8 karakter)', baru), el('button', { class: 'btn', type: 'submit', text: 'Ganti sandi' })])])
    ])]));
  }

  /* ---------- tab Dekorasi ---------- */
  function tabDekorasi() {
    var p = ponsel();
    var aktif = draf.dekorasi.filter(function (d) { return d.aktif; }).length;
    var d = draf.dekorasi.filter(function (x) { return x.id === pilih; })[0];
    isi.appendChild(judul('Dekorasi', 'Seret gambar di pratinjau • ' + aktif + '/5 aktif'));

    function tambah(url) {
      if (draf.dekorasi.length >= 12) return toast('Maksimal 12 dekorasi', 'salah');
      var n = { id: idBaru(), url_gambar: url, x_persen: 40, y_persen: 8, lebar_persen: 18, lapisan: 'belakang', efek: 'melayang', aktif: aktif < 5 };
      draf.dekorasi.push(n); pilih = n.id; gambarIsi();
    }
    function tandaiPilihan() {
      p.layar.querySelectorAll('.dekor').forEach(function (x) { x.classList.toggle('terpilih', x.getAttribute('data-id') === pilih); });
    }
    function segar() { p.segar(); tandaiPilihan(); }

    p.layar.classList.add('bisa-seret');
    p.layar.addEventListener('pointerdown', function (e) {
      var kena = document.elementsFromPoint(e.clientX, e.clientY).filter(function (x) { return x.classList.contains('dekor'); })[0];
      // Gambar di lapisan belakang tertutup kolom, jadi cari juga lewat kotaknya.
      if (!kena) kena = [].filter.call(p.layar.querySelectorAll('.dekor'), function (x) {
        var r = x.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      })[0];
      if (!kena) return;
      e.preventDefault();
      var item = draf.dekorasi.filter(function (x) { return x.id === kena.getAttribute('data-id'); })[0];
      var kotak = p.layar.querySelector('.panggung').getBoundingClientRect();
      var x0 = e.clientX, y0 = e.clientY, ax = item.x_persen, ay = item.y_persen, jalan = false;
      function batas(v, maks) { return Math.round(Math.min(maks, Math.max(0, v)) * 10) / 10; }
      function gerak(ev) {
        jalan = true;
        item.x_persen = batas(ax + (ev.clientX - x0) / kotak.width * 100, 100 - item.lebar_persen);
        item.y_persen = batas(ay + (ev.clientY - y0) / kotak.height * 100, 92);
        kena.style.left = item.x_persen + '%'; kena.style.top = item.y_persen + '%';
      }
      function lepas() {
        window.removeEventListener('pointermove', gerak);
        window.removeEventListener('pointercancel', lepas);
        window.removeEventListener('pointerup', lepas);
        if (pilih !== item.id || !jalan) { pilih = item.id; gambarIsi(); } else tandai();
      }
      window.addEventListener('pointermove', gerak);
      window.addEventListener('pointerup', lepas);
      window.addEventListener('pointercancel', lepas);
    });

    var url = el('input', { type: 'text', placeholder: 'https://…gif atau aset/nama.gif' });
    var panel = el('div', {}, [
      el('div', { class: 'kartu form' }, [
        el('b', { text: 'Tambah gambar bergerak' }),
        el('div', { class: 'deret' }, ['gamepad', 'bintang', 'petir', 'hati'].map(function (n) {
          var b = el('button', { type: 'button', class: 'stiker-btn', 'aria-label': 'Tambah stiker ' + n, onclick: function () { tambah('stiker:' + n); } }, ikon(n));
          return b;
        })),
        bidang('Atau dari alamat GIF', url),
        el('button', {
          type: 'button', class: 'btn', text: '+ Tambah GIF', onclick: function () {
            var v = url.value.trim();
            if (!/^(https:\/\/\S+|aset\/.+\.(gif|png|jpe?g|webp|svg))$/i.test(v)) return toast('Alamat harus https:// atau aset/nama.gif', 'salah');
            tambah(v);
          }
        })
      ]),
      el('div', { class: 'deret' }, draf.dekorasi.map(function (x, i) {
        return el('button', { type: 'button', class: 'pil ' + (x.id === pilih ? 'on' : ''), text: 'Item ' + (i + 1) + (x.aktif ? '' : ' (mati)'), onclick: function () { pilih = x.id; gambarIsi(); } });
      })),
      d && el('div', { class: 'kartu form' }, [
        bidang('Ukuran', teksAngka(d, 'lebar_persen', 5, 60, segar)),
        bidang('Posisi mendatar', teksAngka(d, 'x_persen', 0, 100, segar)),
        bidang('Posisi tegak', teksAngka(d, 'y_persen', 0, 92, segar)),
        el('div', { class: 'dua' }, [
          bidang('Lapisan', pilihan(d, 'lapisan', [['belakang', 'Belakang tombol'], ['depan', 'Depan tombol']], segar)),
          bidang('Gerakan', pilihan(d, 'efek', [['melayang', 'Melayang'], ['denyut', 'Berdenyut'], ['putar', 'Berputar'], ['diam', 'Diam']], segar))
        ]),
        saklar(d, 'aktif', 'Tampilkan di halaman', function () {
          if (draf.dekorasi.filter(function (x) { return x.aktif; }).length > 5) { d.aktif = false; toast('Maksimal 5 dekorasi aktif', 'salah'); }
          gambarIsi();
        }),
        el('button', { type: 'button', class: 'btn bahaya', text: 'Hapus item', onclick: function () { draf.dekorasi.splice(draf.dekorasi.indexOf(d), 1); pilih = null; gambarIsi(); } })
      ])
    ]);
    isi.appendChild(el('div', { class: 'belah' }, [p.el, panel]));
    tandaiPilihan();
  }
  function teksAngka(obj, k, min, maks, lalu) {
    var i = el('input', { type: 'range', min: min, max: maks, step: 0.5, value: obj[k] });
    i.addEventListener('input', function () { obj[k] = Number(i.value); lalu(); tandai(); });
    return i;
  }

  /* ---------- tab Statistik ---------- */
  function tabStatistik() {
    var s = asli.statistik;
    isi.appendChild(judul('Statistik', 'Menghitung klik, bukan orang unik'));
    isi.appendChild(el('button', {
      type: 'button', class: 'btn', text: 'Segarkan', onclick: function () {
        var btn = this; btn.disabled = true;
        GL.kirim('admin.muat', {}, token).then(function (d) {
          asli.statistik = d.statistik; draf.statistik = salin(d.statistik);
          if (tab === 'statistik') gambarIsi();
        }).catch(function (e) { btn.disabled = false; gagal(e); });
      }
    }));
    isi.appendChild(el('div', { class: 'kartu' }, [el('span', { text: 'Total klik' }), el('div', { class: 'angka', text: s.total.toLocaleString('id-ID') })]));
    if (!s.total) return isi.appendChild(el('p', { class: 'kosong', text: 'Belum ada klik' }));

    var maks = Math.max.apply(null, asli.tombol.map(function (b) { return s.perTombol[b.id] || 0; }).concat(1));
    isi.appendChild(el('div', { class: 'kartu' }, [el('h3', { text: 'Klik per tombol' })].concat(asli.tombol.map(function (b) {
      var n = s.perTombol[b.id] || 0, batang = el('i');
      batang.style.width = n / maks * 100 + '%'; batang.style.background = b.warna;
      return el('div', { class: 'batang' }, [el('span', {}, [el('b', { text: b.label }), el('b', { text: n.toLocaleString('id-ID') })]), el('div', {}, batang)]);
    }))));

    var hari = [], akhir = new Date(s.hariIni + 'T00:00:00Z');
    for (var i = rentang - 1; i >= 0; i--) {
      var t = new Date(akhir.getTime() - i * 86400000).toISOString().slice(0, 10);
      hari.push([t, s.harian[t] || 0]);
    }
    var tinggi = Math.max.apply(null, hari.map(function (h) { return h[1]; }).concat(1));
    var titik = hari.map(function (h, i) { return (10 + i * 300 / (rentang - 1)).toFixed(1) + ',' + (110 - h[1] / tinggi * 100).toFixed(1); }).join(' ');
    var grafik = el('div');
    grafik.innerHTML = '<svg class="grafik" viewBox="0 0 320 120" role="img" aria-label="Tren klik ' + rentang + ' hari, tertinggi ' + tinggi + '"><polyline points="' + titik + '"/></svg>';
    isi.appendChild(el('div', { class: 'kartu' }, [
      el('div', { class: 'deret' }, [7, 30].map(function (n) {
        return el('button', { type: 'button', class: 'pil ' + (n === rentang ? 'on' : ''), text: n + ' hari', onclick: function () { rentang = n; gambarIsi(); } });
      })),
      grafik,
      el('div', { class: 'sumbu' }, [el('span', { text: hari[0][0].slice(5) }), el('span', { text: 'tertinggi ' + tinggi }), el('span', { text: hari[hari.length - 1][0].slice(5) })])
    ]));
  }

  window.addEventListener('beforeunload', function (e) { if (draf && berubah().length) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- mulai ---------- */
  if (!GL.siap) { app.textContent = 'Alamat server belum diisi di js/config.js.'; return; }
  if (!token) return layarMasuk();
  var simpanan = ambil('gl_admin');
  if (simpanan) { terima(JSON.parse(simpanan)); gambarKerangka(); }
  else app.textContent = 'Memuat…';
  GL.kirim('admin.muat', {}, token).then(function (d) {
    if (!asli) { terima(d); gambarKerangka(); }
    else if (!berubah().length && JSON.stringify(d) !== JSON.stringify(asli)) { terima(d); gambarIsi(); }
  }).catch(function (e) { if (!asli) keluar(); gagal(e); });
})();
