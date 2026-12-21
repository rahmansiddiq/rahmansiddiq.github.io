# CAD iPad

Aplikasi CAD 2D ala AutoCAD yang berjalan di browser dan bisa dipasang di iPad (PWA, jalan offline).
Semua objek digambar 1:1 dalam milimeter di model space.

## Pasang di iPad
1. Buka alamat GitHub Pages aplikasi ini di **Safari** iPad.
2. Ketuk tombol **Bagikan** (kotak dengan panah ke atas), pilih **Tambahkan ke Layar Utama**, lalu **Tambah**.
3. Buka dari ikon CAD iPad di Layar Utama. Setelah dibuka sekali saat online, aplikasi bisa dipakai offline.

## Pasang di HP Android
- **APK (CAD HP)**: folder `android/` berisi pembungkus WebView yang memuat aplikasi ini dari dalam APK (offline penuh). Bangun dengan `android/bangun-apk.sh` (aapt2, javac, dx, zipalign, apksigner; tanpa Android SDK). Pasang APK, izinkan "Instal aplikasi tidak dikenal" untuk aplikasi pengelola file/browser bila diminta.
- **PWA**: buka alamat GitHub Pages di Chrome Android, menu titik tiga, **Tambahkan ke layar utama** atau **Instal aplikasi**.
- Tampilan HP: potret memakai dua baris alat di bawah kanvas, lanskap memakai dua kolom alat di kiri dan kanan. Tombol Kembali menutup panel atau membatalkan perintah; tekan dua kali untuk keluar.

## Cara pakai singkat
- **Jari**: ketuk untuk titik (dengan snap), tahan sebentar untuk kursor presisi di atas jari, geser satu jari untuk pan, cubit dua jari untuk zoom, ketuk dua jari untuk undo, ketuk tiga jari untuk redo.
- **Apple Pencil**: ketuk untuk titik, seret di area kosong untuk jendela seleksi (kiri ke kanan = window, kanan ke kiri = crossing).
- **Keyboard**: ketuk baris perintah (atau tombol Ketik) untuk membuka keyboard HP/iPad, lalu ketik perintah dan nilai seperti di AutoCAD. Enter atau Spasi menjalankan, Enter kosong mengulang perintah terakhir. Keyboard fisik juga bisa langsung dipakai.
- Koordinat: `x,y` absolut, `@dx,dy` relatif, `@panjang<sudut` polar, atau ketik angka saja untuk jarak searah kursor.

## Perintah
LINE (L), PLINE (PL), RECTANG (REC), POLYGON (POL), CIRCLE (C), ARC (A), TEXT (T/DT/MT),
DIMLINEAR (DLI), DIMALIGNED (DAL), DIST (DI), AREA (AA), ID,
MOVE (M), COPY (CO), ROTATE (RO), MIRROR (MI), SCALE (SC), OFFSET (O), TRIM (TR), EXTEND (EX),
FILLET (F), EXPLODE (X), ERASE (E), UNDO (U), REDO, ZOOM (Z), LAYER (LA), PROPERTIES (PR), grip edit.
Tombol: F3 osnap, F8 ortho, F7 grid, F9 snap grid, Cmd+Z / Cmd+Shift+Z, Cmd+S, Delete.

## Tab Model dan Layout
- **Model**: tempat menggambar 1:1 dalam mm (tetap seperti biasa).
- **Layout**: ketuk **+** di tab bawah untuk membuat layout (kertas A4 sampai A0, lanskap atau potret). Layout baru langsung berisi satu viewport yang skalanya dipilih otomatis (1:20, 1:50, 1:100, ...).
- Ketuk tab layout yang aktif untuk panel layout: ganti kertas, tambah bingkai dan kop gambar, buat viewport baru (MVIEW / MV), cetak PDF, ganti nama, hapus.
- Pilih bingkai viewport lalu **Properti** untuk mengatur skala, pusat gambar, pas ke seluruh gambar, atau geser isinya (VPAN).
- Ekspor DXF membawa model space ditambah satu layout (paper space R12 dengan viewport). Bila ada beberapa layout, yang ikut adalah layout yang sedang dibuka, atau layout pertama dari tab Model.

## File
- Buka: DXF (ASCII, semua versi umum) dan DWG (dibaca lewat LibreDWG WebAssembly, lalu diubah ke DXF di iPad).
- Simpan: otomatis di iPad, ekspor DXF AutoCAD R12 (1 unit = 1 mm), PDF vektor (A4 sampai A0, skala 1:N atau pas kertas), dan PNG.
- Simpan DWG langsung belum bisa di browser. Buka DXF hasil ekspor di AutoCAD lalu Save As DWG.

## Struktur
- `core.js` geometri, perpotongan, trim/extend/offset/fillet, baca/tulis DXF, PDF, undo.
- `app.js` antarmuka, input sentuh dan Pencil, snap, perintah.
- `sw.js` + `manifest.webmanifest` agar bisa dipasang dan offline.
- `vendor/` libredwg-web (GPL-3.0) untuk membaca DWG.
