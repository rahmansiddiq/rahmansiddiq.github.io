# Kalkulator Instalasi Listrik — PWA

Aplikasi web yang bisa dipasang di HP dan berjalan offline.

## Cara online-kan (GitHub Pages, gratis)
1. Buat repo baru di GitHub, misalnya `kalkulator-listrik`.
2. Unggah **seluruh isi folder ini** ke repo, termasuk folder `icons/` dan `vendor/`.
   `index.html` harus berada di akar repo.
3. Buka Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
4. Setelah 1–2 menit aplikasi aktif di `https://<username>.github.io/kalkulator-listrik/`.

## Cara pasang di HP
- **Android (Chrome):** buka alamatnya, lalu ketuk tombol **Pasang Aplikasi** di toolbar
  atau menu ⋮ → *Instal aplikasi*.
- **iPhone (Safari):** ketuk tombol **Bagikan** → *Tambah ke Layar Utama*.

Setelah dibuka sekali saat online, aplikasi bisa dipakai tanpa internet,
termasuk Unduh PDF dan Excel.

## Saat memperbarui aplikasi
Ubah `index.html`, lalu naikkan `VERSION` di `sw.js` (misalnya `v1` → `v2`).
HP akan mengambil versi baru saat aplikasi dibuka berikutnya dalam keadaan online.

Catatan: membuka `index.html` langsung dari file (double-click) tetap bisa dipakai,
tetapi tidak bisa dipasang sebagai aplikasi; pemasangan butuh alamat HTTPS.
