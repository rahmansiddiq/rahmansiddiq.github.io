// Mode cerita: bab utama, misi sampingan, dan rahasia. Hanya data dan pencatat kemajuan.
export const NPC={
 raja:{n:'Mama Yosefa',l:{wanita:1,berat:.35,wajah:[0,0,.9],kulit:'#6b4430',rambut:'afro',wRambut:'#241a17',potongan:'kaos',wBaju:'#c93a35',wCelana:'#2b3a55',rompi:false,topi:'tidak',tinggi:.3}},
 natuna:{n:'Pak Long Rizal',l:{wanita:0,berat:.3,wajah:[.8,0,0],kulit:'#8f5d3e',rambut:'cepak',wRambut:'#2a2523',jenggot:.7,potongan:'panjang',wBaju:'#4f6b3a',wCelana:'#33363a',rompi:false,topi:'caping',tinggi:.45}},
 moraine:{n:'Claire',l:{wanita:1,berat:-.1,wajah:[0,1,0],kulit:'#e6b596',rambut:'kuncir',wRambut:'#8a5328',mata:'#3f6f96',potongan:'panjang',wBaju:'#6b6a45',wCelana:'#4a3a2a',rompi:true,wRompi:'#2f4a35',topi:'rimba',wTopi:'#6b6340',tinggi:.6}},
 amazon:{n:'Seu João',l:{wanita:0,berat:0,otot:.6,wajah:[.3,.3,.4],kulit:'#7d4f35',rambut:'pendek',jenggot:.5,potongan:'kaos',wBaju:'#e0a52a',wCelana:'#4b4a3a',rompi:false,topi:'cap',wTopi:'#1f7a86',tinggi:.4}},
 florida:{n:'Kapten Rosa',l:{wanita:1,berat:.1,otot:.5,wajah:[.2,.5,.2],kulit:'#b87c56',rambut:'bob',wRambut:'#1c1411',potongan:'kaos',wBaju:'#f0efe8',wCelana:'#2d5f73',rompi:true,wRompi:'#d8542f',topi:'cap',wTopi:'#1c2226',kacamata:'gelap',tinggi:.55}},
 lofoten:{n:'Ingrid',l:{wanita:1,berat:.15,wajah:[0,1,0],kulit:'#efc4ab',rambut:'kepang',wRambut:'#dcc48c',mata:'#3f6f96',potongan:'overall',rompi:false,topi:'kupluk',wTopi:'#8c2f1c',tinggi:.8}},
 biwa:{n:'Haruto-san',l:{wanita:0,berat:-.3,wajah:[1,0,0],kulit:'#dda886',rambut:'rapi',wRambut:'#c9c9c6',jenggot:.25,potongan:'kimono',wBaju:'#33496b',rompi:false,topi:'tidak',tinggi:.3}},
 karang:{n:'Dr. Talia',l:{wanita:1,berat:-.1,otot:.4,wajah:[.1,.3,.6],kulit:'#8f5a3c',rambut:'panjang',wRambut:'#1c1411',potongan:'panjang',wBaju:'#2d5f73',wCelana:'#7c6a4c',rompi:false,topi:'tidak',tinggi:.55}}};
export const KAKEK={n:'Kakek Samad',l:{wanita:0,berat:-.25,wajah:[.8,0,.1],kulit:'#8a5a3d',rambut:'rapi',wRambut:'#e4e2dc',jenggot:.85,potongan:'panjang',wBaju:'#d8dcd6',wCelana:'#4a3a2a',rompi:true,wRompi:'#6b6a45',topi:'rimba',wTopi:'#8a7f57',tinggi:.35}};
const T=(j,t,n=1,s={})=>({j,t,n,s});
export const BAB=[
 {spot:'raja',judul:'Buku yang kembali',buka:['Kamu cucunya Samad dari Pulau Galang? Tuhan, matamu persis mata dia.','Tiga bulan lalu kakekmu mancing di sini. Ia pergi sebelum subuh. Yang tertinggal cuma buku catatan ini, dan semua halamannya sudah dirobek.','Ia bilang, kalau kamu datang, ajari dulu kamu makan dari laut. Jadi tangkap dua ekor ikan. Habis itu, cari di pantai. Angin semalam membawa kertas.'],
  tugas:[T('tangkap','Tangkap ikan di Raja Ampat',2),T('cari','Cari halaman yang terbawa angin di pantai',1,{o:'halaman'})],
  tutup:['Itu tulisan tangannya. "Si Biru lewat Natuna waktu langit jingga."','Si Biru. Empat puluh tahun lalu ia menangkap marlin itu, lalu melepasnya dengan cincin perak di siripnya. Tidak ada yang percaya.','Berangkatlah ke Natuna. Cari Rizal, nakhoda paling cerewet di utara.'],hadiah:{koin:900}},
 {spot:'natuna',judul:'Langit jingga',buka:['Naik, naik! Hati-hati kepalamu. Samad selalu terbentur di situ juga.','Kakekmu menyewa kapal ini tiga malam. Kerjanya cuma menatap air waktu senja.','Kau tarik dulu dua tenggiri. Lalu satu ikan lagi saat senja, biar aku lihat apa kau sesabar dia.'],
  tugas:[T('tangkap','Tangkap tenggiri',2,{k:'tenggiri'}),T('tangkap','Tangkap ikan apa saja saat senja',1,{cuaca:'senja'})],
  tutup:['Tanganmu tenang. Baik, ini titipannya: halaman kedua, kubungkus plastik es.','"Belajar diam di air yang diam." Di belakangnya ada gambar gunung dengan sepuluh puncak.','Itu Danau Moraine, Kanada. Bawa jaket. Dan bawa joran ini, jangan mancing marlin pakai galah jemuran.'],hadiah:{koin:1200,item:['joran','karbon']}},
 {spot:'moraine',judul:'Air yang diam',buka:['Kamu berjalan seperti orang kota. Ikan mendengar langkahmu dari ujung dermaga.','Kakekmu duduk di sini seminggu. Ia tidak pernah menarik lebih dari yang ia makan.','Tangkap trout pelangi, lalu tangkap satu pike. Setelah itu, periksa peti biru di dermaga. Kuncinya kubiarkan terbuka.'],
  tugas:[T('tangkap','Tangkap trout pelangi',1,{k:'trout'}),T('tangkap','Tangkap pike utara',1,{k:'pike'}),T('cari','Periksa peti biru di dermaga',1,{o:'peti_biru'})],
  tutup:['Halaman ketiga. "Sungai yang coklat menyimpan yang tua." Ia menggambar sisik sebesar telapak tangan.','Arapaima. Berarti Amazon. Ia pasti menemui João.','Ambil juga gulungan senar ini. Di sana semua ikan punya gigi.'],hadiah:{koin:1500,item:['senar','pe']}},
 {spot:'amazon',judul:'Yang tua di air coklat',buka:['Samad! Ah, bukan. Cucunya. Jalanmu saja yang mirip.','Kakekmu menolong perahuku yang bocor. Sebagai gantinya kuajari ia menunggu arapaima naik bernapas.','Piranha dulu, tiga ekor, untuk umpan. Lalu dapatkan peacock bass seberat 4 kilo atau lebih.'],
  tugas:[T('tangkap','Tangkap piranha merah',3,{k:'piranha'}),T('tangkap','Tangkap peacock bass 4 kg ke atas',1,{k:'bass',kg:4})],
  tutup:['Kuat juga lenganmu. Ini halaman keempat, agak lembap. Maaf, aku pernah pakai buat alas kopi.','"Rosa tahu arus yang membawanya." Rosa itu kapten di Florida. Galak, tapi hatinya baik.'],hadiah:{koin:2200,item:['reel','r5000']}},
 {spot:'florida',judul:'Arus Rosa',buka:['Jangan sentuh radioku. Kakekmu menyentuhnya, sekarang ia cuma mau menangkap satu stasiun.','Marlin menumpang arus hangat dari sini. Kalau mau tahu jalurnya, kau harus bisa membaca air.','Tangkap mahi-mahi. Lalu buktikan lenganmu: lempar umpan sejauh 30 meter.'],
  tugas:[T('tangkap','Tangkap mahi-mahi',1,{k:'mahi'}),T('lempar','Lempar umpan 30 meter atau lebih',1,{m:30})],
  tutup:['Lumayan. Samad butuh dua hari untuk itu. Jangan bilang ia tahu aku cerita.','Halaman kelima: "Dingin mengajarkan pulang." Ia naik kapal ke utara, ke Lofoten.','Ini umpan cumi buatanku sendiri. Simpan untuk ikan yang pantas.'],hadiah:{koin:3000,item:['umpan','cumi']}},
 {spot:'lofoten',judul:'Dingin mengajarkan pulang',buka:['Masuk, anginnya tajam. Kakekmu tidur di gudang ikanku dua minggu. Mendengkurnya lebih keras dari kapal.','Setiap malam ia menulis surat untukmu. Lalu ia simpan. Katanya belum waktunya.','Aku butuh ikan sebelum musim tutup. Bawakan kod dan salmon. Suratnya ada di belakang, terselip di tong.'],
  tugas:[T('tangkap','Tangkap kod Atlantik',2,{k:'kod'}),T('tangkap','Tangkap salmon Atlantik',1,{k:'salmon'}),T('cari','Cari surat di tong dekat pangkal dermaga',1,{o:'surat'})],
  tutup:['Bacalah. Aku tidak mengintip. Baik, aku mengintip sedikit.','"Cucuku, aku bukan mengejar ikan. Aku mengejar hari waktu ayahmu masih kecil dan kami melepas Si Biru bersama."','"Kalau kamu membaca ini, temui Haruto. Joranku ada padanya."'],hadiah:{koin:3800}},
 {spot:'biwa',judul:'Joran untuk dua orang',buka:['Selamat datang. Samad-san memesan joran ini setahun lalu. Ia minta gagangnya cukup panjang untuk dua pasang tangan.','Sebelum kuberikan, danau harus mengenalmu. Dua ikan mas. Kemudian satu tangkapan dalam kabut.','Dan jangan tergesa. Koi emas purba hanya muncul bagi yang lupa sedang menunggu.'],
  tugas:[T('tangkap','Tangkap ikan mas',2,{k:'mas'}),T('tangkap','Tangkap ikan apa saja saat berkabut',1,{cuaca:'kabut'})],
  tutup:['Danau sudah mengenalmu. Ambillah joran ini.','Halaman terakhir ia tinggalkan di gagangnya: "Karang besar, waktu senja. Kakek tunggu di sana."'],hadiah:{koin:4500,item:['joran','titan'],item2:['senar','pe12']}},
 {spot:'karang',judul:'Si Biru',buka:['Kamu pasti cucunya. Ia duduk di ujung pantai setiap sore, tidak mau dipanggil masuk.','Penanda satelitku mencatat satu marlin tua lewat sini. Di siripnya ada cincin perak. Kukira alatku rusak.','Ia sudah dekat. Lempar umpanmu waktu senja. Dan nanti, kamu yang memutuskan ia dibawa atau dilepas.'],
  tugas:[T('sibiru','Hadapi Si Biru saat senja',1,{cuaca:'senja'})],
  tutup:['Kamu melepasnya. Persis seperti ayahmu dulu.','Maaf Kakek pergi tanpa pamit. Kakek takut lupa wajah hari itu. Ternyata yang Kakek cari berdiri di sini.','Ayo pulang. Tapi sebelum itu, satu lemparan lagi. Berdua.'],akhir:1,hadiah:{koin:12000,item:['joran','poseidon']}}];
const M=(id,spot,judul,ajak,t,n,j,s,koin)=>({id,spot,judul,ajak,t,n,j,s,koin});
export const SISI=[
 M('homestay','raja','Makan malam tamu','Tamu homestay datang rombongan. Bisa carikan empat ekor ikan?','Tangkap ikan di Raja Ampat',4,'tangkap',{},600),
 M('lincah','raja','Pantai panas','Anak-anak menantangmu lompat di pasir panas sepuluh kali. Jangan kalah, ya.','Lompat di Raja Ampat',10,'lompat',{},300),
 M('badai','natuna','Nyali badai','Orang bilang ikan besar naik waktu badai. Aku mau bukti, bukan cerita.','Tangkap ikan di Natuna saat badai',2,'tangkap',{cuaca:'badai'},1400),
 M('timbang','natuna','Isi palka','Palka masih kosong. Isi 40 kilo, baru kita pulang.','Kumpulkan berat ikan di Natuna (kg)',40,'berat',{},1500),
 M('malam','moraine','Pengamat bintang','Aku mendata ikan yang makan malam hari. Bantu dua ekor saja.','Tangkap ikan di Moraine saat malam',2,'tangkap',{cuaca:'malam'},900),
 M('lepas','moraine','Tangkap dan lepas','Danau ini kecil. Lepaskan tiga ikan, biar tahun depan masih ada.','Lepas ikan di Moraine',3,'lepas',{},1100),
 M('cacing','amazon','Cara lama','Umpan mahal itu untuk turis. Tangkap tiga ekor pakai cacing.','Tangkap ikan di Amazon dengan cacing',3,'tangkap',{umpan:'cacing'},1300),
 M('langka','florida','Taruhan Rosa','Aku bertaruh sepuluh dolar kau tidak bisa dapat ikan epik atau lebih langka.','Tangkap ikan epik ke atas',1,'tangkap',{tier:3},2500),
 M('gudang','lofoten','Rak pengeringan','Rakku muat enam ekor lagi. Isi sebelum salju turun.','Tangkap ikan di Lofoten',6,'tangkap',{},2200),
 M('sabar','biwa','Latihan sabar','Tangkap tiga ikan berturut-turut tanpa satu pun lepas.','Tangkapan beruntun tanpa gagal',3,'runtun',{},2600),
 M('data','karang','Data untuk Talia','Aku perlu ukuran tiga ikan langka atau lebih dari karang ini.','Tangkap ikan langka ke atas di Great Barrier Reef',3,'tangkap',{tier:2},2800),
 M('jauh','karang','Lewat karang luar','Alat sensorku ada di luar karang. Lempar 40 meter, lihat apa yang menyahut.','Lempar umpan 40 meter',2,'lempar',{m:40},2400)];
export const RAHASIA={
 botol:{n:'Pesan dalam botol',p:'Laut Raja Ampat kadang mengembalikan surat.',c:'"Untuk siapa pun: ikan terbesar selalu yang lepas." Tanpa nama, tahun 1986.',koin:500},
 radio:{n:'Stasiun 1986',p:'Kapten Rosa melarangmu menyentuh sesuatu.',c:'Radio berderak, lalu memutar sandi Morse: K-A-I-L. Rosa pura-pura tidak dengar.',koin:600},
 kucing:{n:'Kucing dermaga',p:'Di Danau Biwa, papan yang diinjak berkali-kali membangunkan seseorang.',c:'Kucing belang ini bernama Kail. Ia mendengkur, lalu mencuri satu cacing.',koin:700},
 bebek:{n:'Salam dari Rawa',p:'Ada pendatang di Sungai Amazon. Lempar umpan ke dekatnya.',c:'Bebek ini terbang jauh dari Kabut di Rawa. Ia lega di sini tidak ada senapan.',koin:900},
 ufo:{n:'Bukan bintang',p:'Malam di Danau Moraine. Dongakkan kepala.',c:'Cahaya itu berhenti, berkedip tiga kali, lalu melesat. Tidak ada yang akan percaya.',koin:1200},
 naga:{n:'Punggung di kabut',p:'Fjord Lofoten berkabut menyembunyikan sesuatu yang panjang.',c:'Empat punggung naik bergantian, lalu hilang. Orang sini menyebutnya Selma.',koin:1200},
 paus:{n:'Raksasa senja',p:'Tatap laut Natuna saat langit jingga.',c:'Paus bungkuk melompat penuh. Pak Long Rizal menurunkan topinya.',koin:1000},
 peti:{n:'Peti perompak',p:'Jauh di kanan pantai Great Barrier Reef, pasirnya pernah digali.',c:'Isinya koin, peta Batam lama, dan kuitansi warung kopi.',koin:5000},
 penyu:{n:'Ibu penyu',p:'Pantai karang saat malam. Jalan pelan.',c:'Ia bertelur 112 butir, menutupnya rapi, lalu pulang ke laut.',koin:1000},
 bot:{n:'Sepatu bot kiri',p:'Tidak semua yang menyambar itu ikan.',c:'Ukuran 43, sebelah kiri. Yang kanan masih di luar sana.',koin:430}};
export const tier={biasa:1,langka:2,epik:3,legendaris:4,mitos:5};
export const awalC=()=>({mode:'bebas',bab:0,l:-1,n:0,sisi:{},rahasia:[],runtun:0,tamat:0});
const cocok=(s,d)=>(!s.k||s.k==d.k)&&(!s.kg||d.kg>=s.kg)&&(!s.cuaca||s.cuaca==d.cuaca)&&(!s.umpan||s.umpan==d.umpan)&&(!s.tier||tier[d.r]>=s.tier)&&(!s.m||d.m>=s.m)&&(!s.o||s.o==d.o);
export class Cerita{
  constructor(ambil,kabar){this.S=ambil;this.kabar=kabar}
  get c(){return this.S().c}
  get bab(){return this.c.mode=='cerita'?BAB[this.c.bab]:null}
  get tugas(){const b=this.bab;return b&&this.c.l>=0?b.tugas[this.c.l]:null}
  // teks tujuan sekarang
  tujuan(spot,nama){const b=this.bab;if(!b)return null;if(b.spot!=spot)return{j:b.judul,t:`Berangkat ke ${nama(b.spot)}`,peta:1};if(this.c.l<0)return{j:b.judul,t:`Temui ${NPC[b.spot].n}`};const t=this.tugas;return t?{j:b.judul,t:t.t+(t.n>1?` (${Math.floor(this.c.n)}/${t.n})`:'')}:{j:b.judul,t:b.akhir?'Temui Kakek Samad':`Kembali ke ${NPC[b.spot].n}`}}
  terbuka(id){const c=this.c;return !!c.tamat||BAB.findIndex(b=>b.spot==id)<=Math.max(c.maks||0,c.bab)}
  lapor(j,d){const c=this.c,t=this.tugas;if(t&&d.spot==this.bab.spot&&t.j==j&&cocok(t.s,d)){c.n+=1;if(c.n>=t.n){c.l++;c.n=0;this.kabar('tugas',this.bab.tugas[c.l]?.t||(this.bab.akhir?'Temui Kakek Samad':`Kembali ke ${NPC[this.bab.spot].n}`))}else this.kabar('maju',`${t.t} (${c.n}/${t.n})`)}
    if(j=='tangkap')c.runtun++;if(j=='gagal')c.runtun=0;
    for(const m of SISI){const v=c.sisi[m.id];if(v==null||v<0||m.spot!=d.spot)continue;let a=0;if(m.j==j&&cocok(m.s,d))a=1;if(m.j=='berat'&&j=='tangkap')a=d.kg;if(m.j=='runtun'&&(j=='tangkap'||j=='gagal')){c.sisi[m.id]=j=='gagal'?0:v+1;a=0;if(c.sisi[m.id]>=m.n){c.sisi[m.id]=-1;this.kabar('sisi',m)}continue}if(a){c.sisi[m.id]=v+a;if(c.sisi[m.id]>=m.n){c.sisi[m.id]=-1;this.kabar('sisi',m)}}}}
  temu(id){if(this.c.rahasia.includes(id))return false;this.c.rahasia.push(id);this.kabar('rahasia',{id,...RAHASIA[id]});return true}
}
