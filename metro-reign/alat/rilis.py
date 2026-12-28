#!/usr/bin/env python3
"""Siapkan rilis Metro Reign di folder ini.

Sejak 28 Desember 2026 versi baru hanya untuk iPad:
  - Folder ini (metro-reign/) adalah versi 4.0. APK Android, EXE Windows, dan peramban di HP serta komputer
    memakainya. Isinya dibekukan: jangan diubah. Aplikasi hanya memperbarui diri kalau "kode" di versi.txt naik,
    jadi kode di sini tetap 47.
  - Folder ipad/ adalah versi yang terus diperbarui. index.html di folder ini mengalihkan iPad ke sana.
    Aset yang sama dengan 4.0 tidak disalin, ipad/ membacanya dari ../aset.

Cara merilis perubahan untuk iPad:
  1. Ubah berkas di ipad/ (JS, CSS). Aset baru atau aset yang diubah ditaruh di ipad/aset, bukan di aset/.
  2. Di ipad/versi.js naikkan VERSI dan KODE, lalu tulis catatannya di CATATAN (paling atas).
  3. Jalankan: python3 alat/rilis.py
  4. Commit dan push.

Yang dikerjakan: menulis sidik isi (?h=...) dan daftar aset ipad/ supaya peramban tidak memakai berkas lama,
memastikan berkas 4.0 tidak berubah, lalu memperbarui versi.txt (kode tetap 47).
Jangan mengubah versi.txt dengan tangan.
"""
import hashlib, json, os, re, sys
AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); IPAD = os.path.join(AKAR, 'ipad'); BEKU = 47
def baca(f, d=AKAR): return open(os.path.join(d, f), encoding='utf8').read()
def tulis(f, s, d=AKAR):
    if not os.path.exists(os.path.join(d, f)) or s != baca(f, d): open(os.path.join(d, f), 'w', encoding='utf8', newline='\n').write(s)
def sidik(f, n=10, d=AKAR): return hashlib.sha256(open(os.path.join(d, f), 'rb').read()).hexdigest()[:n]
def ganti(s, pola, isi, nama):
    s, n = re.subn(pola, lambda m: isi(m) if callable(isi) else isi, s, flags=re.S)
    if not n: sys.exit(f'Tidak ditemukan: {nama}')
    return s

# ---------- ipad/
v = baca('versi.js', IPAD); m = re.search(r"VERSI = '([^']+)', KODE = (\d+)", v)
if not m or int(m.group(2)) <= BEKU: sys.exit(f"ipad/versi.js harus memuat: VERSI = '...', KODE = ... yang lebih dari {BEKU}")
versi, kode = m.group(1), int(m.group(2))
induk, baru = sorted(os.listdir(AKAR + '/aset')), sorted(os.listdir(IPAD + '/aset'))
for f in baru:
    if re.search(r'[^A-Za-z0-9._/-]', f): sys.exit(f'Nama berkas harus huruf, angka, titik, garis: {f}')
    if f in induk and sidik('aset/' + f, 64) == sidik('aset/' + f, 64, IPAD): sys.exit(f'ipad/aset/{f} sama dengan aset/{f}. Hapus salinannya.')
# 1) aset yang dimuat lewat bumi.js: daftar berkas baru dan sidik semua berkas
A = {f: sidik('aset/' + f, 10, IPAD if f in baru else AKAR) for f in sorted({*induk, *baru}) if not f.endswith('.mp3') and not f.startswith('m_')}
A.update({f: sidik('aset/' + f, 10, IPAD) for f in baru if f.endswith('.mp3')})
s = ganti(baca('bumi.js', IPAD), r'const HS = \{.*?\};', 'const HS = ' + json.dumps(A, separators=(',', ':')) + ';', 'tabel HS di ipad/bumi.js')
tulis('bumi.js', ganti(s, r'const LOK = new Set\(\[.*?\]\);', 'const LOK = new Set(' + json.dumps(baru, separators=(',', ':')) + ');', 'daftar LOK di ipad/bumi.js'), IPAD)
# 2) gaya.css dan index.html: arahkan aset, lalu sidik modul JS di import map
aset = lambda s: re.sub(r'''((?:url\(|href="))(?:\.\./)?aset/([\w.-]+)''', lambda m: m.group(1) + ('' if m.group(2) in baru else '../') + 'aset/' + m.group(2), s)
tulis('gaya.css', aset(baca('gaya.css', IPAD)), IPAD)
q = lambda f, d=IPAD, p='./': f'{p}{f}?h=' + sidik(f, 10, d)
peta = {'three': q('pustaka/three.module.min.js', AKAR, '../'), '@dimforge/rapier3d-compat': q('pustaka/rapier.es.js', AKAR, '../')}
peta.update({'./' + f: q(f) for f in sorted(os.listdir(IPAD)) if f.endswith('.js')})
s = ganti(aset(baca('index.html', IPAD)), r'<script type="importmap">.*?</script>', '<script type="importmap">' + json.dumps({'imports': peta}, separators=(',', ':')) + '</script>', 'import map')
for f in ('mulai.js', 'gaya.css'): s = ganti(s, r'(src|href)="' + re.escape(f) + r'(\?h=\w+)?"', lambda m: f'{m.group(1)}="{q(f)[2:]}"', f)
for p in re.findall(r'(?:src|href)="((?:\.\./)?[\w./-]+)(?:\?h=\w+)?"', s) + re.findall(r'url\(((?:\.\./)?aset/[\w.-]+)\)', baca('gaya.css', IPAD)):
    if not os.path.exists(os.path.join(IPAD, p)): sys.exit(f'ipad: {p} tidak ada')
tulis('index.html', s, IPAD)

# ---------- 4.0: hanya index.html (pengalih iPad) yang boleh berbeda dari daftar lama
lama = baca('versi.txt'); L0 = {p: h for h, _, p in (b.split(' ') for b in lama.split('\n') if re.match(r'[0-9a-f]{64} ', b))}
if f'\nkode {BEKU}\n' not in lama: sys.exit(f'versi.txt harus tetap kode {BEKU}')
L = []
for r, D, F in os.walk(AKAR):
    D[:] = [d for d in D if not d.startswith('.') and d not in ('alat', '__pycache__') and not (r == AKAR and d == 'ipad')]
    for f in F:
        p = os.path.relpath(os.path.join(r, f), AKAR).replace(os.sep, '/')
        if p == 'versi.txt' or f.startswith('.'): continue
        h = sidik(p, 64)
        if p != 'index.html' and L0.get(p) != h: sys.exit(f'Berkas versi 4.0 berubah: {p}. Kembalikan, perubahan hanya boleh di ipad/.')
        L.append((h, os.path.getsize(os.path.join(r, f)), p))
hilang = set(L0) - {p for _, _, p in L}
if hilang: sys.exit(f'Berkas versi 4.0 hilang: {sorted(hilang)[:3]}')
L.sort(key=lambda x: x[2]); kepala = lama[:lama.index('berkas ')]
tulis('versi.txt', f'{kepala}berkas {len(L)}\n' + '\n'.join(f'{h} {u} {p}' for h, u, p in L) + '\nakhir\n')
n = [os.path.getsize(os.path.join(r, f)) for r, _, F in os.walk(IPAD) for f in F]
print(f'iPad: Metro Reign versi {versi} (kode {kode}), {len(n)} berkas sendiri, {sum(n) / 1e6:.1f} MB. Versi 4.0 utuh: {len(L)} berkas, kode {BEKU}.')
