/* Memuat data/*.json (disunting lewat Pages CMS atau GitHub), lalu menjalankan situs. Butuh server: tidak jalan bila index.html dibuka langsung dari folder. */
(async () => {
  const versi = new URL(document.currentScript.src).search;
  const ambil = async n => {
    try { const r = await fetch(`data/${n}.json`, { cache: 'no-cache' }); if (!r.ok) throw r.status; return await r.json(); }
    catch (e) { throw `data/${n}.json (${e.message || e})`; }
  };
  try {
    const [bph, dph, sen, bso, rekor, agenda, arsip, SITUS, KONTAK, TULISAN] = await Promise.all(['bph', 'dph', 'kesenatoran', 'bso', 'rekor', 'agenda', 'arsip', 'situs', 'kontak', 'tulisan'].map(ambil));
    const g = f => (f || '').replace(/^\//, '');
    // Tautan "bagikan" Google Drive berisi ID berkas; tautan folder sengaja tidak dikenali.
    const drive = u => /^https:\/\/(drive|docs)\.google\.com\//.test(u || '') && !/\/folders\//.test(u) && (u.match(/\/d\/([\w-]{10,})/) || u.match(/[?&]id=([\w-]{10,})/) || [])[1];
    // shortcut: alamat thumbnail Drive tidak didokumentasikan Google; bila berhenti berfungsi, unggah fotonya lewat formulir.
    const gambar = u => drive(u) ? `https://drive.google.com/thumbnail?id=${drive(u)}&sz=w1600` : /^https:\/\/(?!drive\.|docs\.)/.test(u || '') ? u : '';
    const video = u => { const y = (u || '').match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/); return drive(u) ? `https://drive.google.com/file/d/${drive(u)}/preview` : y ? `https://www.youtube-nocookie.com/embed/${y[1]}` : ''; };
    const F = (o, k) => gambar(o[k + 'Link']) || g(o[k]), P = (p = {}) => [p.nama, p.nim, F(p, 'foto'), p.jabatan, p.fotoAtur];
    const lembaga = l => ({ ...l, foto: F(l, 'fotoBersama'), atur: l.fotoBersamaAtur, ketua: P(l.ketua), komisi: (l.komisi || []).map(c => ({ ...c, kepala: P(c.kepala), staff: c.staff || [] })) });
    const k = bph.kesekjenan;
    Object.assign(window, {
      GAMBAR: gambar, VIDEO: video,
      BPH: {
        ketua: P(bph.ketua),
        kesekjenan: { sekjen: P(k.sekjen), inti: (k.inti || []).map(P), foto: F(k, 'fotoBersama'), atur: k.fotoBersamaAtur, fotoSekben: F(k, 'fotoSekben'), aturSekben: k.fotoSekbenAtur, proker: k.proker || [] },
        departemen: (bph.departemen || []).map(d => ({ ...d, id: d.singkat.toLowerCase().replace(/[^a-z0-9]+/g, '-'), foto: F(d, 'fotoBersama'), atur: d.fotoBersamaAtur, kepala: P(d.kepala), sekben: P(d.sekben),
          divisi: (d.divisi || []).map(v => ({ ...v, foto: F(v, 'fotoBersama'), atur: v.fotoBersamaAtur, kepala: P(v.kepala), staff: v.staff || [] })) })),
      },
      LEMBAGA: { BPH: { judul: bph.judul, teks: bph.teks }, DPH: lembaga(dph), KESENATORAN: lembaga(sen), BSO: { judul: bso.judul, teks: bso.teks, organisasi: (bso.organisasi || []).map(o => ({ ...lembaga(o), wakil: P(o.wakil), inti: (o.inti || []).map(P), logo: F(o, 'logo') })) } },
      REKOR: rekor.map(r => [r.nama, r.nim, r.angkatan, r.kategori, r.prestasi, r.penyelenggara, F(r, 'foto'), r.fotoAtur]),
      AGENDA: agenda.map(a => ({ ...a, foto: [...(a.foto || []).map(g), ...(a.fotoLink || []).map(gambar)].filter(Boolean), video: (a.videoLink || []).map(video).filter(Boolean) })), ARSIP: arsip,
      SITUS: { ...SITUS, video: (SITUS.video || []).map(v => ({ ...v, src: video(v.link) })).filter(v => v.src) }, KONTAK, TULISAN,
    });
    const asal = { situs: SITUS, kontak: KONTAK, tulisan: TULISAN };
    document.querySelectorAll('[data-t]').forEach(e => e.textContent = e.dataset.t.split('.').reduce((o, k) => o?.[k], asal) ?? '');
    const logo = F(SITUS, 'logo') || 'img/logo.webp';
    document.querySelectorAll('[data-logo]').forEach(e => e.src = logo);
    if (logo !== 'img/logo.webp') document.querySelector('[rel=icon]').href = logo;
    document.title = SITUS.judulTab || SITUS.nama;
  } catch (e) {
    document.getElementById('isi').innerHTML = '<p class="w" style="padding-block:80px" role="alert"></p>';
    document.querySelector('#isi p').textContent = `Data situs gagal dimuat: ${e}. Periksa perubahan terakhir pada berkas itu.`; return;
  }
  ['app.js', 'tetes.js'].forEach(src => document.body.append(Object.assign(document.createElement('script'), { src: src + versi, async: false })));
})();
