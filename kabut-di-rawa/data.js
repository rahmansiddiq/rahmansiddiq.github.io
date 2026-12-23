// Isi permainan: stage, level, senjata, toko. Ubah angka di sini untuk menyetel keseimbangan.
export const STAGES=[
 {n:'Rawa Fajar',d:'Kabut tipis, bebek masih tenang',r:0,sky:['#4a4a8a','#c58a9a','#ffb27a'],mt:'#7a6f8f'},
 {n:'Telaga Teratai',d:'Siang cerah, terbang lebih tinggi',r:1,mir:1,sky:['#1f5fae','#6fa8dc','#cfe6f2'],mt:'#4f7ba5'},
 {n:'Muara Senja',d:'Silau matahari, kawanan lebih besar',r:2,sky:['#47306f','#b0588f','#ff8f5a'],mt:'#7b4a72'},
 {n:'Kampung Purnama',d:'Gelap, sasaran tinggal siluet',r:3,mir:1,sky:['#070d1f','#16294a','#36557c'],mt:'#1a2c48'},
 {n:'Rawa Badai',d:'Hujan, petir, dan angin kencang',r:4,sky:['#1c252c','#475660','#87979c'],mt:'#3a474f'},
 {n:'Kaki Gunung Api',d:'Hujan abu, semua serba cepat',r:5,sky:['#130c12','#4a1c18','#d2451a'],mt:'#2a1215'}];
export const TIPE=['Pemanasan','Kawanan','Hemat peluru','Kejar waktu','Raja Rawa'];
// n = urutan level 0..29; ease = keringanan setelah gagal berulang
export function level(s,l,fail){const n=s*5+l,ease=Math.min(3,fail)*.07,t=n/29,c={n,s,l,tipe:l,ease,
  total:9+Math.floor(n/4),speed:(1+n*.027)*(1-ease),near:13+n*.12,far:24+n*.52,zig:n*.045*(1-ease),kun:.14+t*.2,grp:Math.min(4,1+Math.floor(n/7)),angsa:n>5?.08+t*.14:0,emas:.07};
 c.need=Math.max(4,Math.round(c.total*(.52+.26*t-ease)));
 if(l===1){c.total+=4;c.need+=2;c.grp+=2}
 if(l===2)c.ammo=Math.ceil(c.need*(2.3-.45*t+ease*2));
 if(l===3){c.time=Math.round(48+ease*60);c.need=Math.round((7+n*.3)*(1-ease));c.total=99;c.grp+=1}
 if(l===4){c.time=Math.round(75+ease*90);c.boss=Math.round((9+s*5.5)*(1-ease));c.total=99;c.need=1}
 c.koin=70+n*14;return c}
export const SENJATA={
 ganda:{n:'Laras Ganda',d:'Klasik dan seimbang. Dua tembakan, lalu patahkan untuk mengisi.',harga:0,lv:1,mag:2,spread:.026,range:44,rate:.17,reload:1.75,dmg:1,bar:[55,45,60,30]},
 pompa:{n:'Pompa Rimba',d:'Lima peluru. Kokang tiap tembakan, isi satu per satu.',harga:900,lv:2,mag:5,spread:.03,range:45,rate:.6,shell:.42,dmg:1,bar:[55,48,45,65]},
 runduk:{n:'Runduk Elang',d:'Teropong untuk jarak jauh. Sulit, tetapi koin 1,6 kali.',harga:2600,lv:4,mag:5,spread:.0075,range:150,rate:.95,shell:.38,dmg:3,koin:1.6,zoom:1,bar:[95,100,30,65]},
 semi:{n:'Kilat Otomatis',d:'Tujuh peluru beruntun tanpa kokang. Cocok untuk kawanan.',harga:5200,lv:6,mag:7,spread:.029,range:49,rate:.19,shell:.33,dmg:1,bar:[55,55,95,90]},
 garuda:{n:'Garuda Emas',d:'Laras ganda berlapis emas. Sebaran lebar, isi ulang kilat.',harga:12000,lv:9,mag:2,spread:.043,range:62,rate:.15,reload:1.05,dmg:2,bar:[90,70,80,30]}};
export const BARN=['Daya','Jangkauan','Kecepatan','Isi'];
export const UPG={
 isi:{n:'Tangan cekatan',d:'Isi ulang 8% lebih cepat per tingkat',max:5,h:250},
 sebar:{n:'Choke lebar',d:'Sebaran peluru 7% lebih lebar per tingkat',max:5,h:300},
 jauh:{n:'Laras presisi',d:'Jangkauan 7% lebih jauh per tingkat',max:5,h:300},
 mag:{n:'Magasin panjang',d:'Satu peluru tambahan per tingkat. Tidak berlaku untuk laras ganda',max:3,h:600}};
export const AKS={
 senter:{n:'Senter laras',d:'Menerangi burung di malam hari dan saat badai',h:600},
 laser:{n:'Laser hijau',d:'Garis bidik dari moncong senapan',h:900},
 kaca:{n:'Kacamata pemburu',d:'Burung menyala lebih jelas di segala cuaca',h:1400},
 sabuk:{n:'Sabuk peluru',d:'Tambahan 5 peluru di level hemat peluru',h:1100},
 jimat:{n:'Jimat bambu',d:'Dua kali meleset pertama tidak memutus beruntun',h:1800},
 anjing:{n:'Anjing pelacak',d:'Koin dari setiap burung bertambah 25%',h:2400}};
export const BARANG={
 peluit:{n:'Peluit pemikat',d:'Memanggil kawanan yang terbang lambat',h:80,k:'1'},
 fokus:{n:'Kopi tubruk',d:'Semua melambat selama 5 detik',h:100,k:'2'},
 isi:{n:'Isi kilat',d:'Senapan langsung penuh',h:50,k:'3'}};
export const CORAK={
 jati:{n:'Kayu jati',h:0,c:'#8a5230'},hitam:{n:'Hitam doff',h:400,c:'#22242a'},kamo:{n:'Loreng rawa',h:700,c:'#5b6338'},batik:{n:'Batik parang',h:1200,c:'#6b3d1e'},emas:{n:'Ukir emas',h:3000,c:'#d9a441'}};
export const pangkat=xp=>1+Math.floor(Math.sqrt(xp/900)),xpUntuk=l=>(l-1)**2*900;
