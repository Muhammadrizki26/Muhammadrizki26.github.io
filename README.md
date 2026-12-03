# Portofolio Muhammad Rizki, S.E.

Situs portofolio statis dwibahasa (**English** di `/` dan **Bahasa Indonesia** di `/id/`) dengan palet warna cyan–putih–biru langit sesuai desain Canva Muhammad Rizki serta fitur **Log Pengunjung & Generator Link Khusus (`?ref=...`)** di menu pojok kanan atas.

## Struktur Folder

- `index.html` — Halaman utama (Bahasa Inggris, tautan `EN` aktif).
- `id/index.html` — Halaman Bahasa Indonesia (tautan `ID` aktif).
- `assets/style.css` — Stylesheet responsif dengan palet cyan–putih Canva (`#f3fafc`, `#5be0e6`, `#0a2a3a`, gradasi `#7ae7ed → #277da1`).
- `assets/app.js` — Interaksi menu mobile, highlight navigasi aktif, tombol salin email/WhatsApp, animasi font variabel, dan modal *lightbox* untuk dokumentasi serta sertifikat.
- `assets/visitor-config.js` & `assets/visitor.js` — Modul pencatat pengunjung (mendukung log dari Tab Samaran / Incognito), tombol pojok kanan atas, daftar pengunjung, dan generator link penerima (`?ref=...`).
- `worker/cloudflare-worker.js` & `worker/google-apps-script.gs` — Template endpoint gratis milik akun Rizki sendiri untuk sinkronisasi log pengunjung saat situs online di GitHub Pages.
- `assets/img/` — Seluruh 81 aset foto, logo institusi/organisasi, ikon tools, dan pindaian sertifikat resmi (tersimpan lokal agar tidak bergantung pada CDN eksternal).
- `favicon.svg`, `.nojekyll`, `.gitignore` — Ikon tab dan konfigurasi statis GitHub Pages.

## Fitur Deteksi Pengunjung (Termasuk Tab Samaran / Incognito)

- Tombol ikon mata di pojok kanan atas menampilkan jumlah kunjungan dan membuka panel **Daftar Pengunjung**.
- Saat pengunjung membuka link — **termasuk lewat Tab Samaran (Incognito)** — waktu kunjungan, halaman (`EN`/`ID`), asal link (*referrer*), perangkat, browser, interaksi (klik WhatsApp, Salin Email, buka Sertifikat), serta perkiraan lokasi (jika memakai Cloudflare Worker) tetap tercatat.
- Browser tidak membocorkan nama pribadi pengunjung secara otomatis saat masuk secara anonim. Gunakan fitur **Buat Link Khusus (`?ref=...`)** di dalam panel tersebut saat mengirim link ke HRD/penerima tertentu (contoh: `?ref=HRD-Bank-ABC`), sehingga saat dibuka di Tab Samaran sekalipun, nama penerima langsung muncul di daftar.

## Cara Deploy ke Akun GitHub Muhammad Rizki

Situs ini **100% statis** (HTML/CSS/JS murni tanpa proses *build* Node.js), sehingga siap langsung online di GitHub Pages milik akun GitHub Rizki sendiri:

1. **Masuk ke akun GitHub milik Rizki** dan buat repository baru bernama **`<username-github-rizki>.github.io`** (Public).
2. *(Opsional untuk Log Pengunjung Online)* Pilih salah satu template di folder `worker/` (milik akun Rizki sendiri):
   - **Cloudflare Worker (`worker/cloudflare-worker.js`)** — gratis, mendukung deteksi perkiraan kota/negara di sisi server meski pengunjung memakai Tab Samaran.
   - **Google Apps Script (`worker/google-apps-script.gs`)** — gratis, langsung tersimpan ke Google Sheets di Google Drive milik Rizki.
   - Tempel URL endpoint ke `assets/visitor-config.js`.
3. **Upload / push isi folder ini** ke branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio site for Muhammad Rizki, S.E."
   git branch -M main
   git remote add origin https://github.com/<username-github-rizki>/<username-github-rizki>.github.io.git
   git push -u origin main
   ```
4. **Aktifkan GitHub Pages** di **Settings → Pages → Source: Deploy from a branch (`main` / `(root)`)**.
5. Dalam 1–2 menit, portofolio online dapat diakses di `https://<username-github-rizki>.github.io/`.
