// Percakapan sehari-hari dengan pacar. Bahasanya aku dan kamu, topiknya hal biasa: makan, capek, belanja, janji, dan rindu.
// Tiap baris: [tokoh, kalimat, emosi]. 'r' = Alex, 'p' = pacarnya. rumah:1 = hanya kalau sedang bersama, bukan lewat telepon.
import { CAKAP_B, SERUMAH_B } from './pasangan.js';
export const CAKAP = {
  dinda: {
    telp: ['Halo, sayang. Baru saja aku mau telepon kamu.', 'Halo. Aku lagi istirahat sebentar. Kenapa? Kangen, ya?'], pamit: 'Hati-hati di jalan, ya. Kabari kalau sudah sampai.', ajak: 'Boleh! Aku di depan kafe. Jemput, ya, aku malas naik ojek.', sapa: 'Sudah pulang? Cuci tangan dulu, baru cerita.',
    obrol: [
      { L: [['p', 'Kamu sudah makan belum? Jangan bilang cuma kopi.'], ['r', 'Belum. Tadi keburu ke bengkel.'], ['p', 'Ya ampun. Nanti aku masakin telur dadar, ya. Harus habis.']] },
      { L: [['p', 'Tadi ada pelanggan pesan kopi, tapi tidak mau pakai kopi.'], ['r', 'Terus kamu kasih apa?'], ['p', 'Susu hangat. Katanya itu kopi terenak di kota ini.']] },
      { rumah: 1, L: [['p', 'Kakiku pegal. Delapan jam berdiri terus.'], ['r', 'Sini, duduk dulu. Aku pijat kakimu.'], ['p', 'Nah, ini baru namanya pacar.']] },
      { L: [['p', 'Minggu depan ibuku ulang tahun. Kamu ikut, ya?'], ['r', 'Ikut. Aku harus bawa apa?'], ['p', 'Bawa diri saja. Sama kue. Kue yang besar.']] },
      { rumah: 1, L: [['p', 'Kamu capek, ya? Dari tadi diam saja.'], ['r', 'Sedikit. Tapi sudah mendingan, ada kamu.'], ['p', 'Gombal. Tapi lanjutkan.']] }],
    jemput: [['p', 'Akhirnya datang juga. Aku sudah wangi dari satu jam yang lalu.'], ['r', 'Maaf, tadi macet.'], ['p', 'Pelan-pelan saja nyetirnya. Aku masih mau lama-lama sama kamu.']],
    mandi: [['p', 'Alex, samponya masuk mata!'], ['r', 'Sini, aku bilas. Jangan gerak.'], ['p', 'Kamu sengaja, kan? Awas, ya, aku balas!']],
    makan: [['p', 'Kurang asin tidak? Jujur saja.'], ['r', 'Enak, kok. Aku mau tambah.']], nonton: 'Jangan ganti salurannya. Ini lagi seru.', malam: 'Malam ini aku menginap, ya? Aku tidak mau pulang.', pagi: 'Pagi, sayang. Kopinya sudah kubuat. Bangun, dong.' },
  maya: {
    telp: ['Halo. Sebentar, kunci pasnya jatuh. Nah. Ada apa?', 'Eh, kamu. Baru saja aku cerita soal kamu ke anak-anak bengkel.'], pamit: 'Oke. Jangan ngebut tanpa aku.', ajak: 'Mau. Aku di pinggir jalan dekat sirkuit. Jemput, ya, mobilku lagi dibongkar.', sapa: 'Nah, ini dia orangnya. Dari mana saja?',
    obrol: [
      { rumah: 1, L: [['p', 'Tanganku bau oli. Jangan pegang-pegang dulu.'], ['r', 'Aku juga bau oli. Kita seri.'], ['p', 'Dasar. Ya sudah, sini.']] },
      { L: [['p', 'Rem mobilmu sudah dicek belum?'], ['r', 'Sudah. Dua kali, soalnya kamu yang tanya.'], ['p', 'Bagus. Aku tidak mau ditelepon rumah sakit.']] },
      { rumah: 1, L: [['p', 'Aku lapar. Masak mi, yuk. Telurnya dua.'], ['r', 'Siapa yang masak?'], ['p', 'Yang kalah suit. Siap? Batu, gunting, kertas!']] },
      { L: [['p', 'Tadi aku menang balapan, lho. Tipis, tapi menang.'], ['r', 'Kok tidak cerita dari tadi? Selamat!'], ['p', 'Aku mau dengar suaramu kaget begitu.']] },
      { L: [['p', 'Jangan pulang malam-malam terus. Aku jadi susah tidur.'], ['r', 'Iya. Nanti aku kabari kalau telat.'], ['p', 'Janji, ya. Satu pesan saja cukup.']] }],
    jemput: [['p', 'Geser. Aku yang nyetir.'], ['r', 'Duduk manis saja. Kali ini aku yang jemput.'], ['p', 'Ya sudah. Tapi aku yang pilih lagunya.']],
    mandi: [['p', 'Airnya dingin! Putar ke kanan!'], ['r', 'Itu sudah paling panas.'], ['p', 'Besok kubongkar pemanasnya. Sini, sekarang giliran rambutmu.']],
    makan: [['p', 'Ini kamu yang masak? Kok enak?'], ['r', 'Kenapa kagetnya begitu?']], nonton: 'Film ini bohong semua. Mobil tidak bisa lompat begitu.', malam: 'Aku menginap, ya. Sudah nyaman, malas pulang.', pagi: 'Bangun, tukang tidur. Sarapannya keburu dingin.' },
  sari: {
    telp: ['Halo, Alex. Kamu baik-baik saja, kan?', 'Halo. Pas sekali, aku baru selesai makan siang.'], pamit: 'Jangan lupa minum air putih, ya.', ajak: 'Boleh. Aku hampir selesai jaga. Jemput di depan klinik, ya.', sapa: 'Kamu pulang. Ada yang luka tidak?',
    obrol: [
      { L: [['p', 'Kamu tidur jam berapa semalam?'], ['r', 'Jam dua. Mungkin jam tiga.'], ['p', 'Alex. Malam ini jam sepuluh sudah di kasur, ya.']] },
      { L: [['p', 'Hari ini ada bayi lahir. Rambutnya tebal sekali.'], ['r', 'Kamu senang sekali ceritanya.'], ['p', 'Iya. Hari seperti ini yang bikin capeknya hilang.']] },
      { rumah: 1, L: [['p', 'Boleh pinjam bahumu sebentar? Hari ini berat.'], ['r', 'Sini. Tidak usah cerita dulu kalau belum mau.'], ['p', 'Makasih. Begini saja sudah cukup.']] },
      { L: [['p', 'Belanjaan habis. Nanti beli sayur, telur, sama sabun, ya.'], ['r', 'Siap. Ada lagi?'], ['p', 'Ada. Jangan beli keripik lagi.']] },
      { L: [['p', 'Lukamu yang kemarin masih sakit?'], ['r', 'Sudah tidak. Dokternya bagus.'], ['p', 'Merayu dokter tidak dapat diskon, lho.']] }],
    jemput: [['p', 'Terima kasih sudah jemput. Kakiku rasanya mau copot.'], ['r', 'Sandarkan saja kursinya. Nanti kubangunkan.'], ['p', 'Pakai sabuk pengamanmu dulu. Nah, baru jalan.']],
    mandi: [['p', 'Pelan-pelan, lantainya licin.'], ['r', 'Iya, Bu Dokter.'], ['p', 'Jangan panggil begitu. Eh, jangan ciprat-ciprat!']],
    makan: [['p', 'Sayurnya dihabiskan, ya. Jangan disisihkan.'], ['r', 'Ketahuan, ya.']], nonton: 'Dokter di film ini salah semua. Tapi aku penasaran.', malam: 'Malam ini aku libur jaga. Boleh aku di sini saja?', pagi: 'Pagi. Tidurmu nyenyak sekali. Ayo, sarapan dulu.' },
  nadia: {
    telp: ['Halo, ganteng. Aku baru bangun, jangan ditertawakan.', 'Hai, sayang. Sebentar, aku keluar dulu. Di dalam berisik.'], pamit: 'Dadah. Kirim foto kalau sudah sampai.', ajak: 'Mau! Aku di depan kelab. Jemput, ya, aku pakai sepatu tinggi.', sapa: 'Hei! Aku dengar suara mobilmu dari tadi.',
    obrol: [
      { L: [['p', 'Coba dengar ini. Lagu baruku, belum ada yang dengar.'], ['r', 'Bagus. Bagian tengahnya bikin merinding.'], ['p', 'Serius? Bagian itu kutulis waktu mikirin kamu.']] },
      { L: [['p', 'Semalam penuh sekali. Kupingku masih berdengung.'], ['r', 'Istirahat dulu. Nanti kubuatkan teh.'], ['p', 'Kamu ini, ya. Bikin orang betah.']] },
      { L: [['p', 'Kita ke pantai, yuk, kapan-kapan. Tanpa HP.'], ['r', 'Kamu? Tanpa HP?'], ['p', 'Satu jam saja. Setengah jam, deh.']] },
      { L: [['p', 'Kamu ingat tidak, waktu kita pertama ketemu?'], ['r', 'Ingat. Cuma aku yang tidak menari.'], ['p', 'Makanya aku penasaran. Ternyata orangnya manis.']] },
      { L: [['p', 'Aku kangen. Sudah, itu saja.'], ['r', 'Aku juga kangen. Nanti ketemu, ya?'], ['p', 'Jangan telat. Aku sudah dandan, lho.']] }],
    jemput: [['p', 'Wah, dijemput. Rasanya seperti orang penting.'], ['r', 'Memang penting.'], ['p', 'Naikkan sedikit suaranya. Nah, begitu.']],
    mandi: [['p', 'Suaraku bagus kalau di kamar mandi. Dengar, ya.'], ['r', 'Itu lagu iklan sabun.'], ['p', 'Namanya juga suasana. Ayo, kamu suara dua!']],
    makan: [['p', 'Aku foto dulu, ya. Jangan dimakan dulu!'], ['r', 'Keburu dingin, nih.']], nonton: 'Musik filmnya bagus. Nanti kupinjam idenya.', malam: 'Malam ini tidak ada panggung. Cuma kamu sama aku.', pagi: 'Pagi? Baru jam segini. Lima menit lagi, ya.' } };
export const ALEX = { ajak: 'Ke rumahku, yuk. Aku jemput sekarang.', pamit: 'Ya sudah, aku lanjut dulu. Sampai nanti.', kangen: 'Aku kangen. Lagi apa?', serumah: 'Aku senang kamu tinggal di sini.', pulang: 'Aku pulang.' };
Object.assign(CAKAP, CAKAP_B);
export const SERUMAH = { ...SERUMAH_B, dinda: 'Jadi ini rumah kita sekarang. Aku taruh mesin kopiku di dapur, ya.', maya: 'Garasinya bagi dua. Dapurnya punyamu.', sari: 'Rasanya enak, pulang ke tempat yang ada kamunya.', nadia: 'Kamar tamu jadi studio, ya? Boleh, ya?' };
// semua kalimat, untuk membuat suaranya
export const semuaKalimat = () => { const O = []; const t = (s, k) => O.push([s, k]); for (const id in CAKAP) { const Q = CAKAP[id]; Q.telp.forEach(k => t(id, k)); for (const n of ['pamit', 'ajak', 'sapa', 'nonton', 'malam', 'pagi']) t(id, Q[n]); for (const o of [...Q.obrol, { L: Q.jemput }, { L: Q.mandi }, { L: Q.makan }]) for (const [s, k] of o.L) t(s === 'r' ? 'raka' : id, k); t(id, SERUMAH[id]); } for (const n in ALEX) t('raka', ALEX[n]); const u = new Set(); return O.filter(q => { const k = q.join('|'); if (u.has(k)) return false; u.add(k); return true; }); };
