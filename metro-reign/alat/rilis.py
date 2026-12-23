#!/usr/bin/env python3
"""Siapkan rilis Metro Reign di folder ini.

Cara merilis perubahan game:
  1. Ubah berkas game (JS, CSS, isi folder aset).
  2. Di versi.js naikkan VERSI dan KODE, lalu tulis catatannya di CATATAN (paling atas).
  3. Jalankan: python3 alat/rilis.py
  4. Commit dan push. Aplikasi Android dan Windows membaca versi.txt setiap kali dibuka,
     lalu mengunduh hanya berkas yang isinya berubah.

Yang dikerjakan: menulis ulang sidik isi (?h=...) di bumi.js dan index.html supaya peramban tidak
memakai berkas lama, lalu membuat versi.txt berisi sha256 dan ukuran semua berkas.
Jangan mengubah versi.txt dengan tangan.
"""
import hashlib, json, os, re, sys
AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def baca(f): return open(os.path.join(AKAR, f), encoding='utf8').read()
def tulis(f, s):
    if s != baca(f): open(os.path.join(AKAR, f), 'w', encoding='utf8', newline='\n').write(s)
def sidik(f, n=10): return hashlib.sha256(open(os.path.join(AKAR, f), 'rb').read()).hexdigest()[:n]
def ganti(s, pola, isi, nama):
    s, n = re.subn(pola, lambda m: isi(m) if callable(isi) else isi, s, flags=re.S)
    if not n: sys.exit(f'Tidak ditemukan: {nama}')
    return s

v = baca('versi.js'); m = re.search(r"VERSI = '([^']+)', KODE = (\d+)", v)
if not m: sys.exit("versi.js harus memuat: VERSI = '...', KODE = ...")
versi, kode = m.group(1), int(m.group(2)); tanggal = (re.search(r"tanggal: '([^']+)'", v) or [0, ''])[1]
# 1) aset yang dimuat lewat bumi.js: sidiknya ditulis di bumi.js
A = {f: sidik('aset/' + f) for f in sorted(os.listdir(AKAR + '/aset')) if not f.endswith('.mp3') and not f.startswith('m_')}
tulis('bumi.js', ganti(baca('bumi.js'), r'const HS = \{.*?\};', 'const HS = ' + json.dumps(A, separators=(',', ':')) + ';', 'tabel HS di bumi.js'))
# 2) modul JS dan gaya.css: sidiknya di import map index.html
q = lambda f: f'./{f}?h=' + sidik(f)
peta = {'three': q('pustaka/three.module.min.js'), '@dimforge/rapier3d-compat': q('pustaka/rapier.es.js')}
peta.update({'./' + f: q(f) for f in sorted(os.listdir(AKAR)) if f.endswith('.js')})
s = ganti(baca('index.html'), r'<script type="importmap">.*?</script>', '<script type="importmap">' + json.dumps({'imports': peta}, separators=(',', ':')) + '</script>', 'import map')
for f in ('mulai.js', 'gaya.css'): s = ganti(s, r'(src|href)="' + re.escape(f) + r'(\?h=\w+)?"', lambda m: f'{m.group(1)}="{q(f)[2:]}"', f)
tulis('index.html', s)
# 3) daftar isi untuk aplikasi
L = []
for r, D, F in os.walk(AKAR):
    D[:] = [d for d in D if not d.startswith('.') and d not in ('alat', '__pycache__')]
    for f in F:
        p = os.path.relpath(os.path.join(r, f), AKAR).replace(os.sep, '/')
        if p == 'versi.txt' or f.startswith('.'): continue
        if re.search(r'[^A-Za-z0-9._/-]', p): sys.exit(f'Nama berkas harus huruf, angka, titik, garis: {p}')
        L.append((sidik(p, 64), os.path.getsize(os.path.join(r, f)), p))
L.sort(key=lambda x: x[2]); isi = '\n'.join(f'{h} {u} {p}' for h, u, p in L)
lama = baca('versi.txt') if os.path.exists(AKAR + '/versi.txt') else ''
k = re.search(r'^kode (\d+)$', lama, re.M); k = int(k.group(1)) if k else 0
if lama and isi not in lama and kode <= k: sys.exit(f'Isi game berubah tetapi KODE masih {kode}. Naikkan KODE di versi.js menjadi {k + 1} atau lebih, lalu jalankan lagi.')
open(AKAR + '/versi.txt', 'w', encoding='utf8', newline='\n').write(f'metro-reign 1\nkode {kode}\nversi {versi}\ntanggal {tanggal}\nandroid 1\nwindows 1\nberkas {len(L)}\n{isi}\nakhir\n')
print(f'Metro Reign versi {versi} (kode {kode}): {len(L)} berkas, {sum(u for _, u, _ in L) / 1e6:.1f} MB')
