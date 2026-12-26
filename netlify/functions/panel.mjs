/* Server kecil panel foto. Memeriksa kata sandi admin, lalu menyimpan foto ke data/*.json di GitHub.
   Rahasia hanya ada di Environment variables Netlify: SANDI_ADMIN dan TOKEN_GITHUB. Jangan pernah menulisnya di berkas ini. */
import { createHash, timingSafeEqual } from 'node:crypto';

const API = 'https://api.github.com/repos/Nandamlna/Web-HMMG-PETROVANDRA/contents/data/';
const BERKAS = ['bph', 'dph', 'kesenatoran'], FOTO = ['foto', 'fotoBersama', 'fotoSekben'];
const ASAL = ['https://hmmgpetrovandra.dev', 'https://www.hmmgpetrovandra.dev'];
const gagal = (status, pesan) => Object.assign(Error(pesan), { status });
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

async function kerjakan(req) {
  const { SANDI_ADMIN, TOKEN_GITHUB } = process.env;
  if (!SANDI_ADMIN || !TOKEN_GITHUB) throw gagal(503, 'Kata sandi admin belum disiapkan di Netlify.');
  if (req.method !== 'POST') throw gagal(405, 'Metode tidak didukung.');
  const { sandi, ubah = [] } = await req.json().catch(() => { throw gagal(400, 'Permintaan tidak terbaca.'); }) ?? {};
  if (!timingSafeEqual(cincang(sandi), cincang(SANDI_ADMIN))) throw gagal(401, 'Kata sandi salah.');
  if (!Array.isArray(ubah) || ubah.length > 100 || ubah.some(u => !BERKAS.includes(u?.file))) throw gagal(400, 'Permintaan tidak valid.');
  const hasil = {};
  for (const nama of BERKAS) {
    const milik = ubah.filter(u => u.file === nama);
    if (ubah.length && !milik.length) continue;
    for (let coba = 0; ; coba++) {
      const { sha, isi } = await ambil(nama);   // selalu dari versi terbaru, supaya suntingan admin lain tidak tertimpa
      hasil[nama] = isi;
      if (!milik.length) break;
      const siapa = milik.map(u => terapkan(isi, u));
      if (await github(nama, { method: 'PUT', body: JSON.stringify({ message: `Atur foto: ${siapa.join(', ')}`.slice(0, 200), content: Buffer.from(JSON.stringify(isi, null, 2)).toString('base64'), sha }) })) break;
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
