/* Panel admin (foto struktural, Hall of Fame, agenda, arsip): dibuka lewat lima ketukan pada logo kaki halaman. Kata sandi diperiksa dan penyimpanan dilakukan server di netlify/functions/panel.mjs. */
// shortcut: nama pengurus, jabatan, dan isian lain lewat Pages CMS. Ganti REPO (di sini dan di server) bila repositori dipindahkan.
const REPO = 'Nandamlna/Web-HMMG-PETROVANDRA', API = 'https://hmmg-petrovandra.netlify.app/api/panel', INGAT = 'hmmg-sandi';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const di = (o, jalur) => jalur.reduce((x, k) => x?.[k], o);
const simpanan = f => { for (const s of ['localStorage', 'sessionStorage']) try { const v = f(window[s], s); if (v) return v; } catch {} };
let sandi = '', data = {}, slot = [], draf = new Map(), kini = 0, kotak, sibuk = false, tab = 'foto', pilih = -1, borang = {}, asal = '', termuat = {};

/* ---------- Server ---------- */
async function kirim(ubah) {
  // Tanpa header tambahan, supaya browser tidak mengirim permintaan pendahuluan yang ikut dihitung pembatas.
  const r = await fetch(API, { method: 'POST', body: JSON.stringify({ sandi, ubah }) }).catch(() => { throw Error('Server panel tidak bisa dihubungi, atau terlalu banyak percobaan. Tunggu satu menit, lalu coba lagi.'); });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(j.pesan || (r.status === 429 ? 'Terlalu banyak percobaan. Tunggu satu menit.' : `Server panel bermasalah (kode ${r.status}).`));
  Object.assign(data, j);
}

/* ---------- Daftar foto ---------- */
function susun() {
  slot = [];
  const T = TULISAN.jabatan, KS = TULISAN.kesekjenan;
  const o = (grup, file, jalur, jab) => slot.push({ grup, file, jalur, k: 'foto', nama: di(data[file], jalur).nama, jab });
  const b = (grup, file, jalur, k, nama) => slot.push({ grup, file, jalur, k, nama, bersama: true });
  const { ketua, kesekjenan: s, departemen } = data.bph;
  if (ketua) o('Ketua Himpunan', 'bph', ['ketua'], T.ketua);
  o(KS.menu, 'bph', ['kesekjenan', 'sekjen'], T.sekjen);
  s.inti.forEach((p, i) => o(KS.menu, 'bph', ['kesekjenan', 'inti', i], p.jabatan));
  b(KS.menu, 'bph', ['kesekjenan'], 'fotoBersama', KS.menu); b(KS.menu, 'bph', ['kesekjenan'], 'fotoSekben', KS.fotoSekben);
  departemen.forEach((d, i) => {
    const g = 'Departemen ' + d.singkat, j = ['departemen', i];
    o(g, 'bph', [...j, 'kepala'], `${T.kepalaDepartemen} ${d.singkat}`); o(g, 'bph', [...j, 'sekben'], `${T.sekben} ${d.singkat}`);
    d.divisi.forEach((v, n) => o(g, 'bph', [...j, 'divisi', n, 'kepala'], `${T.kepalaDivisi} ${v.singkat}`));
    b(g, 'bph', j, 'fotoBersama', g); d.divisi.forEach((v, n) => b(g, 'bph', [...j, 'divisi', n], 'fotoBersama', v.nama));
  });
  [['dph', 'DPH'], ['kesenatoran', 'KESENATORAN']].forEach(([f, g]) => {
    const l = data[f]; o(g, f, ['ketua'], l.ketua.jabatan);
    l.komisi.forEach((c, i) => o(g, f, ['komisi', i, 'kepala'], c.kepala.jabatan)); b(g, f, [], 'fotoBersama', l.fotoJudul);
  });
  (data.bso?.organisasi || []).forEach((l, n) => {
    const j = ['organisasi', n];
    [['ketua'], ['wakil'], ...l.inti.map((_, i) => ['inti', i])].forEach(x => { const p = di(l, x); if (p?.nama) o(l.nama, 'bso', [...j, ...x], p.jabatan); });
    b(l.nama, 'bso', j, 'fotoBersama', l.nama);
  });
}
const angka = a => { const n = String(a || '').split(' ').map(Number); return n.length === 3 && n.every(Number.isFinite) && n[2] >= 1 ? n : [50, 50, 1]; };
const asli = s => { const x = di(data[s.file], s.jalur); return { link: x[s.k + 'Link'] || '', atur: angka(x[s.k + 'Atur']), unggah: (x[s.k] || '').replace(/^\//, '') }; };
const isi = i => draf.get(i) || asli(slot[i]);
const beda = i => { const a = asli(slot[i]), d = draf.get(i); return d && (a.link !== d.link || a.atur.join() !== d.atur.join()); };
const alamat = d => GAMBAR(d.link) || (d.link ? '' : d.unggah);

/* ---------- Tampilan ---------- */
const $ = s => kotak.querySelector(s);
const kabar = (t, jenis = '') => { $('.kabar').textContent = t; $('.kabar').className = 'kabar ' + jenis; };
const gayaPanel = `#panel{width:min(980px,calc(100vw - 24px))}#panel .isi{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;padding:0 24px 24px}#panel .dt p{margin-top:4px}#panel .dt .btn{flex:none}
#panel label{display:block;font-weight:520;margin-bottom:18px}#panel label[hidden]{display:none}#panel label small{display:block;font-weight:400;color:var(--mute);font-size:15px;margin-top:6px}
#panel :is(input:not([type=range],[type=checkbox]),select,textarea){display:block;width:100%;margin-top:8px;padding-inline:14px;background:var(--soft);border:1px solid var(--line)}#panel select option,#panel optgroup{background:var(--bg);color:var(--ink)}
#panel textarea{font:inherit;color:inherit;border-radius:10px;padding-block:12px;min-height:112px;resize:vertical;line-height:1.45;overflow-wrap:anywhere}#panel .seg{padding:0 24px;margin-bottom:22px;border-bottom:1px solid var(--line)}:root[data-look=light] #panel input[type=date]{color-scheme:light}#panel input[type=date]{color-scheme:dark}
#panel .bing.b-rekor{aspect-ratio:382/158;width:100%}#panel .bing.b-agenda{aspect-ratio:16/9;width:100%}#panel .kecil{display:flex;flex-wrap:wrap;gap:10px;width:100%}#panel .kecil figure{width:92px}#panel .kecil :is(img,.x){width:92px;height:64px;object-fit:cover;border-radius:8px;background:var(--soft);display:grid;place-items:center;font-size:13px;color:var(--mute);text-align:center}#panel .kecil button{min-height:44px;width:100%;padding:0;border:0;background:none;font-size:15px;text-decoration:underline;text-underline-offset:3px}#panel .geser{width:100%}#panel .geser label{margin-bottom:6px}
#panel input[type=range]{display:block;width:100%;min-height:44px;margin:0;accent-color:var(--c2);background:none}#panel .cek{display:flex;gap:10px;align-items:center;font-weight:400}#panel .cek input{width:22px;min-height:22px;height:22px;flex:none}
#panel .lihat{align-self:start;display:grid;justify-items:center;gap:14px}#panel .bing{position:relative;overflow:hidden;border-radius:14px;touch-action:none;cursor:grab;background:var(--soft);aspect-ratio:3/4;width:min(100%,270px);display:grid;place-items:center}#panel .bing.lebar{aspect-ratio:878/339;width:100%}#panel .bing.utuh{aspect-ratio:16/9}#panel .bing:active{cursor:grabbing}
#panel .bing img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;user-select:none;-webkit-user-drag:none}#panel .bing p{padding:20px;color:var(--mute);text-align:center;font-size:15px}#panel .nm{text-align:center}#panel .nm b{display:block;font-size:19px;font-weight:520}
#panel .aksi{display:flex;flex-wrap:wrap;gap:12px;padding:18px 24px 24px;border-top:1px solid var(--line);align-items:center}#panel .kabar{flex:1 1 220px;font-size:15px;color:var(--mute)}#panel .kabar.salah{color:#ff9d8f}#panel .kabar.baik{color:var(--mark)}:root[data-look=light] #panel .kabar.salah{color:#a8210f}
#panel .btn:disabled{opacity:.45;pointer-events:none}#panel .masuk{padding:0 24px 24px;max-width:620px}
@media(max-width:760px){#panel .isi{grid-template-columns:minmax(0,1fr);gap:20px}#panel .lihat{order:-1;position:sticky;top:0;z-index:1;width:100%;padding:10px 0 12px;background:var(--bg);gap:8px}#panel .nm{display:none}#panel .bing:not(.lebar,.b-rekor,.b-agenda){width:150px}#panel .kabar:not(:empty){order:-1;flex-basis:100%}#panel .isi{padding-inline:18px}#panel .isi.data .lihat{order:0;position:static}#panel .seg{padding:0 18px;gap:0 20px}#panel .dt{padding:20px 18px 14px}}`;
const kepala = (judul, ket) => `<div class="dt"><div><h2>${judul}</h2><p class="mute">${ket}</p></div><button class="btn" data-tutup type="button">Tutup</button></div>`;

function gambarMasuk(pesan = '') {
  kotak.innerHTML = kepala('Panel admin', 'Masukkan kata sandi untuk mengatur foto pengurus, Hall of Fame, agenda, dan arsip.') + `<form class="masuk">
    <label>Kata sandi admin<input type="password" autocomplete="current-password" required></label>
    <label class="cek"><input type="checkbox">Ingat di perangkat ini. Jangan dicentang di komputer umum.</label>
    <button class="btn on">Masuk</button><p class="kabar" role="status" style="margin-top:16px"></p></form>`;
  if (pesan) kabar(pesan, 'salah');
  $('form').onsubmit = async e => {
    e.preventDefault(); const ingat = $('[type=checkbox]').checked; sandi = $('[type=password]').value;
    try { await muat(); simpanan((s, n) => { if ((n === 'localStorage') === ingat) s.setItem(INGAT, sandi); }); } catch (x) { kabar(x.message, 'salah'); }
  };
  $('[type=password]').focus();
}
async function muat() {
  kabar('Memuat data');
  await kirim();
  susun(); draf.clear(); kini = Math.min(kini, slot.length - 1); bukaData(-1); gambarTab();
}
const geseran = `<label>Perbesar<input type="range" data-a="2" min="1" max="4" step=".01"></label>
      <label>Geser kiri dan kanan<input type="range" data-a="0" min="0" max="100" step=".5"></label>
      <label style="margin:0">Geser atas dan bawah<input type="range" data-a="1" min="0" max="100" step=".5"></label>`;
const TAB = { foto: ['Foto Pengurus', 'Pilih foto, tempel link Drive, lalu geser fotonya sampai pas.'], rekor: [TULISAN.menu.halloffame.nama, 'Tambah, ubah, atau hapus penghargaan.'], agenda: [TULISAN.menu.events.nama, 'Tambah, ubah, atau hapus kegiatan beserta dokumentasinya.'], arsip: [TULISAN.menu.archives.nama, 'Tambah, ubah, atau hapus dokumen.'] };
const atas = () => kepala('Panel admin', TAB[tab][1]) + `<div class="seg" role="group" aria-label="Bagian panel">${Object.entries(TAB).map(([k, [n]]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${esc(n)}</button>`).join('')}</div>`;
function gambarTab() {
  tab === 'foto' ? gambarPanel() : gambarData();
  kotak.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (sibuk || b.dataset.tab === tab || !relakan()) return; tab = b.dataset.tab; bukaData(-1); gambarTab(); $(`[data-tab=${tab}]`).focus(); });
  $('[data-keluar]').onclick = () => { if (sibuk || !yakin()) return; simpanan(s => { s.removeItem(INGAT); }); sandi = ''; draf.clear(); bukaData(-1); gambarMasuk(); };
}
function gambarPanel() {
  kotak.innerHTML = atas() + `<div class="isi"><div>
      <label>Foto siapa<select></select></label>
      <label>Link Google Drive<input type="text" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://drive.google.com/file/d/..."><small>Akses berkasnya harus "Siapa saja yang memiliki link". Kosongkan untuk kembali ke foto bawaan.</small></label>
      ${geseran}<button class="btn" type="button" data-batal style="margin-top:14px">Batalkan perubahan foto ini</button></div>
    <div class="lihat"><div class="bing"></div><div class="nm"><b></b><span class="mute"></span></div></div></div>
    <div class="aksi"><button class="btn on" type="button" data-simpan>Simpan</button><p class="kabar" role="status"></p><a href="https://app.pagescms.org/${REPO}" target="_blank" rel="noopener">Ubah nama dan jabatan</a><button class="btn" type="button" data-keluar>Keluar</button></div>`;
  $('select').innerHTML = [...new Set(slot.map(s => s.grup))].map(g => `<optgroup label="${esc(g)}">${slot.map((s, i) => s.grup === g ? `<option value="${i}"></option>` : '').join('')}</optgroup>`).join('');
  $('select').onchange = e => { kini = +e.target.value; kabar(''); tampil(); };
  $('[type=text]').oninput = e => { ubah({ link: e.target.value.trim(), atur: [50, 50, 1] }); kabar(''); tampil(); };
  $('[data-batal]').onclick = () => { draf.delete(kini); kabar(''); tampil(); };
  $('[data-simpan]').onclick = simpan;
  pasangGeser(() => isi(kini).atur, atur => { ubah({ atur }); pasang(); });
  tampil();
}
// Penggeser dan seretan foto, dipakai tab foto maupun tab data.
function pasangGeser(baca, tulis) {
  kotak.querySelectorAll('[data-a]').forEach(r => r.oninput = () => { const a = [...baca()]; a[r.dataset.a] = +r.value; tulis(a); });
  const f = $('.bing'); let awal;
  f.onpointerdown = e => { const g = f.querySelector('img'); if (!g?.naturalWidth) return; f.setPointerCapture(e.pointerId); awal = { x: e.clientX, y: e.clientY, a: baca(), g }; };
  f.onpointermove = e => {
    if (!awal) return;
    const { width: w, height: h } = f.getBoundingClientRect(), { a, g } = awal, k = Math.max(w / g.naturalWidth, h / g.naturalHeight) * a[2];
    const geser = (p, d, lebih) => lebih < 1 ? p : +Math.min(100, Math.max(0, p - d / lebih * 100)).toFixed(1);
    tulis([geser(a[0], e.clientX - awal.x, g.naturalWidth * k - w), geser(a[1], e.clientY - awal.y, g.naturalHeight * k - h), a[2]]);
  };
  f.onpointerup = f.onpointercancel = () => awal = null;
}
function taruh([x, y, z]) {
  const g = $('.bing img');
  if (g) Object.assign(g.style, { objectPosition: `${x}% ${y}%`, transformOrigin: `${x}% ${y}%`, scale: z });
  kotak.querySelectorAll('[data-a]').forEach(r => r.value = [x, y, z][r.dataset.a]);
}
const ubah = d => { draf.set(kini, { ...isi(kini), ...d }); if (!beda(kini)) draf.delete(kini); };
function pasang() {
  taruh(isi(kini).atur);
  kotak.querySelectorAll('option').forEach(o => { const s = slot[o.value]; o.textContent = `${beda(+o.value) ? '● ' : ''}${s.bersama ? 'Foto bersama: ' : ''}${s.nama}${s.jab ? `, ${s.jab}` : ''}`; });
  $('[data-batal]').disabled = !draf.has(kini); $('[data-simpan]').disabled = sibuk || !draf.size;
  $('[data-simpan]').textContent = draf.size > 1 ? `Simpan ${draf.size} foto` : 'Simpan';
}
function tampil() {
  const s = slot[kini], d = isi(kini), f = $('.bing'), src = alamat(d);
  $('select').value = kini; if ($('[type=text]').value.trim() !== d.link) $('[type=text]').value = d.link;
  f.classList.toggle('lebar', !!s.bersama); f.classList.toggle('utuh', !!s.bersama && (s.file === 'bso' || s.jalur.includes('divisi'))); $('.nm b').textContent = s.nama; $('.nm span').textContent = s.jab || 'Foto bersama';
  const salah = t => { f.innerHTML = `<p>${t}</p>`; if (draf.has(kini)) draf.get(kini).rusak = true; };
  if (src) {
    if (draf.has(kini)) draf.get(kini).rusak = true;   // baru dianggap baik setelah fotonya benar-benar termuat
    f.innerHTML = `<img src="${esc(src)}" alt="Pratinjau foto ${esc(s.nama)}" draggable="false">`; const g = f.firstChild, i = kini;
    g.onload = () => { if (draf.has(i)) delete draf.get(i).rusak; };
    g.onerror = () => { if (i === kini && g.isConnected) salah('Foto tidak bisa dibuka. Di Google Drive, ubah aksesnya menjadi "Siapa saja yang memiliki link", lalu tempel lagi.'); };
  } else if (/\/folders\//.test(d.link)) salah('Itu link folder. Buka fotonya di Drive, lalu salin link foto tersebut.');
  else if (d.link) salah('Link ini tidak dikenali. Tempel link Google Drive milik satu foto.');
  else f.innerHTML = '<p>Belum ada foto.</p>';
  pasang();
}

/* ---------- Simpan ---------- */
async function simpan() {
  const rusak = [...draf].find(([, d]) => d.rusak);
  if (rusak) { kini = rusak[0]; tampil(); return kabar('Foto ini belum bisa dibuka, jadi belum disimpan. Periksa linknya.', 'salah'); }
  sibuk = true; pasang(); kabar('Menyimpan');
  try {
    await kirim([...draf].map(([i, d]) => { const { file, jalur, k } = slot[i]; return { file, jalur, k, nama: di(data[file], jalur).nama, link: d.link, atur: d.atur }; }));
    draf.clear();
    kabar('Tersimpan. Web berubah dalam 1 sampai 2 menit, lalu muat ulang halamannya.', 'baik');
  } catch (x) { kabar(x.message, 'salah'); }
  sibuk = false; pasang();
}

/* ---------- Data: Hall of Fame, agenda, arsip ---------- */
// [kunci, sebutan, jenis, keterangan]. "baris" = satu link per baris, "koma" = dipisah koma.
const DRIVE = 'Akses berkasnya harus "Siapa saja yang memiliki link".';
const ISIAN = {
  rekor: [['nama', 'Nama'], ['nim', 'NIM', 'nim'], ['angkatan', 'Angkatan', 'tahun'], ['kategori', 'Kategori', 'kategori'], ['prestasi', 'Prestasi', 'panjang', 'Untuk El Petrovandra, terisi otomatis dari NIM. Department of The Year memakai nama dan NIM kepala departemennya. Sesuaikan bulan atau tahunnya, jangan hapus tanda |.'], ['penyelenggara', 'Penyelenggara', , 'Boleh kosong.'], ['fotoLink', 'Link Google Drive untuk foto', 'link', DRIVE]],
  agenda: [['judul', 'Judul'], ['tanggal', 'Tanggal', 'date', 'Kosong berarti yang tercatat baru bulannya. Isi tanggal lengkapnya untuk menyimpan.'], ['tempat', 'Tempat', , 'Boleh kosong.'], ['teks', 'Keterangan', 'panjang'], ['fotoLink', 'Link Google Drive untuk foto', 'baris', 'Satu link per baris, satu link untuk satu foto. ' + DRIVE], ['videoLink', 'Link video Drive atau YouTube', 'baris', 'Satu link per baris. Boleh kosong.']],
  arsip: [['judul', 'Judul'], ['penulis', 'Penulis'], ['tipe', 'Tipe dokumen', 'tipe', 'Contoh: Laporan, Makalah, Modul.'], ['tahun', 'Tahun terbit', 'tahun'], ['kunci', 'Kata kunci', 'koma', 'Pisahkan dengan koma. Boleh kosong.'], ['url', 'Link dokumen', 'url', 'Link https. Bila dari Drive, aksesnya harus "Siapa saja yang memiliki link".']],
};
const JUDUL = { rekor: 'nama', agenda: 'judul', arsip: 'judul' }, SEBUT = { rekor: 'penghargaan', agenda: 'kegiatan', arsip: 'dokumen' };
// Penghargaan El Petrovandra ditulis "jenis tahun | baris utama | baris kecil" (Staff of The Month tanpa tahun di depan); unitnya dicari lewat NIM di data pengurus.
const JENIS = ['Staff of The Month', 'Best Staff of The Departemen', 'Staff of The Year', 'Department of The Year'];
const jenisEl = t => JENIS.find(j => t.toLowerCase().startsWith(j.toLowerCase()));
function unit(nim) {
  const ada = u => [u.kepala, ...u.staff].some(s => s.nim === nim);
  for (const d of data.bph.departemen) for (const v of d.divisi) if (ada(v)) return ['Departemen ' + d.singkat, 'Divisi ' + v.singkat];
  for (const [f, n] of [['dph', 'DPH'], ['kesenatoran', 'KESENATORAN']]) for (const c of data[f].komisi) if (ada(c)) return [n, c.nama];
}
// Penyelenggara hanya tampil di kartu Ketua Pelaksana.
const tampilPenyelenggara = () => $('[data-k=penyelenggara]').closest('label').hidden = borang.kategori !== 'KETUPLAK';
function isiEl() {
  tampilPenyelenggara();
  $('[data-jenis]').hidden = borang.kategori !== 'EL';
  const lama = borang.prestasi, jenis = $('[data-jenis] select').value, dep = jenis === JENIS[3] && data.bph.departemen.find(d => d.kepala.nim === borang.nim), u = dep ? ['Departemen ' + dep.singkat] : jenis !== JENIS[3] && unit(borang.nim);
  if (borang.kategori !== 'EL' || !u || (lama && !jenisEl(lama))) return;
  const bulan = jenisEl(lama) === JENIS[0] && lama.split('|')[1]?.trim() || new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const tahun = lama.split('|')[0].match(/\d{4}/)?.[0] || new Date().getFullYear();
  $('[data-k=prestasi]').value = borang.prestasi = [jenis === JENIS[0] ? jenis : `${jenis} ${tahun}`, ...(jenis === JENIS[0] ? [bulan, u.join(' - ')] : jenis === JENIS[1] || dep ? u : [SITUS.kabinet, u.join(' - ')])].join(' | ');
}
const banyak = j => j === 'baris' || j === 'koma', pecah = (t, j) => t.split(j === 'koma' ? ',' : /\s+/).map(x => x.trim()).filter(Boolean);
// Bentuk isian yang seragam, supaya data lama dan data yang diketik bisa dibandingkan.
function bentuk(x = {}) {
  const b = Object.fromEntries(ISIAN[tab].map(([k, , j]) => [k, x[k] ?? (banyak(j) ? [] : '')]));
  return tab === 'arsip' ? b : { ...b, foto: x.foto ?? (tab === 'agenda' ? [] : ''), fotoAtur: x.fotoAtur ?? '' };
}
function bukaData(i) { pilih = i; if (tab === 'foto') return; borang = structuredClone(bentuk(data[tab]?.[i])); asal = JSON.stringify(borang); }
const kotor = () => tab !== 'foto' && JSON.stringify(borang) !== asal;
const relakan = () => !kotor() || confirm('Perubahan di isian ini belum disimpan. Buang perubahannya?');
// Foto yang tampil, urutannya sama dengan di web: unggahan lama dulu, lalu link.
const fotoData = () => tab === 'rekor' ? [borang.fotoLink ? { link: borang.fotoLink } : borang.foto && { foto: borang.foto }].filter(Boolean) : [...borang.foto.map(foto => ({ foto })), ...borang.fotoLink.map(link => ({ link }))];
const alamatFoto = f => f.link ? GAMBAR(f.link) : f.foto.replace(/^\//, '');

function medan([k, nama, jenis, ket]) {
  const v = borang[k], a = `data-k="${k}"`, wajib = ['link', 'baris', 'koma'].includes(jenis) || ['penyelenggara', 'tempat'].includes(k) ? '' : ' required';
  const s = jenis === 'panjang' || jenis === 'baris' ? `<textarea ${a}${wajib} ${jenis === 'baris' ? 'spellcheck="false" placeholder="https://drive.google.com/file/d/..."' : ''} maxlength="${jenis === 'baris' ? 20000 : 1000}">${esc(banyak(jenis) ? v.join('\n') : v)}</textarea>`
    : jenis === 'kategori' ? `<select ${a} required><option value="">Pilih kategori</option>${Object.entries(TULISAN.kategori).map(([x, t]) => `<option value="${x}"${x === v ? ' selected' : ''}>${esc(t.nama)}</option>`).join('')}</select>`
    : `<input ${a}${wajib} value="${esc(jenis === 'koma' ? v.join(', ') : v)}" autocomplete="off" ${{ nim: 'type="text" inputmode="numeric" pattern="[0-9]{4,20}" title="Hanya angka"', tahun: 'type="number" min="1950" max="2100" step="1"', date: 'type="date"', url: 'type="url" pattern="https://.+" maxlength="500" placeholder="https://"', link: 'type="url" pattern="https://.+" maxlength="500" placeholder="https://drive.google.com/file/d/..."', tipe: 'type="text" maxlength="100" list="tipe-arsip"' }[jenis] || 'type="text" maxlength="200"'}>`;
  return `<label>${nama}${s}${ket ? `<small>${ket}</small>` : ''}</label>`;
}
function gambarData() {
  const d = data[tab] || [], baru = pilih < 0, foto = tab === 'agenda' || (tab === 'rekor' && SITUS.fotoRekor);
  kotak.innerHTML = atas() + `<form><div class="isi data"><div>
      <label>Pilih ${SEBUT[tab]}<select data-pilih><option value="-1">+ Tambah ${SEBUT[tab]} baru</option>${d.map((x, i) => `<option value="${i}"${i === pilih ? ' selected' : ''}>${esc(x[JUDUL[tab]])}${tab === 'rekor' ? `, ${esc(x.prestasi)}` : tab === 'agenda' ? `, ${esc(x.tanggal)}` : ''}</option>`).join('')}</select></label>
      ${ISIAN[tab].filter(([k]) => foto || k !== 'fotoLink').map(medan).join('')}${tab === 'arsip' ? `<datalist id="tipe-arsip">${[...new Set(d.map(x => x.tipe))].map(t => `<option value="${esc(t)}">`).join('')}</datalist>` : ''}</div>
    ${foto ? `<div class="lihat"><div class="bing b-${tab}"></div><p class="mute" style="font-size:15px">${tab === 'agenda' ? 'Foto pertama menjadi sampul. Geser untuk mengatur posisinya.' : 'Tampilan di kartu. Geser untuk mengatur posisinya.'}</p><div class="geser">${geseran}</div><div class="kecil"></div></div>` : ''}</div>
    <div class="aksi"><button class="btn on" data-simpan>${baru ? 'Tambahkan' : 'Simpan perubahan'}</button>${baru ? '' : `<button class="btn" type="button" data-hapus>Hapus ${SEBUT[tab]}</button>`}<p class="kabar" role="status"></p><button class="btn" type="button" data-keluar>Keluar</button></div></form>`;
  $('[data-pilih]').onchange = e => { if (sibuk || !relakan()) return e.target.value = pilih; bukaData(+e.target.value); gambarTab(); $('[data-pilih]').focus(); };
  kotak.querySelectorAll('[data-k]').forEach(m => m.oninput = () => {
    const k = m.dataset.k, j = ISIAN[tab].find(x => x[0] === k)[2], sampul = foto && fotoData()[0];
    borang[k] = banyak(j) ? pecah(m.value, j) : j === 'tahun' ? (m.value === '' ? '' : +m.value) : m.value.trim();
    if (tab === 'rekor' && (k === 'nim' || k === 'kategori')) isiEl();
    if (k === 'fotoLink') { gantiSampul(sampul); tampilFoto(); }
    kabar('');
  });
  if (tab === 'rekor') {
    tampilPenyelenggara();
    const awal = jenisEl(borang.prestasi) || JENIS[0];
    $('[data-k=kategori]').closest('label').insertAdjacentHTML('afterend', `<label data-jenis${borang.kategori === 'EL' ? '' : ' hidden'}>Jenis El Petrovandra<select>${JENIS.map(j => `<option${j === awal ? ' selected' : ''}>${j}</option>`).join('')}</select></label>`);
    $('[data-jenis] select').onchange = () => { isiEl(); kabar(''); };
  }
  $('form').onsubmit = e => { e.preventDefault(); simpanData(pilih < 0 ? 'tambah' : 'ubah'); };
  if (!baru) $('[data-hapus]').onclick = () => { if (!sibuk && confirm(`Hapus "${d[pilih][JUDUL[tab]]}" dari web?`)) simpanData('hapus'); };
  if (foto) { pasangGeser(() => angka(borang.fotoAtur), a => { borang.fotoAtur = a.join() === '50,50,1' ? '' : a.join(' '); taruh(a); }); tampilFoto(); }
}
const gantiSampul = lama => { if (JSON.stringify(lama) !== JSON.stringify(fotoData()[0])) borang.fotoAtur = ''; };
function tampilFoto() {
  const d = fotoData(), f = $('.bing'), src = d[0] && alamatFoto(d[0]);
  if (f.dataset.src !== String(src)) { f.dataset.src = src; f.innerHTML = src ? `<img src="${esc(src)}" alt="Pratinjau foto" draggable="false">` : `<p>${d.length ? 'Link foto tidak dikenali.' : 'Belum ada foto.'}</p>`; }
  $('.geser').hidden = !src; taruh(angka(borang.fotoAtur));
  $('.kecil').innerHTML = d.map((x, i) => { const s = alamatFoto(x); return `<figure>${s ? `<img src="${esc(s)}" alt="Foto ${i + 1}">` : '<span class="x">Link salah</span>'}<button type="button" data-buang="${i}" aria-label="Hapus foto ${i + 1}">Hapus</button></figure>`; }).join('');
  kotak.querySelectorAll('.kecil img').forEach(g => {
    const s = g.getAttribute('src'); termuat[s] ??= 'tunggu';
    g.onload = () => termuat[s] = 'baik';
    g.onerror = () => { termuat[s] = 'rusak'; if (g.isConnected) g.outerHTML = '<span class="x">Tidak bisa dibuka</span>'; };
  });
  kotak.querySelectorAll('[data-buang]').forEach(b => b.onclick = () => {
    const x = d[b.dataset.buang];
    if (tab === 'rekor') x.link ? borang.fotoLink = '' : borang.foto = '';
    else { const k = x.link ? 'fotoLink' : 'foto', n = b.dataset.buang - (x.link ? borang.foto.length : 0); borang[k] = borang[k].filter((_, i) => i !== n); }
    gantiSampul(d[0]); $('[data-k=fotoLink]').value = [borang.fotoLink].flat().join('\n'); kabar(''); tampilFoto();
  });
}
// Hanya link yang baru ditempel yang diperiksa, supaya link lama yang bermasalah tidak menghalangi perbaikan isian lain.
function periksaLink(lama) {
  if (tab === 'arsip') return '';
  const dulu = [lama?.fotoLink ?? []].flat(), n = borang.foto && tab === 'agenda' ? borang.foto.length : 0;
  for (const [i, l] of [borang.fotoLink].flat().entries()) {
    if (!l || dulu.includes(l)) continue;
    const s = GAMBAR(l), ke = tab === 'agenda' ? `Foto ke-${n + i + 1}` : 'Foto ini';
    if (/\/folders\//.test(l)) return `${ke} memakai link folder. Buka fotonya di Drive, lalu salin link foto tersebut.`;
    if (!s) return `${ke}: linknya tidak dikenali. Tempel link Google Drive milik satu foto.`;
    if (termuat[s] === 'rusak') return `${ke} tidak bisa dibuka. Di Google Drive, ubah aksesnya menjadi "Siapa saja yang memiliki link", lalu tempel lagi.`;
    if (termuat[s] !== 'baik') return `${ke} masih dimuat. Tunggu sebentar, lalu simpan lagi.`;
  }
  const v = (borang.videoLink || []).findIndex(l => !(lama?.videoLink || []).includes(l) && !VIDEO(l));
  return v < 0 ? '' : `Video ke-${v + 1}: linknya tidak dikenali. Pakai link satu video dari Google Drive atau YouTube.`;
}
async function simpanData(aksi) {
  if (sibuk) return;
  const lama = data[tab]?.[pilih];
  if (aksi === 'ubah' && !kotor()) return kabar('Belum ada yang diubah.');
  const salah = aksi !== 'hapus' && periksaLink(lama); if (salah) return kabar(salah, 'salah');
  const terkirim = JSON.stringify(borang), kunci = b => kotak.querySelectorAll('form :is(input,select,textarea,button)').forEach(e => e.disabled = b);
  sibuk = true; kunci(true); kabar('Menyimpan');
  try {
    await kirim([{ file: tab, aksi, lama, ...(aksi !== 'hapus' && { baru: borang }) }]);
    bukaData(aksi === 'hapus' ? -1 : data[tab].findIndex(x => JSON.stringify(bentuk(x)) === terkirim)); gambarTab();
    kabar(`${{ tambah: 'Ditambahkan', ubah: 'Tersimpan', hapus: 'Dihapus' }[aksi]}. Web berubah dalam 1 sampai 2 menit, lalu muat ulang halamannya.`, 'baik');
  } catch (x) { kunci(false); kabar(x.message, 'salah'); }
  sibuk = false;
}
const belum = () => draf.size || kotor(), yakin = () => !belum() || confirm('Ada perubahan yang belum disimpan. Tetap tutup?');

export async function buka() {
  if (!kotak) {
    document.head.insertAdjacentHTML('beforeend', `<style>${gayaPanel}</style>`);
    kotak = Object.assign(document.createElement('dialog'), { id: 'panel' }); kotak.setAttribute('aria-label', 'Panel admin'); document.body.append(kotak);
    kotak.addEventListener('click', e => { if (e.target.closest('[data-tutup]') && yakin()) kotak.close(); });
    kotak.addEventListener('cancel', e => { if (!yakin()) e.preventDefault(); });
    addEventListener('beforeunload', e => { if (kotak.open && belum()) e.preventDefault(); });
  }
  if (kotak.open) return;
  draf.clear(); bukaData(-1);
  sandi ||= simpanan(s => s.getItem(INGAT)) || '';
  gambarMasuk(); kotak.showModal();
  if (sandi) try { await muat(); } catch (x) { gambarMasuk(x.message); }
}
