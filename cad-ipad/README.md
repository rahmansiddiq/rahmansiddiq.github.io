# CAD iPad

Aplikasi CAD 2D ala AutoCAD yang berjalan di browser dan bisa dipasang di iPad (PWA, jalan offline).
Semua objek digambar 1:1 dalam milimeter di model space.

## Pasang di iPad
1. Buka alamat GitHub Pages aplikasi ini di **Safari** iPad.
2. Ketuk tombol **Bagikan** (kotak dengan panah ke atas), pilih **Tambahkan ke Layar Utama**, lalu **Tambah**.
3. Buka dari ikon CAD iPad di Layar Utama. Setelah dibuka sekali saat online, aplikasi bisa dipakai offline.

## Cara pakai singkat
- **Jari**: ketuk untuk titik (dengan snap), tahan sebentar untuk kursor presisi di atas jari, geser satu jari untuk pan, cubit dua jari untuk zoom, ketuk dua jari untuk undo, ketuk tiga jari untuk redo.
- **Apple Pencil**: ketuk untuk titik, seret di area kosong untuk jendela seleksi (kiri ke kanan = window, kanan ke kiri = crossing).
- **Keyboard / papan angka**: ketik perintah dan nilai seperti di AutoCAD, Enter atau Spasi untuk menjalankan, Enter kosong mengulang perintah terakhir.
- Koordinat: `x,y` absolut, `@dx,dy` relatif, `@panjang<sudut` polar, atau ketik angka saja untuk jarak searah kursor.

## Perintah
LINE (L), PLINE (PL), RECTANG (REC), POLYGON (POL), CIRCLE (C), ARC (A), TEXT (T/DT/MT),
DIMLINEAR (DLI), DIMALIGNED (DAL), DIST (DI), AREA (AA), ID,
MOVE (M), COPY (CO), ROTATE (RO), MIRROR (MI), SCALE (SC), OFFSET (O), TRIM (TR), EXTEND (EX),
FILLET (F), EXPLODE (X), ERASE (E), UNDO (U), REDO, ZOOM (Z), LAYER (LA), PROPERTIES (PR), grip edit.
Tombol: F3 osnap, F8 ortho, F7 grid, F9 snap grid, Cmd+Z / Cmd+Shift+Z, Cmd+S, Delete.

## File
- Buka: DXF (ASCII, semua versi umum) dan DWG (dibaca lewat LibreDWG WebAssembly, lalu diubah ke DXF di iPad).
- Simpan: otomatis di iPad, ekspor DXF AutoCAD R12 (1 unit = 1 mm), PDF vektor (A4 sampai A0, skala 1:N atau pas kertas), dan PNG.
- Simpan DWG langsung belum bisa di browser. Buka DXF hasil ekspor di AutoCAD lalu Save As DWG.

## Struktur
- `core.js` geometri, perpotongan, trim/extend/offset/fillet, baca/tulis DXF, PDF, undo.
- `app.js` antarmuka, input sentuh dan Pencil, snap, perintah.
- `sw.js` + `manifest.webmanifest` agar bisa dipasang dan offline.
- `vendor/` libredwg-web (GPL-3.0) untuk membaca DWG.
