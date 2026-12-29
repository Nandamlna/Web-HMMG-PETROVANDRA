{
document.documentElement.classList.add('js');
const $ = id => document.getElementById(id);
const versi = new URL(document.currentScript.src).search;
const { jabatan: J, kesekjenan: KS } = TULISAN;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pressed = (box, v) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));

/* ---------- Data turunan ---------- */
const jabStaff = (s, d) => `Staff ${s.ahli ? 'Ahli ' : ''}Divisi ${d.singkat}`;
const jabSekben = d => `${J.sekben} ${d.singkat}`;
const semua = [];
const tambah = (lembaga, nama, nim, jabatan) => semua.push({ lembaga, nama, nim, jabatan });
tambah('BPH', ...BPH.ketua.slice(0, 2), J.ketua);
tambah('BPH', ...BPH.kesekjenan.sekjen.slice(0, 2), J.sekjen);
BPH.kesekjenan.inti.forEach(p => tambah('BPH', p[0], p[1], p[3]));
BPH.departemen.forEach(d => {
  tambah('BPH', d.kepala[0], d.kepala[1], `${J.kepalaDepartemen} ${d.singkat}`);
  tambah('BPH', d.sekben[0], d.sekben[1], jabSekben(d));
  d.divisi.forEach(v => {
    tambah('BPH', v.kepala[0], v.kepala[1], `${J.kepalaDivisi} ${v.singkat}`);
    v.staff.forEach(s => tambah('BPH', s.nama, s.nim, jabStaff(s, v)));
  });
});
['DPH', 'KESENATORAN'].forEach(k => {
  const l = LEMBAGA[k];
  tambah(k, l.ketua[0], l.ketua[1], l.ketua[3]);
  l.komisi.forEach(c => { tambah(k, c.kepala[0], c.kepala[1], c.kepala[3]); c.staff.forEach(s => tambah(k, s.nama, s.nim, c.peran)); });
});

LEMBAGA.BSO.organisasi.forEach(o => {
  if (o.ketua[0]) tambah('BSO', o.ketua[0], o.ketua[1], `${o.ketua[3] || o.label} ${o.nama}`);
  [o.wakil, ...o.inti].filter(p => p[0]).forEach(p => tambah('BSO', p[0], p[1], `${p[3]} ${o.nama}`));
  o.komisi.forEach(c => { if (c.kepala[0]) tambah('BSO', c.kepala[0], c.kepala[1], `${c.kepala[3] || 'Kepala'} ${c.nama} ${o.nama}`); c.staff.forEach(s => tambah('BSO', s.nama, s.nim, `${s.jabatan || c.peran || 'Staff'} ${c.nama} ${o.nama}`)); });
});

/* ---------- Struktur ---------- */
const st = { lem: 'BPH', unit: 'kesekjenan', q: '' };
// Letak foto dari panel admin: "x y perbesaran". Titik tumpu sama dengan posisi, jadi foto tidak pernah lepas dari bingkainya.
const letak = a => { const [x, y, z] = String(a || '').split(' ').map(Number); return z >= 1 ? ` style="object-position:${x}% ${y}%;transform-origin:${x}% ${y}%;scale:${z}"` : ''; };
// Foto Drive diminta seukuran bingkainya, bukan selalu 1600 piksel; foto yang diperbesar lewat panel mendapat ukuran lebih besar.
const potret = (f, a) => f.replace('sz=w1600', `sz=h${Math.min(1600, Math.round(900 * (+String(a || '').split(' ')[2] || 1)))}`);
const pilihan = (f, ukuran) => f.includes('sz=w1600') ? ` srcset="${[800, 1200, 1600].map(w => `${esc(f.replace('w1600', 'w' + w))} ${w}w`)}" sizes="${ukuran}"` : '';
const foto = ([nama, , f, , a]) => f ? `<span class="bk"><img src="${esc(potret(f, a))}" width="178" height="242" loading="lazy" alt="Foto ${esc(nama)}"${letak(a)}></span>` : `<div class="no" aria-hidden="true">${esc((nama || '?')[0])}</div>`;
const orang = (p, jab) => `<div class="p">${foto(p)}<h4>${esc(p[0])}</h4><p>${esc(jab)}</p>${p[1] ? `<p class="mute num">NIM ${esc(p[1])}</p>` : ''}</div>`;
const grup = (f, judul, a) => !f ? '' : `<figure><span class="bk"><img src="${esc(f)}"${pilihan(f, '(max-width:1060px) 94vw, 970px')} width="1600" height="900" loading="lazy" alt="Foto Bersama ${esc(judul)}"${letak(a)}></span><figcaption>Foto Bersama ${esc(judul)}</figcaption></figure>`;
const daftar = (arr, ket) => `<ul class="st">${arr.map(s => `<li><span>${esc(s.nama)}</span><span class="mute num">${s.nim}</span>${ket(s) ? `<small>${esc(ket(s))}</small>` : ''}</li>`).join('')}</ul>`;
const puncak = (p, jab) => `<div class="ketua">${foto(p)}<div><p>${esc(jab)}</p><h3>${esc(p[0])}</h3>${p[1] ? `<p class="mute num">NIM ${esc(p[1])}</p>` : ''}</div></div>`;

// Penampang reservoir di belakang program kerja. Lipatannya periodik supaya lapisan antar-kartu menyambung; kontak gas, minyak, dan air datar.
const lapis = (() => {
  const n = 40, k = x => (1 - Math.cos(2 * Math.PI * (x - .2))) / 2;
  const bidang = (y, bawah = '100%') => `clip-path:polygon(${Array.from({ length: n + 1 }, (_, i) => `${i / n * 100}% ${y(k(i / n))}`)},100% ${bawah},0 ${bawah})`;
  const lipat = (a, b) => t => `calc(${(a * (1 - t) + 100 * t).toFixed(2)}% - ${(b * t).toFixed(1)}px)`, datar = (y, a, b) => t => `max(${y},${lipat(a, b)(t)})`;
  return [['penudung', bidang(lipat(5, 128))], ['gas', bidang(lipat(17, 62))], ['minyak', bidang(datar('42%', 17, 62))], ['air', bidang(datar('calc(100% - 88px)', 17, 62))], ['induk', bidang(t => `calc(100% - ${(46 - 34 * t).toFixed(1)}px)`)]]
    .map(([c, gaya]) => `<i class="${c}" style="${gaya}"></i>`).join('');
})();
const menara = '<svg class="rig" viewBox="0 0 62 84" width="62" height="84" aria-hidden="true"><path d="M12 80 26 8h10l14 72M16 60h30M19.5 42h23M23 25h16M16 60l26.5-18M46 60 19.5 42M19.5 42 39 25M42.5 42 23 25M31 8v72" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 2h14v7H24zM4 78h54v5H4zM42 68h14v10H42z" fill="currentColor"/></svg>';
// kelompok: [[judul, [{nama, keterangan}]]]; judul kosong = satu daftar tanpa pembagian
const proker = kelompok => {
  const ada = kelompok.filter(([, isi]) => (isi || []).length);
  if (!ada.length) return '<div class="skb"><h3>Program Kerja</h3><p class="mute">Daftar program kerja belum diisi.</p></div>';
  return `<div class="prk rise"><div class="prj"><h3>Program Kerja</h3><p class="num">${ada.reduce((n, [, isi]) => n + isi.length, 0)} program</p>
    <ul class="ket">${[['penudung', 'Batuan penudung'], ['gas', 'Gas'], ['minyak', 'Minyak'], ['air', 'Air'], ['induk', 'Batuan induk']].map(([c, n]) => `<li><i class="${c}"></i>${n}</li>`).join('')}</ul></div>
    <div class="klp">${ada.map(([judul, isi]) => `<div><div class="atas">${menara}<h4>${esc(judul)}</h4></div><div class="bumi">${lapis}<ul class="sumur" style="--n:${isi.length}">${isi.map((p, i) => `<li style="--i:${i}"><b>${esc(p.nama)}</b>${p.keterangan ? `<p>${esc(p.keterangan)}</p>` : ''}</li>`).join('')}</ul></div></div>`).join('')}</div></div>`;
};
const kolom = (judul, p, jab, isi = '') => `<div class="div"><h3>${esc(judul)}</h3>${orang(p, jab)}${isi}</div>`;
const album = (...foto) => `<div class="album">${foto.map(f => grup(...f)).join('')}</div>`;

function bagianKesekjenan() {
  const k = BPH.kesekjenan;
  return `<h2>${esc(KS.judul)}</h2>
  ${puncak(k.sekjen, J.sekjen)}
  <div class="cols" style="--n:${k.inti.length}">${k.inti.map(p => orang(p, p[3])).join('')}</div>
  <div class="skb"><h3>${esc(KS.judulSekben)}</h3><p class="mute">${esc(KS.keteranganSekben)}</p>
  ${daftar(BPH.departemen.map(d => ({ nama: d.sekben[0], nim: d.sekben[1], d })), s => jabSekben(s.d))}</div>
  ${proker(k.proker.map(x => [x.kelompok, x.daftar]))}${album([k.foto, KS.menu, k.atur], [k.fotoSekben, KS.fotoSekben, k.aturSekben])}`;
}
const bagianDept = d => `<h2>${esc(d.nama)}</h2>
  ${puncak(d.kepala, `${J.kepalaDepartemen} ${d.singkat}`)}
  <div class="cols" style="--n:${1 + d.divisi.length}">${kolom(J.kolomSekben, d.sekben, jabSekben(d))}${d.divisi.map(v => kolom(v.nama, v.kepala, `${J.kepalaDivisi} ${v.singkat}`, daftar(v.staff, s => s.ahli ? J.staffAhli : ''))).join('')}</div>
  ${proker(d.divisi.map(v => [v.nama, v.proker]))}${album([d.foto, `Departemen ${d.nama}`, d.atur], ...d.divisi.map(v => [v.foto, v.nama, v.atur]))}`;
const bagianKomisi = l => puncak(l.ketua, l.label) +
  `<div class="cols" style="--n:${l.komisi.length}">${l.komisi.map(c => kolom(c.nama, c.kepala, c.kepala[3], daftar(c.staff, () => c.peran))).join('')}</div>
  ${proker([['', l.proker]])}${album([l.foto, l.fotoJudul, l.atur])}`;

// Tanpa foto, orang (atau jabatan yang belum terisi) tampil sebagai kotak kecil, bukan bingkai foto kosong.
const kotakBso = (jab, p = []) => p[0] ? `<div class="simpul"><p>${esc(jab)}</p><h4>${esc(p[0])}</h4>${p[1] ? `<p class="num">NIM ${esc(p[1])}</p>` : ''}</div>` : `<div class="simpul"><h4>${esc(jab)}</h4></div>`;
const barisDivisi = (jab, nama, nim) => `<p>${esc(jab)}</p><h4>${esc(nama)}</h4>${nim ? `<p class="num">NIM ${esc(nim)}</p>` : ''}`;
const kotakDivisi = c => !c.kepala[0] && !c.staff.length ? `<div class="simpul divisi-nama"><h3>${esc(c.nama)}</h3></div>` : `<div class="simpul divisi-isi"><h3>${esc(c.nama)}</h3>${c.kepala[0] ? `<div>${barisDivisi(c.kepala[3], c.kepala[0], c.kepala[1])}</div>` : ''}${c.staff.map(s => `<div>${barisDivisi(s.jabatan || c.peran || 'Staff', s.nama, s.nim)}</div>`).join('')}</div>`;
const atasBso = (p, jab = '') => p[0] && p[2] ? puncak(p, p[3] || jab) : p[0] || p[3] ? `<div class="ketua">${kotakBso(p[3] || jab, p)}</div>` : '';
// Di bawah wakil: sekretaris di kiri, bendahara di kanan; garis tengahnya lurus dari wakil ke divisi.
const barisInti = o => {
  const t = Math.ceil(o.inti.length / 2), isi = o.inti.map(p => p[0] && p[2] ? orang(p, p[3]) : kotakBso(p[3], p));
  if (isi.length) isi.splice(t, 0, '<i class="poros"></i>');
  return atasBso(o.wakil) + (isi.length ? `<div class="cols inti" style="--t:${t}">${isi.join('')}</div>` : '');
};
const bagianBso = o => `<div class="glass panel bso"><div class="nama">${o.logo ? `<img src="${esc(o.logo)}" width="401" height="567" loading="lazy" alt="Logo ${esc(o.nama)}">` : ''}<div><h3>${esc(o.nama)}</h3><p class="mute">${esc(o.kepanjangan)}</p></div></div>
  ${o.judulInti ? `<h3 class="jd">${esc(o.judulInti)}</h3>` : ''}${atasBso(o.ketua, o.label)}${barisInti(o)}${o.komisi.length ? `<div class="turun">${o.judulDivisi ? `<h3>${esc(o.judulDivisi)}</h3>` : ''}</div><div class="cols divisi" style="--n:${Math.min(5, o.komisi.length)}">${o.komisi.map(c => !c.kepala[2] ? kotakDivisi(c) : c.kepala[0] ? kolom(c.nama, c.kepala, c.kepala[3], c.staff.length ? daftar(c.staff, s => s.jabatan || c.peran) : '') : `<div class="div"><h3>${esc(c.nama)}</h3>${daftar(c.staff, s => s.jabatan || c.peran)}</div>`).join('')}</div>` : ''}
  ${o.ketua[3] || o.inti.length || o.komisi.length ? '' : '<p class="mute kosongan">Susunan pengurus belum diisi.</p>'}${(o.proker || []).length ? proker([['', o.proker]]) : ''}${o.foto ? album([o.foto, o.fotoJudul || o.nama, o.atur]) : ''}</div>`;

// Ikon menu unit menurut id-nya; unit baru atau yang berganti nama memakai tetes minyak.
const IKON = {
  kesekjenan: 'M6 4h12v16H6zM9 9h6M9 13h6M9 17h3',
  eksternal: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9S9 6 12 3Z',
  internal: 'M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM3 19c0-3.5 2.5-5.5 6-5.5s6 2 6 5.5M16 5.3a3 3 0 0 1 0 5.4M17.5 14c2.2.7 3.5 2.4 3.5 5',
  medkominfo: 'M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6Z',
  psda: 'M2 9l10-5 10 5-10 5zM6 11.5V16c3.5 3 8.5 3 12 0v-4.5M22 9v6',
  kaderisasi: 'M5 21V4M5 5c5-3 8 3 14 0v9c-6 3-9-3-14 0',
  kewirausahaan: 'M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6',
};
const ikon = id => `--ik:url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#eaf4fc" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IKON[id] || 'M12 3c4 5 6.5 8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 11 8 8 12 3Z'}"/></svg>`)}')`;

function gambarStruktur() {
  pressed($('lem'), st.q ? '' : st.lem);
  const q = st.q.toLowerCase(), l = LEMBAGA[st.lem], anggota = semua.filter(p => p.lembaga === st.lem);
  if (q) {
    const hasil = semua.filter(p => `${p.nama} ${p.nim} ${p.jabatan}`.toLowerCase().includes(q));
    $('struk').innerHTML = `<div class="intro"><h2>Hasil untuk "${esc(st.q)}"</h2><p class="num mute">${hasil.length} / ${semua.length} pengurus</p></div>` +
      (hasil.length ? `<table><thead><tr><th>Nama</th><th>NIM</th><th>Jabatan</th><th>Lembaga</th></tr></thead><tbody>${hasil.map(p => `<tr><td>${esc(p.nama)}</td><td class="num">${p.nim}</td><td>${esc(p.jabatan)}</td><td>${p.lembaga}</td></tr>`).join('')}</tbody></table>`
        : `<div class="kosong glass"><h3>Pengurus tidak ditemukan</h3><p>Periksa ejaan nama atau NIM, lalu coba lagi.</p></div>`);
    return;
  }
  // Divisi BSO hanya menampilkan namanya; jumlah pengurusnya diisi lewat "jumlah" di data/bso.json.
  const banyak = st.lem === 'BSO' ? l.organisasi.reduce((n, o) => n + [o.ketua, o.wakil, ...o.inti].filter(p => p[0]).length + o.komisi.reduce((m, c) => m + (c.jumlah || !!c.kepala[0] + c.staff.length), 0), 0) : anggota.length;
  const intro = `<div class="intro"><div><h2>${esc(l.judul)}</h2><p>${esc(l.teks)}</p></div>${banyak ? `<div><b class="fig num">${banyak}</b><p>Aktif Terdaftar</p></div>` : ''}</div>`;
  if (st.lem === 'BSO') { $('struk').innerHTML = intro + l.organisasi.map(bagianBso).join(''); return; }
  if (st.lem !== 'BPH') { $('struk').innerHTML = intro + `<div class="glass panel">${bagianKomisi(l)}</div>`; return; }
  const jml = d => 2 + d.divisi.reduce((n, v) => n + 1 + v.staff.length, 0);
  const unit = [['kesekjenan', KS.menu, 1 + BPH.kesekjenan.inti.length], ...BPH.departemen.map(d => [d.id, d.singkat, jml(d)])];
  $('struk').innerHTML = intro + puncak(BPH.ketua, J.ketua) +
    `<div id="viewer" class="glass"><div class="unit" role="group" aria-label="Kesekjenan dan departemen himpunan">${unit.map(([id, n, c]) => `<button class="btn" id="u-${id}" data-v="${id}" style="${ikon(id)}" aria-pressed="${id === st.unit}"><span>${esc(n)}<small>${c} pengurus</small></span></button>`).join('')}</div>
    <div class="dep">${st.unit === 'kesekjenan' ? bagianKesekjenan() : bagianDept(BPH.departemen.find(d => d.id === st.unit))}</div></div>`;
}
$('struk').onclick = e => { const b = e.target.closest('.unit button'); if (b) { const x = b.parentElement.scrollLeft; st.unit = b.dataset.v; gambarStruktur(); document.querySelector('.unit').scrollLeft = x; $('u-' + st.unit).focus({ preventScroll: true }); } };
$('lem').onclick = e => { if (e.target.dataset.v) { st.lem = e.target.dataset.v; st.q = $('cari').value = ''; gambarStruktur(); } };
$('cari').oninput = e => { st.q = e.target.value.trim(); gambarStruktur(); };

/* ---------- Arsip ---------- */
const isi = (sel, arr) => sel.insertAdjacentHTML('beforeend', [...new Set(arr)].sort().map(v => `<option>${esc(v)}</option>`).join(''));
isi($('atipe'), ARSIP.map(a => a.tipe)); isi($('atahun'), ARSIP.map(a => a.tahun).filter(Boolean));
const kunci = [...new Set(ARSIP.flatMap(a => a.kunci || []))].slice(0, 16);
$('akunci').innerHTML = kunci.length ? 'Kata Kunci Populer: ' + kunci.map(k => `<button data-k="${esc(k)}">${esc(k)}</button>`).join('') : '';
$('akunci').onclick = e => { if (e.target.dataset.k) { $('acari').value = e.target.dataset.k; gambarArsip(); } };
function gambarArsip() {
  const q = $('acari').value.trim().toLowerCase(), t = $('atipe').value, y = $('atahun').value;
  const h = ARSIP.filter(a => (!t || a.tipe === t) && (!y || String(a.tahun) === y) && `${a.judul} ${a.penulis} ${(a.kunci || []).join(' ')}`.toLowerCase().includes(q));
  $('arsip').innerHTML = h.length ? [...new Set(h.map(a => a.tipe))].map(t => `<h2 class="ars-h">${esc(t)}</h2><ul class="ars">${h.filter(a => a.tipe === t).map(a => `<li><h3><a href="${/^https:\/\//.test(a.url) ? esc(a.url) : '#archives'}" target="_blank" rel="noopener">${esc(a.judul)}</a></h3><p class="mute">${esc([a.penulis, a.tahun].filter(Boolean).join(', '))}${a.kunci?.length ? `<span>${esc(a.kunci.join(', '))}</span>` : ''}</p></li>`).join('')}</ul>`).join('')
    : `<div class="kosong glass"><h2>Arsip Tidak Ditemukan</h2><p>Kriteria kata kunci pencarian Anda tidak cocok dengan katalog kami. Coba periksa kembali ejaan atau pilih filter yang berbeda.</p></div>`;
}
['acari', 'atipe', 'atahun'].forEach(i => $(i).oninput = gambarArsip);

/* ---------- Agenda ---------- */
const hariIni = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
// Tanggal boleh hanya bulan ("2026-09") bila harinya belum diketahui.
const tgl = s => new Date((s + '-01').slice(0, 10) + 'T12:00:00').toLocaleDateString('id-ID', { day: s.length > 7 ? 'numeric' : undefined, month: 'long', year: 'numeric' });
const di = a => a.tempat ? `, ${esc(a.tempat)}` : '';
const depan = AGENDA.filter(a => a.tanggal >= hariIni.slice(0, a.tanggal.length)).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
const lalu = AGENDA.filter(a => a.tanggal < hariIni.slice(0, a.tanggal.length)).sort((a, b) => b.tanggal.localeCompare(a.tanggal));
const isiGaleri = a => [a.foto.length && `${a.foto.length} foto`, a.video.length && `${a.video.length} video`].filter(Boolean).join(', ');
const putar = (src, judul) => `<iframe src="${esc(src)}" title="${esc(judul)}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
let evf = depan.length ? 'next' : 'past';
function gambarAgenda() {
  pressed($('evf'), evf);
  const d = evf === 'next' ? depan : lalu;
  $('ev').innerHTML = d.length ? d.map(a => `<article class="ev glass rise">${a.foto.length ? `<div class="im"><img src="${esc(a.foto[0])}" width="978" height="548" loading="lazy" alt="${esc(a.judul)}"${letak(a.fotoAtur)}></div>` : ''}
    <div><p class="mute"><time datetime="${a.tanggal}">${tgl(a.tanggal)}</time>${di(a)}</p><h2>${esc(a.judul)}</h2><p>${esc(a.teks)}</p>${a.foto.length + a.video.length ? `<button class="btn" data-i="${AGENDA.indexOf(a)}">Dokumentasi Kegiatan (${isiGaleri(a)})</button>` : ''}</div></article>`).join('')
    : `<div class="kosong glass"><h2>Agenda Kosong</h2><p>Saat ini belum ada kegiatan terdaftar untuk kategori ini. Kontak Admin untuk pembaruan agenda.</p></div>`;
}
$('evf').onclick = e => { if (e.target.dataset.v) { evf = e.target.dataset.v; gambarAgenda(); } };
$('ev').onclick = e => {
  const b = e.target.closest('[data-i]'); if (!b) return;
  const a = AGENDA[b.dataset.i], n = a.foto.length + a.video.length;
  $('dlgi').innerHTML = `<div class="dt"><div><h2 id="dj">${esc(a.judul)}</h2><p class="mute">${tgl(a.tanggal)}${di(a)}</p></div><button class="btn" data-tutup>Tutup</button></div>
    <div class="gal" tabindex="0" aria-label="Galeri foto">${a.foto.map((f, i) => `<img src="${esc(f)}" alt="${esc(a.judul)}, foto ${i + 1}">`).join('')}${a.video.map(v => putar(v, 'Video ' + a.judul)).join('')}</div>
    <div class="gn"><button class="btn" data-d="-1">Sebelumnya</button><button class="btn" data-d="1">Berikutnya</button><span class="num mute" id="gi">1 / ${n}</span></div><p class="dd">${esc(a.teks)}</p>`;
  $('dlg').showModal();
  const g = $('dlgi').querySelector('.gal'), pos = () => Math.round(g.scrollLeft / g.clientWidth);
  const geser = d => g.scrollTo({ left: ((pos() + d + n) % n) * g.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  g.onscroll = () => $('gi').textContent = `${pos() + 1} / ${n}`;
  $('dlgi').onclick = x => { if (x.target.dataset.d) geser(+x.target.dataset.d); if ('tutup' in x.target.dataset) $('dlg').close(); };
  $('dlg').onkeydown = x => { const d = { ArrowLeft: -1, ArrowRight: 1 }[x.key]; if (d) { x.preventDefault(); geser(d); } };
};
$('dlg').onclose = () => $('dlgi').innerHTML = '';   // menghentikan video yang masih berputar
$('dlg').onclick = e => { if (e.target === $('dlg')) $('dlg').close(); };
$('pita').innerHTML = [['kesekjenan', KS.menu, BPH.kesekjenan.foto, BPH.kesekjenan.atur], ['kesekjenan', KS.fotoSekben, BPH.kesekjenan.fotoSekben, BPH.kesekjenan.aturSekben], ...BPH.departemen.map(d => [d.id, 'Departemen ' + d.nama, d.foto, d.atur]),
  ...['DPH', 'KESENATORAN'].map(k => ['', LEMBAGA[k].fotoJudul, LEMBAGA[k].foto, LEMBAGA[k].atur, k])].filter(x => x[2]).map(([id, n, f, a, lem = 'BPH']) => `<a href="#structure" data-lem="${lem}" data-unit="${id || 'kesekjenan'}"><span class="im"><img src="${esc(f)}"${pilihan(f, 'min(86vw,760px)')} width="878" height="339" loading="lazy" alt="Foto Bersama ${esc(n)}"${letak(a)}></span><span>Foto Bersama ${esc(n)}</span></a>`).join('');
$('pita').onclick = e => { const a = e.target.closest('a'); if (a) { Object.assign(st, { lem: a.dataset.lem, unit: a.dataset.unit, q: '' }); $('cari').value = ''; gambarStruktur(); } };
document.querySelectorAll('[data-geser]').forEach(b => b.onclick = () => $('pita').scrollBy({ left: b.dataset.geser * ($('pita').firstElementChild.offsetWidth + 16), behavior: 'smooth' }));
$('dekat').innerHTML = depan.length ? depan.slice(0, 3).map(a => `<p><b>${esc(a.judul)}</b>, ${tgl(a.tanggal)}${di(a)}</p>`).join('') : '<p>Tidak ada agenda terdekat yang dijadwalkan</p>';

/* ---------- Hall of Fame ---------- */
const KAT = Object.fromEntries(Object.entries(TULISAN.kategori).map(([k, v]) => [k, v.nama]));
// El Petrovandra: prestasi berbentuk "jenis | baris utama | baris kecil"; jenisnya menentukan bagian tempat kartunya tampil.
const JENIS = ['Staff of The Year', 'Department of The Year', 'Best Staff of The Departemen', 'Staff of The Month'];
const jenisEl = r => JENIS.find(j => r[4].toLowerCase().startsWith(j.toLowerCase())) || JENIS[3];
// Tahun ikut di belakang jenisnya ("Staff of The Year 2026"), jadi tiap tahun punya judul bagian sendiri.
const judulEl = r => jenisEl(r) + (r[4].split('|')[0].match(/ \d{4}(?=\s*$)/) || [''])[0];
const barisEl = r => r[4].split('|').map(x => x.trim()).filter(x => x && x.toLowerCase() !== judulEl(r).toLowerCase()).map((x, i) => `<p class="${i ? 'mute sm' : 't'}">${esc(x)}</p>`).join('');
const kartuHof = r => {
  const [nama, nim, ang, kat, apa, oleh, f, a] = r, el = kat === 'EL';
  // Department of The Year: yang ditonjolkan departemennya, lalu nama kepala departemennya.
  if (el && jenisEl(r) === JENIS[1]) {
    const dep = apa.split('|')[1]?.trim() || '';
    return `<li class="glass rise"><h3>${esc(dep)}</h3><p class="mute sm">${esc(SITUS.kabinet)}</p><p class="k">${esc(KAT.EL.replace(/\(.*\)/, `(${judulEl(r)})`))}</p><p class="t">${esc(nama)}</p><p class="mute sm">Kepala ${esc(dep)}</p></li>`;
  }
  return `<li class="glass rise${apa.includes('\n') ? ' penuh' : ''}">${f && SITUS.fotoRekor ? `<div class="im"><img src="${esc(f)}" width="382" height="158" loading="lazy" alt="Poster apresiasi ${esc(nama)}"${letak(a)}></div>` : ''}
    <h3>${esc(nama)}</h3>${nim ? `<p class="mute sm num">NIM ${esc(nim)}, Angkatan ${esc(ang)}</p>` : ''}<p class="k">${esc(el ? KAT.EL.replace(/\(.*\)/, `(${judulEl(r).replace(/ of The Departemen.*/, '')})`) : KAT[kat])}</p>${el ? barisEl(r) : `<p class="t">${esc(apa)}</p>${oleh && kat === 'KETUPLAK' ? `<p class="mute sm">Penyelenggara: ${esc(oleh)}</p>` : ''}`}</li>`;
};
let hf = '';
function gambarHof() {
  pressed($('hf'), hf);
  const d = REKOR.filter(r => !hf || r[3] === hf), el = d.filter(r => r[3] === 'EL');
  const bagian = (judul, isi, c = '') => isi.length ? `${judul ? `<h2 class="tk">${esc(judul)}</h2>` : ''}<ul class="hof ${c}">${isi.map(kartuHof).join('')}</ul>` : '';
  $('hn').textContent = `${d.length} rekor`;
  const isiEl = t => el.filter(r => judulEl(r) === t), jenis = j => [...new Set(el.filter(r => jenisEl(r) === j).map(judulEl))].sort().reverse();
  // Staff dan Department of The Year pada tahun yang sama tampil berdampingan.
  const tahun = [...new Set([...jenis(JENIS[0]), ...jenis(JENIS[1])].map(t => t.match(/ \d{4}$|$/)[0]))].sort().reverse();
  const puncak = tahun.map(y => `<div class="pasang">${[JENIS[0], JENIS[1]].map(j => isiEl(j + y)).map(x => x.length ? `<div>${bagian(judulEl(x[0]), x, 'puncak')}</div>` : '').join('')}</div>`).join('');
  const kabinet = isi => isi.length ? `<p class="kbn">${esc(SITUS.kabinet)}</p>` : '', milik = k => d.filter(r => r[3] === k);
  $('hof').innerHTML = kabinet(el) + puncak + JENIS.slice(2).map((j, i) => jenis(j).map(t => bagian(t, isiEl(t), i ? '' : 'best')).join('')).join('')
    + bagian(hf ? '' : KAT.LOMBA, milik('LOMBA')) + (hf ? kabinet(milik('KETUPLAK')) : '') + bagian(hf ? '' : KAT.KETUPLAK, milik('KETUPLAK'));
}
$('hf').onclick = e => { if ('v' in e.target.dataset) { hf = e.target.dataset.v; gambarHof(); } };

/* ---------- Beranda, kontak, navigasi, jam ---------- */
$('pilar').innerHTML = (SITUS.misi.pilar || []).map(p => `<li><div><span class="mute sm">${esc(p.label)}</span><h3>${esc(p.nama)}</h3></div><p>${esc(p.teks)}</p></li>`).join('');
$('vid').hidden = !SITUS.video.length;
$('vid').lastElementChild.innerHTML = SITUS.video.map(v => `<li>${putar(v.src, v.judul)}<h3>${esc(v.judul)}</h3>${v.keterangan ? `<p class="mute">${esc(v.keterangan)}</p>` : ''}</li>`).join('');
$('surel').textContent = KONTAK.email.alamat; $('surel').href = 'mailto:' + KONTAK.email.alamat;
const telp = n => 'tel:' + String(n).replace(/[^\d+]/g, '').replace(/^0/, '+62');
$('narahubung').innerHTML = (KONTAK.narahubung.daftar || []).map(o => `<li><span>${esc(o.nama)}</span><a href="${telp(o.nomor)}">${esc(o.nomor)}</a></li>`).join('');
$('sosial').innerHTML = (KONTAK.sosial.daftar || []).filter(o => /^https:\/\//.test(o.tautan)).map(o => `<li><a href="${esc(o.tautan)}" target="_blank" rel="noopener"><b>${esc(o.nama)}</b><span>${esc(o.akun)}</span><span>${esc(o.keterangan)}</span></a></li>`).join('');
$('stats').innerHTML = [['structure', semua.filter(p => p.lembaga !== 'BSO').length], ['archives', ARSIP.length], ['events', AGENDA.length], ['halloffame', REKOR.length]]
  .map(([h, n], i) => [h, n, TULISAN.statistik[i] || {}]).map(([h, n, t]) => `<a href="#${h}"><b class="num">${n}</b><span>${esc(t.nama)}</span><small>${esc(t.keterangan)}</small></a>`).join('');
const halaman = [...document.querySelectorAll('[data-page]')];
/* muncul saat digulir */
const lihat = new IntersectionObserver(x => x.forEach(i => { if (i.isIntersecting) { i.target.classList.add('in-view'); lihat.unobserve(i.target); } }), { rootMargin: '0px 0px -6% 0px' });
const pantau = () => document.querySelectorAll('.rise:not(.in-view)').forEach(e => lihat.observe(e));
new MutationObserver(pantau).observe($('isi'), { childList: true, subtree: true });
/* tampilan gelap/terang */
const tampil = v => { v ? document.documentElement.dataset.look = v : delete document.documentElement.dataset.look; $('look').textContent = v ? 'Gelap' : 'Terang'; };
let look = ''; try { look = localStorage.getItem('hmmg-look') || ''; } catch {}
tampil(look);
$('look').onclick = () => { look = look ? '' : 'light'; tampil(look); try { localStorage.setItem('hmmg-look', look); } catch {} };
function rute(awal) {
  const h = location.hash.replace(/^#\/?/, '') || 'home';   // tautan lama "#/structure" tetap berlaku
  if (h === 'isi') return;
  const p = halaman.find(x => x.dataset.page === h) || halaman[0];
  halaman.forEach(x => x.hidden = x !== p);
  document.querySelectorAll('#nav a').forEach(a => a.hash === '#' + p.dataset.page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  tutupMenu();
  if (awal !== true) { scrollTo(0, 0); p.querySelector('h1').focus({ preventScroll: true }); }
}
const tutupMenu = () => { $('nav').classList.remove('open'); $('menu').setAttribute('aria-expanded', 'false'); };
$('menu').onclick = () => $('menu').setAttribute('aria-expanded', $('nav').classList.toggle('open'));
addEventListener('keydown', e => { if (e.key === 'Escape' && $('nav').classList.contains('open')) { tutupMenu(); $('menu').focus(); } });
$('skip').onclick = e => { e.preventDefault(); halaman.find(x => !x.hidden).querySelector('h1').focus(); };
addEventListener('hashchange', rute);
// Lima ketukan cepat pada logo kaki halaman membuka panel admin. Hanya jalan pintas: pengamannya kata sandi yang diperiksa server.
let ketuk = [];
document.querySelector('footer .b img').onclick = () => { const t = Date.now(); ketuk = [...ketuk.filter(x => t - x < 2500), t]; if (ketuk.length > 4) { ketuk = []; import('./panel.js' + versi).then(m => m.buka()).catch(() => open('https://app.pagescms.org/', '_blank', 'noopener')); } };
const jam = () => $('jam').textContent = 'WIB ' + new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' });
jam(); setInterval(jam, 1000);
gambarStruktur(); gambarArsip(); gambarAgenda(); gambarHof(); rute(true); pantau();
}

// Gelombang: tiga lapis, tiap lapis dua periode yang sama agar geserannya menyambung tanpa jeda.
const ombak = [[1, 26, 2, 9, 34], [2, 17, 3, 8, 52], [2, 13, 5, 5, 72]].map(([a, h1, b, h2, y], i) => {
  let d = 'M0 200';
  for (let x = 0; x <= 2400; x += 20) { const t = x / 1200 * Math.PI * 2; d += `L${x} ${(y + h1 * Math.sin(a * t + i * 2) + h2 * Math.sin(b * t + i)).toFixed(1)}`; }
  return `<i><svg viewBox="0 0 2400 200" preserveAspectRatio="none"><path fill="currentColor" d="${d}L2400 200Z"/></svg></i>`;   // <i> yang bergeser: elemen HTML digerakkan GPU, svg tidak
}).join('');
// Kontur struktur: garis tertutup di sekitar ketua, tiap garis kelima lebih tebal seperti pada peta kontur.
document.querySelector('.peta').innerHTML = `<svg class="kontur" viewBox="0 0 1600 860" preserveAspectRatio="xMidYMid slice">${Array.from({ length: 17 }, (_, i) => {
  const r = 120 + i * 46, a = i / 16;
  return `<path d="M${Array.from({ length: 160 }, (_, j) => { const t = j / 80 * Math.PI, k = r * (1 + (.05 + .13 * a) * Math.sin(2 * t + .6) + .07 * a * Math.sin(3 * t + 1.9) + .035 * Math.sin(5 * t + i * .12)); return `${(800 + 1.45 * k * Math.cos(t)).toFixed(1)} ${(400 + .92 * k * Math.sin(t)).toFixed(1)}`; }).join('L')}Z"/>`;
}).join('')}</svg>`;
document.querySelectorAll('.head,.hero,.peta').forEach(e => e.insertAdjacentHTML('beforeend', `<div class="laut" aria-hidden="true">${ombak}</div>`));

// Ponsel dan tablet: gerak hias kecil yang harus digambar prosesor cukup 12 kali per detik, dan berhenti selama layar digulir atau di luar layar.
if (matchMedia('(pointer:coarse)').matches) {
  const hias = new Set(['riak', 'arus', 'apung', 'alir']); let jalan = [], gulir = 0;
  const ambil = () => document.getAnimations().forEach(a => { if (hias.has(a.animationName) && a.playState === 'running') { a.pause(); jalan.push(a); } });
  ambil(); addEventListener('animationstart', e => { if (hias.has(e.animationName)) ambil(); });
  addEventListener('scroll', () => gulir = performance.now(), { passive: true });
  setInterval(() => {
    const t = performance.now(); if (document.hidden || t - gulir < 150) return;
    jalan = jalan.filter(a => a.playState !== 'idle' && a.effect.target.isConnected);
    jalan.filter(a => { const r = a.effect.target.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; }).forEach(a => a.currentTime = t);
  }, 80);
}

// Angka statistik menghitung naik sekali ketika pertama terlihat.
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const lihat = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; lihat.disconnect(); const t0 = performance.now(), b = [...e.target.querySelectorAll('b')].map(x => [x, +x.textContent]);
    const naik = t => { const k = Math.min(1, Math.max(0, t - t0) / 1100); b.forEach(([x, n]) => x.textContent = Math.round(n * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(naik); };
    requestAnimationFrame(naik);
  }, { threshold: .4 });
  lihat.observe(document.getElementById('stats'));
}
