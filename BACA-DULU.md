# Situs HMMG Petrovandra

Web ini dibuat dengan VibeCoder (Claude, & Gemini)
Situs statis tanpa proses build. Isi situs ada di `data/`, foto di `img/`, dan formulir isiannya diatur di `.pages.yml`.

## Memasang situs (sekali saja)

1. Buat **organisasi** GitHub atas nama himpunan dengan email himpunan, lalu jadikan minimal dua orang sebagai *Owner*.
2. Di organisasi itu, buat repositori **publik** dengan cabang `main`, misalnya bernama `situs`.
3. Klik **Add file > Upload files**. Unggah folder `img` lebih dahulu (peramban dibatasi 100 berkas sekali unggah), klik **Commit changes**, lalu unggah sisanya. Pastikan `.pages.yml` dan folder `.github` ikut terunggah.
4. Buka **Settings > Pages**, lalu pada **Source** pilih **GitHub Actions**.
5. Buka tab **Actions**, pilih **Deploy static content to Pages**, lalu **Run workflow**. Alamat situs muncul setelah prosesnya selesai.

## Memberi akses login

1. Masuk ke https://app.pagescms.org dengan akun GitHub Owner, lalu pasang GitHub App-nya hanya untuk repositori ini.
2. Buka repositori ini, pilih **Collaborators**, lalu undang pengurus lewat email. Mereka tidak memerlukan akun GitHub.
3. Setiap kali disimpan, perubahan tercatat di GitHub dan situs diperbarui otomatis.

Saat pergantian kabinet: undang pengurus baru, hapus akses pengurus lama, lalu pindahkan peran *Owner*.

## Apa yang diubah di mana

| Yang diubah | Menu di Pages CMS |
|---|---|
| Logo, nama himpunan, nama kabinet, visi, misi, video beranda | Identitas & Beranda |
| Email, nomor narahubung, media sosial | Hubungi Kami |
| Nama menu, judul halaman, sebutan jabatan | Tulisan Lain |
| Nama departemen dan divisi, pengurus, foto, program kerja | Pengurus BPH, DPH, atau Kesenatoran |
| Kegiatan beserta foto dan videonya | Agenda & Kegiatan |

## Foto dan video lewat Google Drive

1. Di Drive, klik kanan berkas, pilih **Bagikan**, lalu ubah aksesnya menjadi **Siapa saja yang memiliki link**.
2. Salin tautannya, lalu tempel di kolom "lewat link Drive". Satu tautan untuk satu berkas; tautan folder tidak bisa dipakai.
3. Untuk foto penting (logo, foto pengurus), lebih aman diunggah langsung. Google tidak menjamin foto Drive selalu bisa ditampilkan di situs lain.

## Memakai domain hmmgpetrovandra.dev

Lakukan setelah versi baru diperiksa di alamat github.io.

1. **Settings > Pages > Custom domain**: isi `hmmgpetrovandra.dev`, lalu simpan.
2. Di Netlify, lepaskan domain itu dari proyek lama lewat **Domain management**. Proyeknya jangan dihapus. Di Name.com, kembalikan nameserver ke bawaan Name.com, lalu buat empat record A untuk `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
3. Setelah tersedia, aktifkan **Enforce HTTPS**. DNS dan sertifikatnya bisa memerlukan waktu hingga 24 jam, dan selama itu situs dapat gagal dibuka karena domain .dev wajib HTTPS. Pilih waktu yang sepi.

## Catatan

- Kecilkan foto sebelum diunggah, sekitar 1600 piksel dan di bawah 500 KB.
- Salah menyimpan? Buka riwayat berkasnya di GitHub (**History**), lalu kembalikan versi sebelumnya.
- `index.html` tidak bisa dibuka langsung dari folder. Untuk mencoba di komputer: `python -m http.server`, lalu buka http://localhost:8000.
- Repositori publik berarti seluruh isinya terbaca siapa pun. Jangan menyimpan nomor pribadi atau kata sandi di sini.

## Panel admin

Ketuk logo di kaki halaman lima kali, lalu masukkan kata sandi admin. Isinya empat tab: foto pengurus, Hall of Fame, agenda, dan arsip. Tiga tab terakhir bisa menambah, mengubah, dan menghapus data; foto ditempel lewat link Drive. Nama pengurus, jabatan, dan isian lain lewat Pages CMS.

Kata sandi diperiksa oleh server kecil di Netlify (`netlify/functions/panel.mjs`, proyek `hmmg-petrovandra`). Dua rahasianya disimpan di **Netlify > Project configuration > Environment variables**, tidak pernah di repositori ini:

- `SANDI_ADMIN`: kata sandi panel.
- `TOKEN_GITHUB`: fine-grained token GitHub milik pemilik repositori, **Only select repositories** (repositori ini saja), izin **Contents: Read and write**, **No expiration**.

Saat ganti kabinet: ubah `SANDI_ADMIN`, lalu **Deploys > Trigger deploy** supaya kata sandi baru berlaku. Jangan hapus proyek Netlify itu, karena panel berhenti berfungsi; webnya sendiri tetap tayang.

Bila repositori dipindahkan, ganti alamatnya di `panel.js` dan `netlify/functions/panel.mjs`, lalu buat token baru.
