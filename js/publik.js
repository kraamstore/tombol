(function () {
  'use strict';
  var akar = document.getElementById('halaman'), KUNCI = 'gl_publik', tampil = '';

  function pakai(d) {
    var s = JSON.stringify(d);
    if (s === tampil) return;
    tampil = s;
    document.title = d.tema.nama + ' — GameLink Hub';
    GL.render(akar, d, { klik: klik });
  }
  function klik(id) {
    // sendBeacon tidak menahan pembukaan tautan.
    var isi = new Blob([JSON.stringify({ action: 'klik', data: { id: id } })], { type: 'text/plain;charset=utf-8' });
    navigator.sendBeacon(GL.url, isi);
  }
  function pesan(teks) {
    akar.textContent = '';
    akar.appendChild(GL.el('p', { class: 'kosong', text: teks }));
  }

  if (!GL.siap) return pesan('Alamat server belum diisi di js/config.js.');

  // Tampilkan salinan terakhir seketika, lalu segarkan di latar.
  try { var lama = localStorage.getItem(KUNCI); if (lama) pakai(JSON.parse(lama)); } catch (e) { }
  GL.kirim().then(function (d) {
    pakai(d);
    try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch (e) { }
  }).catch(function (e) { if (!tampil) pesan(e.message + ' Muat ulang halaman.'); });
})();
