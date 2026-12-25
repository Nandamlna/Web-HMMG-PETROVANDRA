/* Panel atur foto struktural: dibuka lewat lima ketukan pada logo kaki halaman. Menyimpan langsung ke data/*.json di GitHub memakai kunci admin (fine-grained token, izin Contents). */
// shortcut: hanya foto struktural; isian lain lewat Pages CMS. Ganti REPO bila repositori dipindahkan.
const REPO = 'Nandamlna/Web-HMMG-PETROVANDRA', API = `https://api.github.com/repos/${REPO}/contents/data/`, KUNCI = 'hmmg-kunci';
const BERKAS = ['bph', 'dph', 'kesenatoran'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const di = (o, jalur) => jalur.reduce((x, k) => x?.[k], o);
const simpanan = f => { for (const s of ['localStorage', 'sessionStorage']) try { const v = f(window[s], s); if (v) return v; } catch {} };
let kunci = '', data = {}, slot = [], draf = new Map(), kini = 0, kotak, sibuk = false;

/* ---------- GitHub ---------- */
const PESAN = { 401: 'Kunci admin salah atau sudah kedaluwarsa.', 403: 'Kunci ini tidak punya izin menyimpan. Izin yang dibutuhkan: Contents, Read and write.', 404: 'Kunci ini tidak punya akses ke repositori web.' };
async function api(nama, opsi) {
  const r = await fetch(API + nama + '.json', { cache: 'no-store', ...opsi, headers: { Authorization: 'Bearer ' + kunci, Accept: 'application/vnd.github+json' } }).catch(() => { throw Error('Tidak bisa menghubungi GitHub. Periksa koneksi internet.'); });
  if (!r.ok) throw Object.assign(Error(PESAN[r.status] || `GitHub menolak permintaan (kode ${r.status}).`), { kode: r.status });
  return r.json();
}
const ambil = async nama => { const j = await api(nama); return { sha: j.sha, isi: JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g, '')), c => c.charCodeAt(0)))) }; };
const sandi = teks => btoa(Array.from(new TextEncoder().encode(teks), b => String.fromCharCode(b)).join(''));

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
#panel label{display:block;font-weight:520;margin-bottom:18px}#panel label small{display:block;font-weight:400;color:var(--mute);font-size:15px;margin-top:6px}
#panel :is(input[type=text],input[type=password],select){display:block;width:100%;margin-top:8px;padding:0 14px;background:var(--soft);border:1px solid var(--line)}#panel select option,#panel optgroup{background:var(--bg);color:var(--ink)}
#panel input[type=range]{display:block;width:100%;min-height:44px;margin:0;accent-color:var(--c2);background:none}#panel .cek{display:flex;gap:10px;align-items:center;font-weight:400}#panel .cek input{width:22px;min-height:22px;height:22px;flex:none}
#panel .lihat{align-self:start;display:grid;justify-items:center;gap:14px}#panel .bing{position:relative;overflow:hidden;border-radius:14px;touch-action:none;cursor:grab;background:var(--soft);aspect-ratio:3/4;width:min(100%,270px);display:grid;place-items:center}#panel .bing.lebar{aspect-ratio:878/339;width:100%}#panel .bing:active{cursor:grabbing}
#panel .bing img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;user-select:none;-webkit-user-drag:none}#panel .bing p{padding:20px;color:var(--mute);text-align:center;font-size:15px}#panel .nm{text-align:center}#panel .nm b{display:block;font-size:19px;font-weight:520}
#panel .aksi{display:flex;flex-wrap:wrap;gap:12px;padding:18px 24px 24px;border-top:1px solid var(--line);align-items:center}#panel .kabar{flex:1 1 220px;font-size:15px;color:var(--mute)}#panel .kabar.salah{color:#ff9d8f}#panel .kabar.baik{color:var(--mark)}:root[data-look=light] #panel .kabar.salah{color:#a8210f}
#panel .btn:disabled{opacity:.45;pointer-events:none}#panel .masuk{padding:0 24px 24px;max-width:620px}
@media(max-width:760px){#panel .isi{grid-template-columns:minmax(0,1fr);gap:20px}#panel .lihat{order:-1;position:sticky;top:0;z-index:1;width:100%;padding:10px 0 12px;background:var(--bg);gap:8px}#panel .nm{display:none}#panel .bing:not(.lebar){width:150px}#panel .isi{padding-inline:18px}#panel .dt{padding:20px 18px 14px}}`;
const kepala = (judul, ket) => `<div class="dt"><div><h2>${judul}</h2><p class="mute">${ket}</p></div><button class="btn" data-tutup type="button">Tutup</button></div>`;

function gambarMasuk(pesan = '') {
  kotak.innerHTML = kepala('Panel admin', 'Masukkan kunci admin untuk mengatur foto pengurus.') + `<form class="masuk">
    <label>Kunci admin<input type="password" autocomplete="current-password" required spellcheck="false"><small>Kunci diawali "github_pat_". Minta ke pengelola web bila belum punya.</small></label>
    <label class="cek"><input type="checkbox">Ingat di perangkat ini. Jangan dicentang di komputer umum.</label>
    <button class="btn on">Masuk</button><p class="kabar" role="status" style="margin-top:16px"></p></form>`;
  if (pesan) kabar(pesan, 'salah');
  $('form').onsubmit = async e => {
    e.preventDefault(); const ingat = $('[type=checkbox]').checked; kunci = $('[type=password]').value.trim();
    if (/[^\x21-\x7e]/.test(kunci)) return kabar(PESAN[401], 'salah');
    try { await muat(); simpanan((s, n) => { if ((n === 'localStorage') === ingat) s.setItem(KUNCI, kunci); }); } catch (x) { kabar(x.message, 'salah'); }
  };
  $('[type=password]').focus();
}
async function muat() {
  kabar('Memuat data');
  const h = await Promise.all(BERKAS.map(ambil)); BERKAS.forEach((n, i) => data[n] = h[i].isi);
  susun(); draf.clear(); kini = Math.min(kini, slot.length - 1); gambarPanel();
}
function gambarPanel() {
  kotak.innerHTML = kepala('Atur foto struktural', 'Pilih foto, tempel link Drive, lalu geser fotonya sampai pas.') + `<div class="isi"><div>
      <label>Foto siapa<select></select></label>
      <label>Link Google Drive<input type="text" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://drive.google.com/file/d/..."><small>Akses berkasnya harus "Siapa saja yang memiliki link". Kosongkan untuk kembali ke foto bawaan.</small></label>
      <label>Perbesar<input type="range" data-a="2" min="1" max="4" step=".01"></label>
      <label>Geser kiri dan kanan<input type="range" data-a="0" min="0" max="100" step=".5"></label>
      <label style="margin:0">Geser atas dan bawah<input type="range" data-a="1" min="0" max="100" step=".5"></label><button class="btn" type="button" data-batal style="margin-top:14px">Batalkan perubahan foto ini</button></div>
    <div class="lihat"><div class="bing"></div><div class="nm"><b></b><span class="mute"></span></div></div></div>
    <div class="aksi"><button class="btn on" type="button" data-simpan>Simpan</button><p class="kabar" role="status"></p><a href="https://app.pagescms.org/${REPO}" target="_blank" rel="noopener">Ubah nama, jabatan, dan lainnya</a><button class="btn" type="button" data-keluar>Keluar</button></div>`;
  $('select').innerHTML = [...new Set(slot.map(s => s.grup))].map(g => `<optgroup label="${esc(g)}">${slot.map((s, i) => s.grup === g ? `<option value="${i}"></option>` : '').join('')}</optgroup>`).join('');
  $('select').onchange = e => { kini = +e.target.value; kabar(''); tampil(); };
  $('[type=text]').oninput = e => { ubah({ link: e.target.value.trim(), atur: [50, 50, 1] }); kabar(''); tampil(); };
  kotak.querySelectorAll('[data-a]').forEach(r => r.oninput = () => { const a = [...isi(kini).atur]; a[r.dataset.a] = +r.value; ubah({ atur: a }); pasang(); });
  $('[data-batal]').onclick = () => { draf.delete(kini); kabar(''); tampil(); };
  $('[data-simpan]').onclick = simpan;
  $('[data-keluar]').onclick = () => { if (!yakin()) return; simpanan(s => { s.removeItem(KUNCI); }); kunci = ''; draf.clear(); gambarMasuk(); };
  const f = $('.bing'); let awal;
  f.onpointerdown = e => { const g = f.querySelector('img'); if (!g?.naturalWidth) return; f.setPointerCapture(e.pointerId); awal = { x: e.clientX, y: e.clientY, a: isi(kini).atur, g }; };
  f.onpointermove = e => {
    if (!awal) return;
    const { width: w, height: h } = f.getBoundingClientRect(), { a, g } = awal, k = Math.max(w / g.naturalWidth, h / g.naturalHeight) * a[2];
    const geser = (p, d, lebih) => lebih < 1 ? p : +Math.min(100, Math.max(0, p - d / lebih * 100)).toFixed(1);
    ubah({ atur: [geser(a[0], e.clientX - awal.x, g.naturalWidth * k - w), geser(a[1], e.clientY - awal.y, g.naturalHeight * k - h), a[2]] }); pasang();
  };
  f.onpointerup = f.onpointercancel = () => awal = null;
  tampil();
}
const ubah = d => { draf.set(kini, { ...isi(kini), ...d }); if (!beda(kini)) draf.delete(kini); };
function pasang() {
  const d = isi(kini), [x, y, z] = d.atur, g = $('.bing img');
  if (g) Object.assign(g.style, { objectPosition: `${x}% ${y}%`, transformOrigin: `${x}% ${y}%`, scale: z });
  kotak.querySelectorAll('[data-a]').forEach(r => r.value = d.atur[r.dataset.a]);
  kotak.querySelectorAll('option').forEach(o => { const s = slot[o.value]; o.textContent = `${beda(+o.value) ? '● ' : ''}${s.bersama ? 'Foto bersama: ' : ''}${s.nama}${s.jab ? `, ${s.jab}` : ''}`; });
  $('[data-batal]').disabled = !draf.has(kini); $('[data-simpan]').disabled = sibuk || !draf.size;
  $('[data-simpan]').textContent = draf.size > 1 ? `Simpan ${draf.size} foto` : 'Simpan';
}
function tampil() {
  const s = slot[kini], d = isi(kini), f = $('.bing'), src = alamat(d);
  $('select').value = kini; if ($('[type=text]').value.trim() !== d.link) $('[type=text]').value = d.link;
  f.classList.toggle('lebar', !!s.bersama); $('.nm b').textContent = s.nama; $('.nm span').textContent = s.jab || 'Foto bersama';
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
    for (const nama of BERKAS) {
      const milik = [...draf].filter(([i]) => slot[i].file === nama); if (!milik.length) continue;
      for (let coba = 0; ; coba++) {
        const { sha, isi: baru } = await ambil(nama);   // selalu dari versi terbaru, supaya suntingan admin lain tidak tertimpa
        for (const [i, d] of milik) {
          const s = slot[i], x = di(baru, s.jalur), lama = di(data[nama], s.jalur);
          if (!x || x.nama !== lama.nama) throw Error('Susunan pengurus baru saja diubah admin lain. Tutup panel, muat ulang halaman, lalu ulangi.');
          d.link ? x[s.k + 'Link'] = d.link : delete x[s.k + 'Link'];
          d.atur.join() === '50,50,1' ? delete x[s.k + 'Atur'] : x[s.k + 'Atur'] = d.atur.join(' ');
        }
        const pesan = `Atur foto: ${milik.map(([i]) => slot[i].nama).join(', ')}`.slice(0, 200);
        try { await api(nama, { method: 'PUT', body: JSON.stringify({ message: pesan, content: sandi(JSON.stringify(baru, null, 2)), sha }) }); }
        catch (x) { if (x.kode === 409 && coba < 2) continue; throw x; }
        data[nama] = baru; milik.forEach(([i]) => draf.delete(i)); break;
      }
    }
    kabar('Tersimpan. Web berubah dalam 1 sampai 2 menit, lalu muat ulang halamannya.', 'baik');
  } catch (x) { kabar(x.message, 'salah'); }
  sibuk = false; pasang();
}
const yakin = () => !draf.size || confirm('Ada perubahan foto yang belum disimpan. Tetap tutup?');

export async function buka() {
  if (!kotak) {
    document.head.insertAdjacentHTML('beforeend', `<style>${gayaPanel}</style>`);
    kotak = Object.assign(document.createElement('dialog'), { id: 'panel' }); kotak.setAttribute('aria-label', 'Panel admin'); document.body.append(kotak);
    kotak.addEventListener('click', e => { if (e.target.closest('[data-tutup]') && yakin()) kotak.close(); });
    kotak.addEventListener('cancel', e => { if (!yakin()) e.preventDefault(); });
    addEventListener('beforeunload', e => { if (kotak.open && draf.size) e.preventDefault(); });
  }
  if (kotak.open) return;
  kunci ||= simpanan(s => s.getItem(KUNCI)) || '';
  gambarMasuk(); kotak.showModal();
  if (kunci) try { await muat(); } catch (x) { gambarMasuk(x.message); }
}
