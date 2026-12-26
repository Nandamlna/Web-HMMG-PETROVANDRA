/* Server kecil panel admin. Memeriksa kata sandi, lalu menyimpan foto struktural, Hall of Fame, agenda, dan arsip ke data/*.json di GitHub.
   Rahasia hanya ada di Environment variables Netlify: SANDI_ADMIN dan TOKEN_GITHUB. Jangan pernah menulisnya di berkas ini. */
import { createHash, timingSafeEqual } from 'node:crypto';

const API = 'https://api.github.com/repos/Nandamlna/Web-HMMG-PETROVANDRA/contents/data/';
const BERKAS = ['bph', 'dph', 'kesenatoran', 'bso'], FOTO = ['foto', 'fotoBersama', 'fotoSekben'];
const ASAL = ['https://hmmgpetrovandra.dev', 'https://www.hmmgpetrovandra.dev'];
const gagal = (status, pesan) => Object.assign(Error(pesan), { status });
// Isian daftar: [sebutan, pemeriksa(nilai, isi lama)]. Foto unggahan hanya boleh dipertahankan atau dihapus, tidak bisa diarahkan ke berkas lain.
const teks = (maks, min = 1) => v => typeof v === 'string' && v.trim().length >= min && v.length <= maks;
const tahun = v => Number.isInteger(v) && v >= 1950 && v <= 2100, https = v => typeof v === 'string' && /^https:\/\/[^\s"'<>]{4,500}$/.test(v);
const deret = (cek, maks) => v => Array.isArray(v) && v.length <= maks && v.every(cek), kosongAtau = cek => v => v === '' || cek(v);
const letak = kosongAtau(v => { const [x, y, z, lebih] = typeof v === 'string' && /^[\d. ]+$/.test(v) ? v.split(' ').map(Number) : []; return x >= 0 && x <= 100 && y >= 0 && y <= 100 && z >= 1 && z <= 4 && lebih === undefined; });
const tanggal = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
const DAFTAR = {
  rekor: ['Hall of Fame', 'nama', { nama: ['Nama', teks(200)], nim: ['NIM', v => typeof v === 'string' && /^\d{4,20}$/.test(v)], angkatan: ['Angkatan', tahun], kategori: ['Kategori', v => ['EL', 'LOMBA', 'KETUPLAK'].includes(v)], prestasi: ['Prestasi', teks(1000)], penyelenggara: ['Penyelenggara', teks(300, 0)],
    foto: ['Foto', (v, lama) => v === '' || v === lama?.foto], fotoLink: ['Link foto', kosongAtau(https)], fotoAtur: ['Posisi foto', letak] }],
  agenda: ['agenda', 'judul', { judul: ['Judul', teks(300)], tanggal: ['Tanggal', tanggal], tempat: ['Tempat', teks(300, 0)], teks: ['Keterangan', teks(5000)],
    foto: ['Foto', (v, lama) => deret(f => (lama?.foto || []).includes(f), 60)(v)], fotoLink: ['Link foto', deret(https, 60)], videoLink: ['Link video', deret(https, 20)], fotoAtur: ['Posisi foto', letak] }],
  arsip: ['arsip', 'judul', { judul: ['Judul', teks(500)], penulis: ['Penulis', teks(300)], tipe: ['Tipe dokumen', teks(100)], tahun: ['Tahun terbit', tahun], kunci: ['Kata kunci', deret(teks(60), 20)], url: ['Link dokumen', https] }],
};
const SEMUA = [...BERKAS, ...Object.keys(DAFTAR)];
const cincang = s => createHash('sha256').update(String(s)).digest();

async function github(nama, opsi) {
  const r = await fetch(API + nama + '.json', { ...opsi, headers: { Authorization: 'Bearer ' + process.env.TOKEN_GITHUB, Accept: 'application/vnd.github+json', 'User-Agent': 'panel-hmmg' } });
  if (r.status === 409) return null;
  if (!r.ok) throw gagal(502, [401, 403, 404].includes(r.status) ? 'Token GitHub di server salah, kedaluwarsa, atau kurang izin. Hubungi pengelola web.' : `GitHub sedang bermasalah (kode ${r.status}). Coba lagi nanti.`);
  return r.json();
}
const ambil = async nama => { const j = await github(nama); return { sha: j.sha, isi: JSON.parse(Buffer.from(j.content, 'base64').toString()) }; };
const cari = (o, jalur) => jalur.reduce((x, k) => x && typeof x === 'object' && Object.hasOwn(x, k) ? x[k] : undefined, o);

function terapkan(isi, u) {
  const x = Array.isArray(u.jalur) ? cari(isi, u.jalur) : undefined;
  if (!x || typeof x !== 'object' || Array.isArray(x) || (x.nama ?? null) !== (u.nama ?? null)) throw gagal(409, 'Susunan pengurus baru saja diubah admin lain. Tutup panel, muat ulang halaman, lalu ulangi.');
  if (!FOTO.includes(u.k) || !Object.hasOwn(x, u.k)) throw gagal(400, 'Foto tidak dikenal.');
  if (u.link && !/^https:\/\/[^\s"'<>]{4,500}$/.test(u.link)) throw gagal(400, 'Link foto tidak valid.');
  const [a, b, z] = Array.isArray(u.atur) ? u.atur : [];
  if (![a, b].every(n => typeof n === 'number' && n >= 0 && n <= 100) || typeof z !== 'number' || !(z >= 1 && z <= 4)) throw gagal(400, 'Posisi foto tidak valid.');
  u.link ? x[u.k + 'Link'] = u.link : delete x[u.k + 'Link'];
  a === 50 && b === 50 && z === 1 ? delete x[u.k + 'Atur'] : x[u.k + 'Atur'] = `${a} ${b} ${z}`;
  return x.nama || u.k;
}

function terapkanDaftar(isi, u) {
  const [sebutan, judul, isian] = DAFTAR[u.file], sama = a => b => JSON.stringify(a) === JSON.stringify(b);
  // Data lama dicocokkan utuh, bukan lewat nomor urut, supaya suntingan admin lain tidak tertimpa.
  const i = u.lama ? isi.findIndex(sama(u.lama)) : -1, lama = isi[i];
  if (u.lama && !lama) throw gagal(409, 'Data ini baru saja diubah admin lain. Tutup panel, buka lagi, lalu ulangi.');
  if (u.aksi === 'hapus') {
    if (!lama) throw gagal(400, 'Permintaan tidak valid.');
    isi.splice(i, 1); return `Hapus ${sebutan}: ${lama[judul]}`;
  }
  const baru = { ...lama };
  for (const [k, [nama, cek]] of Object.entries(isian)) {
    const v = u.baru?.[k];
    if (!cek(v, lama)) throw gagal(400, `Isian "${nama}" belum benar.`);
    v.length === 0 ? delete baru[k] : baru[k] = v;
  }
  if (lama) isi[i] = baru;
  else if (isi.some(sama(baru))) throw gagal(409, 'Data yang sama sudah ada.');
  else isi.unshift(baru);
  return `${lama ? 'Ubah' : 'Tambah'} ${sebutan}: ${baru[judul]}`;
}

async function kerjakan(req) {
  const { SANDI_ADMIN, TOKEN_GITHUB } = process.env;
  if (!SANDI_ADMIN || !TOKEN_GITHUB) throw gagal(503, 'Kata sandi admin belum disiapkan di Netlify.');
  if (req.method !== 'POST') throw gagal(405, 'Metode tidak didukung.');
  const { sandi, ubah = [] } = await req.json().catch(() => { throw gagal(400, 'Permintaan tidak terbaca.'); }) ?? {};
  if (!timingSafeEqual(cincang(sandi), cincang(SANDI_ADMIN))) throw gagal(401, 'Kata sandi salah.');
  if (!Array.isArray(ubah) || ubah.length > 100 || ubah.some(u => !SEMUA.includes(u?.file))) throw gagal(400, 'Permintaan tidak valid.');
  if (!ubah.length) return Object.fromEntries(await Promise.all(SEMUA.map(async n => [n, (await ambil(n)).isi])));
  const hasil = {};
  for (const nama of SEMUA) {
    const milik = ubah.filter(u => u.file === nama);
    if (!milik.length) continue;
    for (let coba = 0; ; coba++) {
      const { sha, isi } = await ambil(nama);   // selalu dari versi terbaru, supaya suntingan admin lain tidak tertimpa
      hasil[nama] = isi;
      const pesan = DAFTAR[nama] ? milik.map(u => terapkanDaftar(isi, u)).join(', ') : `Atur foto: ${milik.map(u => terapkan(isi, u)).join(', ')}`;
      if (await github(nama, { method: 'PUT', body: JSON.stringify({ message: pesan.replace(/\s+/g, ' ').slice(0, 200), content: Buffer.from(JSON.stringify(isi, null, 2)).toString('base64'), sha }) })) break;
      if (coba > 1) throw gagal(409, 'Data sedang disimpan admin lain. Coba lagi sebentar.');
    }
  }
  return hasil;
}

export default async req => {
  const asal = req.headers.get('origin'), headers = { 'Cache-Control': 'no-store', Vary: 'Origin', ...(ASAL.includes(asal) && { 'Access-Control-Allow-Origin': asal }) };
  try { return Response.json(await kerjakan(req), { headers }); }
  catch (e) { if (!e.status) console.error(e); return Response.json({ pesan: e.status ? e.message : 'Server panel bermasalah. Coba lagi nanti.' }, { status: e.status || 500, headers }); }
};
// Pembatas tebak-tebakan kata sandi: 15 permintaan per menit untuk tiap alamat internet.
export const config = { path: '/api/panel', rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
