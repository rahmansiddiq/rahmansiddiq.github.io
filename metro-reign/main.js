// Metro Reign — permainan dunia terbuka orisinal. Titik masuk: muat aset, putaran utama, mutu gambar, dan alur mati/tertangkap.
import { naik as tanahNaik } from './kontur.js';
import * as Vk from './vokal.js';
import * as Hb from './heboh.js';
import * as Dl from './dealer.js';
import * as THREE from 'three';
import { U, KUAL, Langit, pasang, PASANG } from './inti.js';
import { Pasca } from './pasca.js';
import * as Mt from './mutu.js';
import { Ir, target, giliran, catat, catatSelesai, ulang, timbang } from './irama.js';
import * as Bm from './bumi.js';
import * as Rg from './rig.js';
import * as Hi from './hiasan.js';
import * as Pn from './penampilan.js';
import * as Rb from './rambut.js';
import * as Salon from './salon.js';
import * as Pg from './perang.js';
import * as Ki from './kiamat.js';
import * as Fs from './fisika.js';
import * as Kd from './kendaraan.js';
import * as Ll from './lalu.js';
import * as Lg from './laga.js';
import * as E from './efek.js';
import * as Hs from './hias.js';
import * as Pl from './polisi.js';
import { pasangTarung } from './tarung.js';
import { Wg, pasangBangku, diklakson, kolam, putarKolam, Pl_ } from './warga.js';
import { P, PT, kam, initPemain, updatePemain, updateKamera, cekKamera, pindah, naik, turun, mobilDekat, lepasMobil } from './pemain.js';
import { K, initKendali, bacaKendali, tekan, picu } from './kendali.js';
import * as Sr from './suara.js';
import * as UI from './antarmuka.js';
import * as Ms from './misi.js';
import * as Bd from './bandara.js';
import * as Am from './armada.js';
import * as Lm from './lempar.js';
import * as Pr from './parasut.js';
import * as Nk from './nakal.js';
import * as Kr from './kereta.js';
import * as Rm from './rumput.js';
import * as Dm from './dalam.js';
import * as Ac from './acara.js';
import { giring } from './giring.js';
import * as Sl from './selam.js';
import * as Kl from './kolam.js';
import * as R3 from './resor3d.js';
import * as Rs from './resor.js';
import { initLakon } from './lakon.js';
import * as Kg from './kegiatan.js';
import * as Wl from './wilayah.js';
import * as Ws from './wisata.js';
import * as Jg from './jaga.js';
import * as Bk from './buka.js';
import { VERSI } from './versi.js';
import * as Ko from './kode.js';
import * as Mf from './modif.js';
const arg = new URLSearchParams(location.search), UJI = arg.has('uji');
export const G = { st: 'muat', jam: 16.7, hari: 1, hujan: 0, hujanT: 0, cuaca: 500, padat: 1, fps: 60, lambat: 1 };
// ---------- laju layar (60, 90, atau 120 Hz), dirasakan selama layar muat
G.hz = 60; G.iv = 0; const kedip = { l: 0, D: [], catat(t) { const d = t - this.l; this.l = t; if (this.D.length > 239 || d > 200) return; this.D.push(d); if (this.D.length % 60) return; const S = [...this.D].sort((a, b) => a - b), m = S[S.length * .2 | 0], R = S.filter(x => Math.abs(x - m) < m * .1); if (R.length < 18) return; G.iv = R.reduce((a, b) => a + b, 0) / R.length; G.hz = G.iv < 9.2 ? 120 : G.iv < 12.4 ? 90 : 60; } };
// ---------- mutu gambar
const { hp, tablet } = Mt; const MUTU_UJI = arg.get('mutu'), A_ = Ms.simpanan.atur; Mt.rapikan(A_); if (MUTU_UJI) A_.mutu = Mt.TINGKAT[MUTU_UJI] ? MUTU_UJI : 'sedang'; let otomatis = 'sedang'; G.kartu = ''; G.ukurGPU = 0;
const kanvas = document.getElementById('k'); let R, scene, cam, L, PP, D, PB, sembunyi = [], tanpa = [], eq;
const terapkanTingkat = () => { const { tingkat, pilih } = Mt.susun(A_, otomatis); G.mutu = tingkat; G.pilih = pilih; };
function renderer() {
  R = new THREE.WebGLRenderer({ canvas: kanvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: UJI, stencil: false, depth: false }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.info.autoReset = false;
  const gl = R.getContext(), k = Mt.tebak(gl); G.kartu = k.kartu; const h = A_.hasilUkur; otomatis = h && h.kartu === k.kartu && Mt.TINGKAT[h.tingkat] ? h.tingkat : k.tingkat; G.belumUkur = !(h && h.kartu === k.kartu && (h.n || 0) > 2); terapkanTingkat(); waktuGPU.x = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  kanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (Jg.Jg.pulih) return; Jg.catat('grafis', 'Kartu grafis berhenti, memori gambar ' + R.info.memory.geometries + '/' + R.info.memory.textures); if (A_.mutu === 'otomatis') { A_.hasilUkur = { kartu: G.kartu, tingkat: Mt.URUTAN[Math.max(0, Mt.URUTAN.indexOf(G.mutu) - 1)], n: 9 }; Ms.simpanAtur(); } G.st0 = G.st; if (document.hidden) { const f = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', f); hidupkan(); } }; document.addEventListener('visibilitychange', f); } else hidupkan(); function hidupkan() { UI.galat('Gambar terhenti karena memori penuh. Game dilanjutkan sendiri dari tempat terakhir.'); if (Jg.pulihkan('Kartu grafis berhenti') === false) UI.galat('Memori perangkat ini tidak cukup untuk kualitas sekarang. Tutup aplikasi lain, muat ulang, lalu pilih Hemat di Pengaturan.'); } });
}
// ukuran kanvas mengikuti layar; gambar 3D bisa lebih kecil lalu dibesarkan kembali dengan tajam
// aplikasi layar penuh di iPad melaporkan tinggi yang kurang setinggi bilah status, sehingga bagian bawah kosong.
// Tinggi penuh diputuskan sekali untuk tiap arah layar lalu dikunci, dan ukuran halaman tidak disentuh: kalau ikut berubah,
// iPad melaporkan ukuran baru terus-menerus dan layar naik-turun tanpa henti.
const kunciT = {}; function tinggiLayar() {
  let h = innerHeight; const w = innerWidth, mandiri = navigator.standalone === true || (matchMedia('(display-mode: standalone)').matches && /iPad|iPhone|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (mandiri) { const m = w > h, s = m ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height), l = screen.width + screen.height - s, k = s - h, id = m + '|' + w + '|' + s; if (Math.abs(l - w) < 3 && k > -3 && k < 70) { if (k > 0) kunciT[id] = true; if (kunciT[id]) h = s; } }
  const E = document.documentElement, tl = mandiri && kunciT[(w > innerHeight) + '|' + w + '|' + h] === true; if (E.classList.contains('tl') !== tl) E.classList.toggle('tl', tl); const v = h + 'px'; if (tl && E.style.getPropertyValue('--tl') !== v) E.style.setProperty('--tl', v); return h;
}
function ukur(paksa) {
  const w = innerWidth, h = tinggiLayar(), d = Math.min(devicePixelRatio || 1, KUAL.dpr), W = Math.max(320, Math.round(w * d)), H = Math.max(200, Math.round(h * d)), s = arg.has('skala') ? +arg.get('skala') : A_.resolusi ? A_.resolusi / 100 : Ir.skala, a = Math.max(240, Math.round(W * s / 2) * 2), b = Math.max(150, Math.round(H * s / 2) * 2);
  if (!paksa && a === G.lw && b === G.lh && W === G.kw && H === G.kh) return; if (W !== G.kw || H !== G.kh) { R.setPixelRatio(1); R.setSize(W, H, false); G.kw = W; G.kh = H; } G.lw = a; G.lh = b; cam.aspect = w / h; cam.updateProjectionMatrix(); PP.ukur(a, b, { aa: KUAL.aa, ao: KUAL.ao, ssr: KUAL.ssr, sinar: KUAL.sinar, fokus: KUAL.fokus, mekar: KUAL.mekar, besar: KUAL.besar, tajam: KUAL.tajam, bagus: KUAL.bagus }, W, H);
}
// ganti kualitas saat bermain; tekstur yang lebih besar menyusul di belakang layar
export async function gantiMutu(simpan = true) {
  const tek = KUAL.tek, or = KUAL.orang, hal = KUAL.halus, kunci = () => [KUAL.tap, KUAL.ssr, KUAL.halus].join(), k0 = kunci(); terapkanTingkat(); if (simpan) Ms.simpanAtur(); if (!L) return; ulang(A_.fps, -1); L.terapkan(); if (hal !== KUAL.halus) Kd.gantiMaterial(); if (k0 !== kunci()) for (const m of PASANG) m.needsUpdate = true; Bm.aturAniso(R); Rm.terapkan(); PB.last.x = 1e9; ukur(true); waktuGPU.bersih();
  if (tek !== KUAL.tek) await Bm.muatTekstur(R, true); if (or !== KUAL.orang) for (const [nm, m] of buatMat.m) await muatOrang(nm, m);
}
export const kualitas = () => ({ kartu: G.kartu, tingkat: G.mutu, pilih: G.pilih, ukuran: [G.lw, G.lh], kanvas: [G.kw, G.kh], fps: G.fps, gpu: G.ukurGPU, kejar: target(A_.fps) });
export const gantiResolusi = v => { A_.resolusi = v; Ms.simpanAtur(); ulang(A_.fps); ukur(true); waktuGPU.bersih(); };
const gantiFps = () => { ulang(A_.fps); ukur(true); waktuGPU.bersih(); if (A_.mutu === 'otomatis' && A_.hasilUkur?.ms) { const t = tingkatCocok(A_.hasilUkur); if (t !== G.mutu) { otomatis = A_.hasilUkur.tingkat = t; gantiMutu(); } } };
// waktu kerja kartu grafis per bingkai (kalau perangkat bisa mengukurnya)
const waktuGPU = { x: null, q: [], bebas: [], n: 0, rata: 0, jml: 0, bersih() { this.rata = 0; this.jml = 0; }, mulai() { if (!this.x || this.q.length > 3 || ++this.n % 5) return null; const gl = R.getContext(), q = this.bebas.pop() || gl.createQuery(); gl.beginQuery(this.x.TIME_ELAPSED_EXT, q); return q; }, akhir(q) { if (!q) return; R.getContext().endQuery(this.x.TIME_ELAPSED_EXT); this.q.push(q); }, baca() { const gl = R.getContext(); while (this.q.length && gl.getQueryParameter(this.q[0], gl.QUERY_RESULT_AVAILABLE)) { const q = this.q.shift(), g = gl.getParameter(this.x.GPU_DISJOINT_EXT), v = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; this.bebas.push(q); if (!g && v > .2 && v < 400) { this.jml++; this.rata = this.rata ? this.rata + (v - this.rata) * .12 : v; } } G.ukurGPU = this.rata; } };
const muatOrang = (nm, mat) => { const s = KUAL.orang, w = nm === 'raka' ? 3072 : ['mira', 'darma', 'laras', 'bara'].includes(nm) ? 2304 : 1536, f = hp ? .67 : 1, o = { w: Math.round(w * s * f), h: Math.round(w * 2 / 3 * s * f) }, nw = Math.round((w > 1536 ? 1536 : 768) * s), n = { w: nw, h: Math.round(nw * 2 / 3) }; if (nm === 'raka') { Pn.siapkan(o.w, o.h, n.w, n.h); return Pn.pakai(Pn.rupaKini(), true); } return Promise.all([Bm.tekstur(`o_${nm}.webp`, { ...o, srgb: true }), Bm.tekstur(`n_${nm}.webp`, n)]).then(([a, b]) => { mat.map.dispose(); mat.normalMap.dispose(); mat.map = a; mat.normalMap = b; mat.needsUpdate = true; mat.userData.siap = true; }).catch(() => { mat.userData.siap = true; }); };
// pakaian Alex: warna jaket, kaus, dan celana; warga: rona baju berbeda tiap orang, warna kulit tidak ikut berubah
export const BAJU = { j: '#3b413a', k: '#bdb6a8', c: '#2d3c52' }; const uB = { uBJ: { value: new THREE.Color() }, uBK: { value: new THREE.Color() }, uBC: { value: new THREE.Color() }, uAk: { value: new THREE.Vector3(1, 1, 1) }, uTp: { value: null } };
Pn.init(G, uB); G.rupa = () => { const S = Ms.simpanan, b = S.baju || {}; return { ...(S.rupa || {}), j: b.j, k: b.k, c: b.c, g: b.g || 'jaket' }; }; export function pakaianAlex(b) { const r = { ...Pn.rupaKini(), ...(b || {}) }; if (b && !b.g) r.g = 'jaket'; return Pn.pakai(r); } Pn.warnai();
const buatMat = nm => {
  const kos = (r, g, b) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; }, alex = nm === 'raka'; const mat = pasang(new THREE.MeshStandardMaterial({ map: kos(120, 100, 90), normalMap: kos(128, 128, 255), normalScale: new THREE.Vector2(1, -1), roughness: .74, alphaTest: .45, side: THREE.DoubleSide }), s => {
    if (alex) Object.assign(s.uniforms, uB); s.fragmentShader = '#define LENGKUNG\n' + (alex ? '#define MILIK 0.\nuniform vec3 uBJ,uBK,uBC,uAk;uniform sampler2D uTp;\n' : 'varying vec3 vBaju;\n') + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + (alex ? 'if(vMapUv.x<.6666){vec3 tp=texture2D(uTp,vec2(vMapUv.x*1.5,vMapUv.y)).rgb*uAk,dd=diffuseColor.rgb;float lm=dot(dd,vec3(.35,.5,.15));dd=mix(dd,lm*uBJ,tp.r);dd=mix(dd,lm*uBK,tp.g);dd=mix(dd,lm*uBC,tp.b);diffuseColor.rgb=dd;}' : 'if(vMapUv.x<.6666){vec3 d=diffuseColor.rgb;float kl=smoothstep(.34,.5,(d.r-d.b)/max(d.r,.004))*smoothstep(.05,.12,(d.g-d.b)/max(d.r,.004));diffuseColor.rgb=d*mix(vBaju,vec3(1.),kl);}'));
  }, alex ? 'og0' : 'og'); mat.userData.tanpaSSR = true; const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  if (alex && !uB.uTp.value) { uB.uTp.value = kos(0, 0, 0); } mat.userData.siap = false; buatMat.m.set(nm, mat); buatMat.t.push(muatOrang(nm, mat)); return { mat, depth };
}; buatMat.t = []; buatMat.m = new Map();
// ---------- muat
export async function muatSemua() {
  Bm.muat.total = 29865837; Bm.muat.cb = () => UI.kemajuan(Math.min(.97, Bm.muat.n / Bm.muat.total)); renderer(); scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .15, 7000); G.scene = scene; G.cam = cam; G.R = R;
  const [, oj, ob, og] = await Promise.all([Bm.muatTekstur(R), Bm.ambil('orang.json', 'json'), Bm.ambil('orang.bin'), Bm.ambil('gerak.bin'), Sr.muatSuara()]); Bm.buatMaterial(); D = await Bm.muatDunia(scene, R); G.D = D; await Fs.initFisika(D.K); await Kd.initKendaraan(scene, Fs.RP, Fs.W); Rg.initRig(oj, og, ob, scene, buatMat); eq = new Fs.RP.EventQueue(true);
  L = new Langit(R, scene); L.petak = D.petak; PP = new Pasca(R); PP.warna = L.warna; PP.tabel.uniforms.sorot.value = L.warna.sorot; PP.tabel.uniforms.teduh.value = L.warna.teduh; G.L = L; G.PP = PP; PB = new Bm.Perabot(scene, D); G.PB = PB; Ll.initJalan(D.K); const rm = await Rm.initRumput(scene, D); const ck = Hs.initHias(scene, D, PB); const alat = [...Lg.initLaga(scene, D), ...Hi.init(scene, pasang)], ef = E.initEfek(scene); for (const m of ef) m.userData.dalam = true; Lg.setPemain(P); Lg.setBunyi(Sr.bunyi); Lm.pasangLempar(Lg, P, Sr.bunyi); P.bunyi = Sr.bunyi; Pl.S.bunyi = Sr.bunyi; Pl.S.scene = scene; P.jahat = Pl.jahat; P.kabur = () => { if (Pl.S.level) Pl.jahat('kabur', P.pos.x, P.pos.z); }; Wg.bunyi = Sr.bunyi; Wg.panik = Hb.panik; Wg.ucap = (p, t, l) => UI.ucap(p, t, l); Pl_.buru = () => Pl.S.level > 0; Wg.lapor = p => { if (Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < 60) Pl.jahat('lapor', p.x, p.z); }; pasangBangku(D.K.perabot.bangku); pasangTarung(Sr.bunyi, t => t === PT ? [...Lg.petarung.filter(p => p.kubu !== 'kawan'), ...Ll.pejalan] : t.lw && t.lw !== PT ? [t.lw] : t.lawan && t.lawan !== P ? [t.lawan] : [PT]); P.saatPukul = pukulanMasuk;
  sembunyi = [D.laut, ck, rm, ...Kd.grupGambar(), ...alat, ...ef]; tanpa = [ck, rm, ...Kd.grupGambar(), ...alat, ...ef]; initLakon(scene, Sr.bunyi); const kl = Kl.initKolam(scene, Sr.bunyi); sembunyi.push(...kl, R3.pasangResor(scene)); await Wl.init(scene, D, sembunyi); kam.c = cam; { const pg = Ki.pasang(G, Sr.bunyi, () => !!Ms.misiKini(), scene); sembunyi.push(...pg); } Pl.S.ricuh = () => Ki.Ki.kiamat || Ki.Ki.senjata; tanpa.push(Wl.Wl.asap); G.Wl = Wl; await Dl.initDealer(scene); Fs.segarkan(-352, 129, true); initPemain(); Mf.Nt.saat = () => { kam.goyang = Math.max(kam.goyang || 0, .5); Sr.bunyi('gas'); }; Ko.pasangKode(G, UI); Bd.init(G); Kr.init(G); await Am.init(G); P.kamKereta = Kr.kamera; P.G = G; Sl.init(G, Ms.simpanan); Ms.init(G); Nk.init(G, Ms); Dm.init(G); G.catatTempat = Ms.ambilTempat; G.pakaian = pakaianAlex; Ms.saatMulai.push(() => { pakaianAlex(Ms.simpanan.baju); Kg.terapkanOtot(); }); G.segarLuar = () => { Ll.segarLalu(); Ll.ulangAwal(); }; for (const n of ['mira', 'laras', 'darma', 'w1', 'w3', 'p1', 'p2']) Rg.initRig.siap(n); G.akhiri = akhiri; G.keBengkel = async () => { Ms.gagalkan?.('Kembali ke bengkel', true); if (P.mobil) turun(true); pindah(-352, Fs.lantai ? Fs.lantai(-352, 122, 8 + tanahNaik(-352, 122)) + .05 : 3.2, 122, 0); P.v.set(0, 0, 0); kam.sinema = null; G.kunci = false; UI.layar(false); }; Sr.saatLagu.f = (s, g) => { if (s === 'kejar' || s === 'malam' && G.st === 'menu' || !P.mobil) return; UI.pesan(`${Sr.namaStasiun(s)}. ${g[1]}, ${g[2]}`, 'radio'); }; G.gantiMutu = gantiMutu; G.gantiResolusi = gantiResolusi; G.kualitas = kualitas; G.gantiFps = gantiFps; G.potret = potret; G.muatSimpanan = muatSimpanan; Sr.pasangKota(D.K); UI.init(G); initKendali(kanvas, { mode: UI.mode, tuas: UI.tuas, lepas: () => { if (G.st === 'main' && !kam.sinema && !UJI) UI.bukaHp(); } }); UI.terapkan(); if (matchMedia('(pointer:coarse)').matches && navigator.maxTouchPoints > 0) { K.sentuh = true; } UI.mode(K.sentuh); ukur(); let tU = 0; addEventListener('resize', () => { clearTimeout(tU); tU = setTimeout(() => ukur(), 90); }); const catat = () => { if (['main', 'hp', 'toko'].includes(G.st) && !G.akhir && !Ms.misiKini()?.lompatan) Ms.simpan(true); }; addEventListener('pagehide', catat); document.addEventListener('visibilitychange', () => { if (document.hidden) catat(); if (document.hidden && G.st === 'main' && !kam.sinema && !UJI) UI.bukaHp(); }); await Promise.race([Promise.all(buatMat.t), new Promise(r => setTimeout(r, 9000))]); if (A_.mutu === 'otomatis' && G.belumUkur && !UJI) await ujiKartu(); UI.kemajuan(1);
}
// tokoh tambahan (koki, pramusaji, petinju, dan lain-lain) dimuat saat pertama kali perlu
let janjiB = null; const orangTambahan = () => janjiB ||= Promise.all([Bm.ambil('orangb.json', 'json'), Bm.ambil('orangb.bin')]).then(([j, b]) => Rg.initRig.tambah(j.orang, b)).catch(e => { janjiB = null; throw e; });
G.siapModel = async L => { try { await orangTambahan(); } catch { } for (const n of L) if (Rg.adaModel(n)) Rg.initRig.siap(n); await Promise.all(buatMat.t); }; G.lepasModel = L => { for (const n of L) if (Rg.lepasModel(n)) buatMat.m.delete(n); };
// muat tokoh lain sedikit demi sedikit setelah permainan berjalan, lalu warga tambahan. HP hanya memegang sebagian model sekaligus dan bergantian
async function hangatkan() {
  const satu = async n => { if (!Rg.adaModel(n)) return; Rg.initRig.siap(n); await Promise.all(buatMat.t); await jeda(.35); }; await jeda(.9); Sr.muatSuaraB().catch(() => { }); Vk.muatVokal(() => Wl.Wl.R.some(R => R.st === 1)).catch(() => { }); for (const n of ['polisi', 'geng1', 'geng2', 'geng3', 'brigade', 'satpam', 'bara']) await satu(n); for (const n of kolam()) await satu(n);
  try { await orangTambahan(); } catch { return; } const N = hp ? 13 : tablet ? 18 : G.mutu === 'hemat' ? 16 : 30; for (;;) { const r = putarKolam(N); if (!r) { await jeda(20); continue; } const [masuk, keluar] = r; await satu(masuk); if (keluar) { for (let i = 0; i < 40 && !Rg.lepasModel(keluar); i++) await jeda(3); buatMat.m.delete(keluar); await jeda(20); } }
}
// ---------- buka permainan: menu lalu main
export async function buka() {
  Jg.init({ simpan: () => { if (['main', 'hp', 'toko'].includes(G.st) && !G.akhir) Ms.simpan(true); }, ket: () => ({ versi: VERSI, st: G.st, mutu: NAMAMUTU(), fps: G.fps, di: P.o ? [G.dalam?.kini || P.mode, Math.round(P.pos.x), Math.round(P.pos.z), Ms.misiKini?.()?.d.id || ''].join(' ') : '', mem: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0, kartu: G.kartu }) }); if (Jg.seringBerhenti() > 1) { const h = A_.hasilUkur; if (A_.mutu === 'otomatis' && h && Mt.URUTAN.indexOf(h.tingkat) > 0) { h.tingkat = Mt.URUTAN[Mt.URUTAN.indexOf(h.tingkat) - 1]; h.n = 9; Ms.simpanAtur(); } Jg.sudahDitangani(); }
  await muatSemua(); G.st = 'menu'; Ir.lalu = performance.now(); const m = document.getElementById('muat'); await new Promise(r => setTimeout(r, 350)); m.classList.add('pergi'); setTimeout(() => m.hidden = true, 950); await UI.tanyaUsia(); const lj = Jg.lanjutkan(); if (lj && Ms.adaSimpanan()) { UI.menuUtama(masuk); await masuk(false); UI.pesan('Game dilanjutkan dari tempat terakhir.', 'simpan'); } else UI.menuUtama(masuk);
}
async function masuk(baru, slot) { if (G.mulai) return; G.mulai = true; const dulu = G.st !== 'menu'; await UI.gelap(1, .5); if (slot && !Ms.muatSlot(slot)) { UI.gelap(0, .4); G.mulai = false; return; } UI.sembunyiMenu(); K.aktif = true; K.baru = {}; Ir.tahan = waktuGPU.x ? -1 : -7; if (dulu) Sr.jeda(false); await Ms.mulaiPermainan(baru); if (!dulu) hangatkan(); PP.baru = true; UI.mode(K.sentuh); UI.kunciTetikus(); G.mulai = false; }
// memuat simpanan dari menu utama atau di tengah permainan, tanpa memuat ulang halaman; slot 0 = simpanan otomatis
const muatSimpanan = slot => masuk(false, slot);
// potret besar untuk album: gambar layar dipotong ke perbandingan yang diminta
G.potretKe = (W, H) => { try { gambar(0); const c = document.createElement('canvas'), r = Math.max(W / kanvas.width, H / kanvas.height), w = kanvas.width * r, h = kanvas.height * r; c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(kanvas, (W - w) / 2, (H - h) / 2, w, h); return c; } catch { return null; } };
// potret kecil untuk kartu simpanan
function potret() { try { gambar(0); const W = 320, H = 180, c = document.createElement('canvas'), r = Math.max(W / kanvas.width, H / kanvas.height), w = kanvas.width * r, h = kanvas.height * r; c.width = W; c.height = H; c.getContext('2d').drawImage(kanvas, (W - w) / 2, (H - h) / 2, w, h); return c.toDataURL('image/jpeg', .74); } catch { return ''; } }
// ---------- langkah permainan
const v = new THREE.Vector3(), fokus = new THREE.Vector3(); let segar = 0; export const rintang = [];
function fisika(dt) {
  const n = Math.min(4, Math.max(1, Math.ceil(dt / (1 / 58)))), h = Math.min(dt, .075) / n; Fs.W.timestep = h; for (let i = 0; i < n; i++) { for (const k of Kd.kendaraan) if (k.fisik) { k.langkah(h); if (k.v.lengthSq() > 16) Hs.tabrakBenda(k, Sr.bunyi); } Fs.W.step(eq); eq.drainContactForceEvents(e => benturan(e, h)); }
  for (const k of Kd.kendaraan) if (k.fisik) { const t = k.badan.translation(), o = k.badan.rotation(); k.pos.set(t.x, t.y, t.z); k.q.set(o.x, o.y, o.z, o.w); if (t.y < -7.5) { if (k === P.mobil) continue; k.mati = true; } }
}
// penumpang tersentak: arah gaya diambil dari letak lawan tabrak, atau dari arah laju bila menabrak benda diam
function hentakkan(k, o, dv) { const t = P.jam || 0, a = Math.min(1, .22 + dv * .085); if (k.hentak && t - k.hentak.t < .3 && k.hentak.a >= a) return; let x, z; if (o) { x = o.pos.x - k.pos.x; z = o.pos.z - k.pos.z; } else { const s = Math.sign(k.laju || 1); x = Math.sin(k.h) * s; z = Math.cos(k.h) * s; } const l = Math.hypot(x, z) || 1, C = Math.cos(k.h), S = Math.sin(k.h); k.hentak = { t, a, x: (x * C - z * S) / l, z: (x * S + z * C) / l }; if (k === P.mobil && dv > 3) UI.getar?.(Math.min(60, 10 + dv * 4)); }
function benturan(e, h) { const A = Kd.peta.get(e.collider1()), B = Kd.peta.get(e.collider2()), f = e.totalForceMagnitude(); for (const [k, o] of [[A, B], [B, A]]) { if (!k) continue; let dv = f * h / k.M; if (k.S.kapal) dv = Math.min(dv, k.v.length() + (o ? o.v.length() : 0)); /* kapal yang bersandar tidak rusak karena bersentuhan */ if (dv < 1 || dv < 5 && !o && k.S.pesawat?.heli && k.agl < 2.4) continue; const d = Math.min(260, (dv - 1) * 11) * (o && o.M < k.M * .5 ? .5 : 1) * (k.supir?.ai && !(o?.supir?.pemain) ? .45 : k.supir?.pemain && o?.supir?.ai ? .55 : 1); k.luka(d); if (dv > 1.4 && (k.supir || k === P.mobil)) hentakkan(k, o, dv); if (k.id !== benturan.k || G.t - benturan.t > .12) { benturan.k = k.id; benturan.t = G.t; k.titik((Math.random() - .5) * k.D.W, .5, Math.sign(k.laju || 1) * k.D.L * .46, v); if (dv > 2) { E.percik(v.x, v.y, v.z, Math.min(14, 3 + dv * 1.5 | 0), 6); E.debu(v.x, v.y, v.z, 2, .5, 1); } Sr.bunyi('tabrakan', k.pos, dv); } if (k.motor && k.lalu && k.supir?.orang && !k.supir.pemain && !k.kebal && !k.S.kapal) { const x = o ? k.pos.x - o.pos.x : -k.v.x, z = o ? k.pos.z - o.pos.z : -k.v.z, saya = o === P.mobil && !!o; if (dv > 1.7) { const p = Ll.hempaskan(k, dv, x, z, saya); if (p) { Sr.bunyi(dv > 5 ? 'tabrak' : 'jatuh', p.o.pos); if (saya) Pl.jahat('tabrak', p.x, p.z); } } else if (k.lalu) k.lalu.kaget = Math.max(k.lalu.kaget || 0, 1.2); } if (k === P.mobil) { kam.goyang = Math.min(.6, kam.goyang + dv * .05); if (dv > 8) P.luka(Math.min(40, (dv - 8) * (k.motor ? 3 : 1.3)), null); if (k.motor && dv > 4.5) turun('lempar'); if (o?.kubu === 'polisi' && dv > 1.6) Pl.jahat('tabrakpolisi', k.pos.x, k.pos.z); else if (o?.lalu && dv > 2) { o.lalu.kaget = 2.5; if (!(o.lalu.marah > 0) && !o.motor && !Pl.S.level && !Ll.diBalap() && Math.random() < (dv > 5 ? .6 : .4)) o.lalu.marah = 1.2 + Math.random(); Hb.klaksonWarga(o, true); if (dv > 6) Vk.alex(P, 'al_tabrak', .5, 10); if (dv > 5) Pl.jahat('curiparkir', k.pos.x, k.pos.z); } } } }
// jaring pengaman: bila posisi pemain sempat tidak terhitung, kembalikan ke tempat aman terakhir
const aman_ = { x: 0, y: 3.2, z: 60, ada: false }; function jagaPemain() { const p = P.pos; if (isFinite(p.x + p.y + p.z + P.v.x + P.v.y + P.v.z + P.h)) { if (P.tanah !== false && p.y > -.5) { aman_.x = p.x; aman_.y = p.y; aman_.z = p.z; aman_.ada = true; } return; } console.warn('posisi pemain dipulihkan', P.mode); if (!isFinite(P.h)) P.h = 0; P.vy = 0; P.v.set(0, 0, 0); pindah(aman_.x, aman_.y + .1, aman_.z, P.h); if (!isFinite(kam.yaw + kam.pitch)) { kam.yaw = P.h; kam.pitch = -.1; } kam.lompat = true; }
// orang yang posisinya tidak terhitung dikeluarkan supaya tidak merusak mobil dan orang di dekatnya
function jagaOrang() { for (const A of [Ll.pejalan, Lg.petarung]) for (let i = A.length - 1; i >= 0; i--) { const p = A[i]; if (!isFinite(p.x + p.y + p.z)) { console.error('posisi orang rusak', p.st); p.buang(); } } }
export function maju(dt) {
  jagaPemain();
  if (G.dalam) return majuDalam(dt);
  Wl.langkah(P.pos, P.v.x, P.v.z, dt); if (Wl.Wl.macet) { UI.tungguKota?.(Wl.Wl.macet); bacaKendali(); K.baru = {}; return; } UI.tungguKota?.(null);
  G.t = (G.t || 0) + dt; bacaKendali(); const boleh = G.st === 'main' && !G.kunci && !P.mati; cekKamera(); updatePemain(dt, boleh); fisika(dt); if (P.mobil) P.pos.copy(P.mobil.pos); segar -= dt; if (segar <= 0) { segar = P.v2 > 45 ? .1 : .2; if (P.pos.y < 170) Fs.segarkan(P.pos.x + P.v.x * .6, P.pos.z + P.v.z * .6); if (P.v2 < 12 && P.pos.y - tanahNaik(P.pos.x, P.pos.z) < 8 && G.st === 'main') Dm.dekati(P.pos.x, P.pos.z); } Salon.update(dt); Kr.kemudikanKereta(dt, boleh); Kr.update(dt); Bd.update(dt); Am.update(dt);
  jagaOrang(); rintang.length = 0; if (P.mode === 'kaki' || P.mode === 'jatuh') rintang.push(P.pos); for (const p of Ll.pejalan) if (p.y - tanahNaik(p.x, p.z) < 3.12) rintang.push(p); for (const p of Lg.petarung) if (!p.mati) rintang.push(p); const pdt = G.padat * (P.pos.y > 60 && P.mobil ? .3 : P.v2 > 45 ? .5 : 1); Ll.updateLalu(dt, P.pos, cam, rintang, pdt); Ll.updatePejalan(dt, P.pos, cam, pdt * (1 + .45 * Ki.Ki.w)); for (const p of [...Lg.petarung]) { p.update(dt, P); if (p.kubu === 'warga' && !p.mati && Math.hypot(p.x - P.pos.x, p.z - P.pos.z) > 75) { p.buang(); continue; } if (p.mati && p.tm > 14 && (p.tm > 40 || Math.hypot(p.x - P.pos.x, p.z - P.pos.z) > 45)) p.buang(); } Lg.updateBoneka(dt); Lg.updateKerusakan(dt); Lm.update(dt); Pg.update(dt, boleh); Ki.update(dt); Nk.update(dt); P.tersamar = Lm.kabut.length > 0 && Lm.tersamar(P.pos); Pl.updatePolisi(dt, cam); Hs.updateHias(dt); jejak(dt);
  P.damai = false; P.dikejar = Pl.S.level > 0; Ko.update(); Mf.nitro(dt, boleh ? P.mobil : null); if (boleh && tekan('bekal')) Kg.pakaiBekalCepat(); if (boleh && tekan('aksi')) aksi(); if (boleh && tekan('serah') && !P.mobil) P.serahkan(!P.serah && Pl.S.level > 0); if (P.mobil && K.t.klakson && boleh) diklakson(P.mobil, dt); if (!kam.sinema && G.st === 'main' && !P.mati) { if (tekan('peta')) UI.bukaHp('peta'); else if (tekan('kode')) UI.bukaHp('sandi'); else if (tekan('kontak')) UI.bukaHp('kontak'); else if (tekan('hp') || tekan('jeda')) UI.bukaHp(); if (P.mobil && tekan('radio')) UI.pesan(Sr.gantiRadio(), 'radio'); if (P.mobil && tekan('lampu')) P.mobil.nyalaLampu = !P.mobil.nyalaLampu; } if (P.mobil?.S.sirene) { Sr.klakson(false); if (boleh && tekan('klakson')) { const k = P.mobil; k.sirene = k.sirene ? 0 : 1; k.nyaring = !!k.sirene; UI.pesan(k.sirene ? 'Sirene menyala' : 'Sirene mati', 'sirene'); } } else if (P.mobil && K.t.klakson && boleh) Sr.klakson(true); else Sr.klakson(false); G.klaksonP = !!(P.mobil && !P.mobil.S.sirene && K.t.klakson && boleh); Hb.updateHeboh(dt, G); Ms.update(dt); Dl.updateDealer(dt, P.pos, G.hari, Ms.buatTokoh); Sl.update(dt); Kl.updateKolam(dt, P); updateKamera(dt, cam); Sl.kamera(cam); E.updateEfek(dt, cam); waktu(dt); Sr.updateSuara(dt, cam, G); K.baru = {};
}
// di dalam ruangan: kota dibekukan, hanya pemain dan orang di ruangan yang bergerak
function majuDalam(dt) {
  G.t = (G.t || 0) + dt; bacaKendali(); const boleh = G.st === 'main' && !G.kunci && !P.mati; cekKamera(); updatePemain(dt, boleh); fisika(dt); for (const p of [...Lg.petarung]) if (p.dalam) { p.update(dt, P); if (p.mati && p.tm > 30) p.buang(); } Lg.updateBoneka(dt); Dm.update(dt, boleh);
  P.damai = !(Dm.Dm.R?.D.senjata || Dm.Dm.kini === 'arena' && Kg.sedangTanding()); if (boleh && tekan('bekal')) Kg.pakaiBekalCepat(); if (boleh && tekan('aksi')) Ms.aksi(); if (!kam.sinema && G.st === 'main' && !P.mati && !Dm.Dm.sibuk && !Ac.kini && P.mode !== 'acara' && (tekan('hp') || tekan('jeda') || tekan('peta'))) UI.bukaHp(); Sr.klakson(false); Ms.update(dt); updateKamera(dt, cam); E.updateEfek(dt, cam); waktu(dt); Sr.updateSuara(dt, cam, G); K.baru = {};
}
// pukulan penutup: gerak lambat sekejap; pukulan biasa: getaran kecil
let lb = 0; function pukulanMasuk(q, J, h) { UI.getar(J.berat ? 26 : 12); Ko.pukul(q); if (h === 'jatuh' && (q.nyawa <= 0 || J.berat > 1) && G.t - lb > 5 && !G.akhir) { lb = G.t; G.lambat = .32; setTimeout(() => { if (!G.akhir) G.lambat = 1; }, 420); } }
function jejak() { // bekas ban, asap ban, debu
  for (const k of Kd.kendaraan) { if (!k.fisik) continue; const j = k.selip > .38 && k.v.lengthSq() > 14 && U.uBasah.value < .5; for (let i = 0; i < 4; i++) { const w = k.roda[i], id = k.id * 4 + i; if (k.motor && i % 2) continue; if (j && w.k && (w.geser > .3 || (k.rt && i > 1))) { k.titik(w.x, .02, w.z, v); const h = k.h; E.bekasBan(id, v.x, Fs.lantai(v.x, v.z, v.y + .4), v.z, Math.cos(h), -Math.sin(h), Math.min(1, k.selip * 1.2)); if (Math.random() < .22 * k.selip) E.asap(v.x, v.y + .12, v.z, .75, .72, .8); } else E.bekasBan(id, 0, 0, 0, 0, 0, 0); } }
}
function aksi() { if (Ws.aksi()) return; if (Kr.aksi() || P.mode === 'kereta') return; if (Ms.aksi()) return; if (P.mobil) { turun(); return; } const k = mobilDekat(); if (k) { P.serah = false; naik(k); } else if (Pl.S.level && !P.serah && Lg.petarung.some(p => p.polisi && !p.mati && Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < 14)) P.serahkan(true); }
function waktu(dt) {
  if (!G.jamHenti) { G.jam += dt / 96 * (G.jam > 21 || G.jam < 4.5 ? 1.7 : 1); if (G.jam >= 24) { G.jam -= 24; G.hari++; } G.cuaca -= dt; if (G.cuaca <= 0) { G.hj = G.hj ? 0 : 1; G.cuaca = G.hj ? 110 + Math.random() * 60 : 420 + Math.random() * 380; } } const t = G.hj ?? 0; G.hujan += Math.max(-dt / 14, Math.min(dt / 14, t - G.hujan)); const b = U.uBasah.value; U.uBasah.value = Math.max(0, Math.min(1, b + (G.hujan > .25 ? dt / 16 : -dt / 55))); U.uT.value += dt; U.uAng.value = 1 + G.hujan * .9; if (G.hujan > .85) { G.kl = (G.kl ?? 9) - dt; if (G.kl <= 0) { G.kl = 9 + Math.random() * 18; G.kk = 1; setTimeout(() => Sr.bunyi('guntur'), 900 + Math.random() * 1500); } } G.kk = Math.max(0, (G.kk || 0) - dt * 2.6); U.uKilat.value = G.kk > 0 ? G.kk * (Math.sin(G.kk * 24) > 0 ? 2.4 : .5) : 0;
}
// ---------- gambar
let lampuS = false; // lampu lembut di sisi kamera saat adegan malam
const letakL = new THREE.Vector3(), arahL = new THREE.Vector3();
export function gambar(dt) {
  const q = waktuGPU.mulai();
  const dl = !!G.dalam; L.waktu(G.jam, G.hujan); if (dl) Dm.cahaya(L); else { U.uByN.value.x = KUAL.bay; const k = U.uKab.value; k.z = Sl.Sl.bawah ? .062 : k.x * Math.exp(-Math.max(cam.position.y, 0) * k.y); } if (!dl) { Sl.gambar(dt || 0); Kl.gambarKolam(cam); R3.perbarui(dt || 0, cam); } if (!dl) L.pantulan(!L.siapP); E.aturHujan(dl ? 0 : G.hujan, cam); if (!dl) { Wl.update(cam, dt || 0); D.laut.position.x = Math.round(cam.position.x / 50) * 50; D.laut.position.z = Math.round(cam.position.z / 50) * 50; PB.update(cam); Rm.gambar(cam, dt, P); Kd.tempelan.length = 0; Bd.gambar(cam, dt); Pg.gambar(cam); Kr.gambar(cam); Kd.gambarKendaraan(cam, dt, P.mobil); } cam.getWorldDirection(v); Rg.updateRig(dt, cam.position, KUAL.jarak < .7 ? 85 : 120, KUAL.jarak, v.x, v.z, P.teropong ? P.zoomT() : 1); Lg.mulaiAlat(); Hi.mulai(); for (const o of Rg.orang) { if (o.bidik) Lg.gambarSenjata(o); if (o.pegang) Lg.gambarPegang(o); if (o.hias) Hi.gambar(o, cam.position.x, cam.position.z, (hp ? 26 : 42) * (P.teropong ? P.zoomT() : 1)); } Hi.selesai(); Rb.gambar(P.o); Ms.gambar?.(dt); if (!dl) Ms.H.hobiGambar?.(); if (dl) Dm.Dm.gambarAlat?.(); else { Lm.gambar(); Nk.gambar(); } Lg.selesaiAlat(); Pr.gambar(dt, G.scene); cam.getWorldDirection(v); if (arahL.dot(v) < .78 || letakL.distanceToSquared(cam.position) > (P.v2 > 30 ? 60 : 16)) PP.baru = true; arahL.copy(v); letakL.copy(cam.position); v.setY(0).normalize(); const ls = kam.sinema ? U.uMalam.value : 0; if (ls > .05 && !E.adaPijar()) { U.uPijar.value.set(cam.position.x - v.z * .8, cam.position.y + .5, cam.position.z + v.x * .8, 2.2 * ls); U.uPijarW.value.set(0xffd9b4); lampuS = true; } else if (lampuS && !E.adaPijar()) { U.uPijar.value.w = 0; lampuS = false; }
  const mb = !!P.mobil || cam.position.y > 14, t3 = KUAL.kaskade > 2, r = L.atur.dekat = dl ? L.atur.dekat : P.mobil?.S.pesawat ? Math.max(t3 ? 34 : 46, P.mobil.D.L * 1.7) : mb ? (t3 ? 30 : KUAL.bay > 1900 ? 46 : 40) : t3 ? 22 : KUAL.bay > 1900 ? 34 : KUAL.bay > 1500 ? 30 : 26; if (!dl) L.atur.tengah = mb ? 150 : 110; fokus.copy(cam.position).addScaledVector(v, r * (dl ? .5 : .62)); fokus.y = Math.max(0, Math.min(cam.position.y, 90)) * (cam.position.y > 14 ? .6 : 1); const og = scene.children.filter(o => o.name.startsWith('o_')); R.info.reset(); L.bayangan(fokus, [...sembunyi, ...og]);
  if (KUAL.sekitar && !dl) { const pb = PB.semua(); letakS.copy(cam.position); if (P.mobil || P.mode === 'kaki') letakS.lerp(P.pos, .6).setY(Math.max(cam.position.y, P.pos.y + 1.4)); L.sekitar(letakS, [...tanpa, ...og, ...pb]); }
  const u = PP.akhir.uniforms; u.cepat.value = P.mobil && !P.mobil.S.pesawat && !kam.sinema && KUAL.sinar ? Math.max(0, Math.min(1, (Math.abs(P.mobil.laju) - 21) / 34)) : 0; u.sakit.value = Math.min(1, P.sakit * .8 + (P.nyawa < 25 && !P.mati ? .28 + .12 * Math.sin(U.uT.value * 5) : 0)); u.waktu.value = U.uT.value % 7; PP.sinar.kuat = dl ? 0 : L.u.uMat.value * Math.max(0, Math.min(1, (L.elev + 2) / 5)) * (.10 + .16 * Math.max(0, 1 - Math.abs(L.elev - 6) / 24)); if (kam.sinema) { const S = kam.sinema, q = Math.min(1, (S.t || 0) / Math.max(.01, S.dur || .01)); v.copy(S.la); if (S.lb) v.lerp(S.lb, q); PP.jarakFokus = Math.max(.6, v.distanceTo(cam.position)); PP.fokus = PP.jarakFokus < 14 ? 1 : 0; } else { const f = 0; PP.fokus += (f - PP.fokus) * Math.min(1, dt * 8); if (f) PP.jarakFokus = 9; }
  PP.gambar(scene, cam, L.ekspos, dt); waktuGPU.akhir(q); L.siapB = true;
}
const letakS = new THREE.Vector3();
// ukur kekuatan kartu grafis di balik layar muat, lalu pilih kualitas yang sanggup dijalankan dengan lancar
const BEBAN = { hemat: .66, rendah: .77, sedang: 1, tinggi: 1.42, ultra: 2.05 }; // dibanding Sedang, hasil ukur di laptop
// waktu paling lama untuk satu gambar penuh (ms) supaya tiap tingkat masih mencapai 60 dengan ketajaman yang pantas; baris kedua untuk batas 30
const BATAS = { komputer: { 60: [22, 21, 17.5, 14], 30: [31, 30, 28, 27] }, lain: { 60: [20, 14.5, 9, 0], 30: [28, 23, 14, 0] } };
function tingkatCocok(h) { const dasar = h.ms / (BEBAN[h.dengan] || 1), B = BATAS[hp || tablet ? 'lain' : 'komputer'], cari = b => { let t = 'hemat'; Mt.URUTAN.slice(1).forEach((n, i) => { if (dasar * BEBAN[n] <= b[i]) t = n; }); return t; }; return A_.fps === 30 || (!A_.fps && dasar * BEBAN.hemat > 25) ? cari(B[30]) : cari(B[60]); }
async function ujiKartu() {
  try {
    const gl = R.getContext(), s0 = G.jam, pg = [], lama = A_.hasilUkur?.kartu === G.kartu ? A_.hasilUkur : null; G.jam = 16.4; cam.position.set(-14, 5.2, -9.5); cam.lookAt(60, 5, -4); cam.fov = 60; cam.updateProjectionMatrix();
    // gambar beruntun tanpa jeda, paling banyak dua di antrean, supaya jam kartu grafis naik penuh seperti saat bermain
    const laju = async (ms, min) => { let n = 0, a = 0, z = 0; const t0 = performance.now(), t = () => performance.now() - t0; while ((n < min || t() < ms) && t() < 3000) { while (pg.length > 1 && t() < 3000) { if (gl.getSyncParameter(pg[0], gl.SYNC_STATUS) === gl.SIGNALED) { gl.deleteSync(pg.shift()); z = performance.now(); if (a) n++; else a = z; } else await new Promise(r => setTimeout(r, 0)); } gambar(.016); pg.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)); gl.flush(); await new Promise(r => setTimeout(r, 0)); } return n ? (z - a) / n : 200; };
    await laju(900, 6); const ms = await laju(700, 6); pg.forEach(p => gl.deleteSync(p)); G.jam = s0; const h = { kartu: G.kartu, ms: +ms.toFixed(1), dengan: G.mutu, n: (lama?.n || 0) + 1 }; if (lama?.ms && lama.ms / BEBAN[lama.dengan] < h.ms / BEBAN[h.dengan]) { h.ms = lama.ms; h.dengan = lama.dengan; }
    h.tingkat = tingkatCocok(h); A_.hasilUkur = h; G.belumUkur = false; if (h.tingkat !== G.mutu) { otomatis = h.tingkat; await gantiMutu(); } else Ms.simpanAtur();
  } catch (e) { console.warn('ukur kartu', e); }
}
// ---------- putaran utama
let hitungF = 0, mulaiF = 0, pagar = null, nPagar = 0; const kanal = new MessageChannel(); kanal.port1.onmessage = () => setTimeout(() => pagar?.intip(), 1);
// kapan gambar benar-benar selesai di kartu grafis: pagar WebGL yang diintip tiap milidetik, sekali tiap tiga gambar
function pasangPagar(t) {
  if (pagar || !G.iv || ++nPagar % 3) return; const gl = R.getContext(), p = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (!p) return; gl.flush(); let l = performance.now();
  pagar = { intip() { const n = performance.now(), s = gl.getSyncParameter(p, gl.SYNC_STATUS) === gl.SIGNALED; if (s) catatSelesai((l + n) / 2 - t); if (s || n - t > 140) { gl.deleteSync(p); pagar = null; } else { l = n; kanal.port2.postMessage(0); } } }; kanal.port2.postMessage(0);
}
function putar(t) {
  requestAnimationFrame(putar); if (kedip.D.length < 240) kedip.catat(t); if (!giliran(t, A_.fps, G.hz)) return; const d = t - Ir.lalu; Ir.lalu = t; if (document.hidden || G.st === 'muat') return; if (Ir.tunda) setTimeout(langkah, Ir.tunda, t, d); else langkah(t, d);
}
function langkah(t, d) {
  const m0 = performance.now(), dt = Math.min(.1, d / 1000 || .016); if (G.st === 'muat' || Jg.Jg.pulih) return; let baik = true; if (G.st === 'main') { const fk = Bk.fokus(dt, G.st === 'main' && K.baru.fokus, !G.kunci && !P.mati && !kam.sinema && !G.dalam); K.baru.fokus = false; G.fk = fk; baik = Jg.coba('langkah', () => maju(dt * G.lambat * (G.tempo || 1) * fk * (P.roda ? .22 : 1))); if (!baik) K.baru = {}; periksaKunci(dt); } else if (G.st === 'menu') { UI.gerakMenu(dt, cam, G); Kr.gerakMenu(dt); Sr.updateSuara(dt, cam, G); U.uT.value += dt; } else { bacaKendali(); if (K.pad && G.st === 'hp' && (tekan('hp') || tekan('jongkok') || tekan('jeda'))) UI.tutupHp(); else if (K.pad && G.st === 'toko' && tekan('jongkok')) UI.tutupToko(); K.baru = {}; if (G.rias && G.dalam && G.st === 'toko') baik = Jg.coba('langkah', () => majuDalam(dt)); else if (G.st === 'toko' && kam.sinema?.tiap) baik = Jg.coba('langkah', () => updateKamera(dt, cam)); } if (G.st !== 'henti') baik = Jg.coba('gambar', () => gambar(G.st === 'main' ? dt * G.lambat * (G.fk || 1) : G.st === 'menu' || G.rias && G.st === 'toko' ? dt : 0)) && baik; baik = Jg.coba('layar', () => UI.update(dt, G)) && baik; Jg.hasil(baik); if (G.st !== 'menu') Jg.detak(dt); if (G.st === 'main') pasangPagar(t);
  hitungF++; if (t - mulaiF > 500) { G.fps = Math.round(hitungF * 1000 / (t - mulaiF)); hitungF = 0; mulaiF = t; } if (waktuGPU.x) waktuGPU.baca(); catat(d, performance.now() - m0, A_.fps, G.iv); Ir.tahan += dt; if (Ir.tahan > 2.4 && G.st === 'main' && !arg.has('skala')) atur();
}
// kendali terkunci atau layar gelap terlalu lama tanpa adegan: lepaskan sendiri
function periksaKunci(dt) {
  const J = Jg.Jg, sibuk = kam.sinema || Ac.kini || P.mode === 'acara' || UI.bicara?.(); J.kunci = G.kunci && !sibuk ? J.kunci + dt : 0; J.gelap = +document.getElementById('tirai').style.opacity > .9 ? J.gelap + dt : 0; if (J.kunci > 22) { Jg.catat('terkunci', 'Kendali terkunci tanpa adegan'); J.kunci = 0; G.kunci = false; UI.gelap(0, .4); } if (J.gelap > 14) { Jg.catat('gelap', 'Layar gelap terlalu lama'); J.gelap = 0; UI.gelap(0, .4); }
}
function atur() {
  const e = Ir.enam, r = timbang({ gpu: waktuGPU.rata, jml: waktuGPU.jml, fps: A_.fps, res: A_.resolusi, min: KUAL.min, t: G.t, iv: G.iv }); if (r.ubah && !A_.resolusi) ukur(); if (r.ubah || e !== Ir.enam) waktuGPU.bersih();
  // tetap sesak pada ketajaman terkecil: turunkan satu tingkat, hanya kalau kualitasnya otomatis
  const i = Mt.URUTAN.indexOf(G.mutu); if (r.turun && A_.mutu === 'otomatis' && i > 0) { const n = Mt.URUTAN[i - 1]; A_.hasilUkur = { ...A_.hasilUkur, kartu: G.kartu, tingkat: n, n: 9 }; Ms.simpanAtur(); if (!G.ringan) { G.ringan = true; Mt.ringankan(n); ukur(true); PB.last.x = 1e9; waktuGPU.bersih(); UI.pesan('Keramaian dan ketajaman dikurangi supaya lancar.', 'atur'); } } // tekstur dan program gambar tidak diganti di tengah permainan karena membuat game tersendat; tingkat barunya berlaku saat game dibuka lagi
}
// ---------- pingsan / tertangkap
export async function akhiri(jenis) {
  if (G.akhir) return; G.akhir = true; const tk = jenis === 'tangkap', ulang = jenis === 'ulang'; /* ulang: kode ULANGDARIKLINIK, layar langsung menggelap */ if (!ulang) Sr.bunyi(tk ? 'borgol' : 'pingsan'); P.aman = tk || ulang; if (tk) { // diborgol: kamera mendekat, petugas di belakang
    G.kunci = true; G.lambat = 1; if (P.mode === 'kaki') { P.v.set(0, 0, 0); P.serah = true; P.bgk = 9; P.o.lepasAtas(.1); P.o.main('berlutut', .3, 1.5, false); } const h = P.h + .7, y = P.pos.y; v.set(P.pos.x, y + .95, P.pos.z); const cari = u => { const d = new THREE.Vector3(Math.sin(h + u), .18, Math.cos(h + u)).normalize(), r = Fs.sinar(v, d, 3.6); return [r ? r.timeOfImpact : 3.6, d]; }, [L1, d1] = [0, 1.2, -1.2, 2.4, -2.4, 3.1].map(cari).sort((a, b) => b[0] - a[0])[0]; kam.sinema = { a: v.clone().addScaledVector(d1, Math.max(.8, L1 - .3)), la: v.clone(), dur: 5, fov: 44 }; kam.sinema.b = kam.sinema.a.clone().addScaledVector(d1, -.5); } else if (!ulang) G.lambat = .35;
  try { if (ulang) { await UI.gelap(1, .6); if (P.mobil) turun(true); } else { UI.kabar(jenis); await jeda(tk ? 2.3 : 2.6); } if (tk) try { await giring(G); } catch (e) { Jg.catat('giring', e); } await UI.gelap(1, .6); if (tk) giring.selesai(); Ws.batal(); Rs.batal(); Ki.bersih(); Lm.bersih(); Nk.bersih(); Dm.bongkar(); G.lambat = 1; P.aman = false; if (tk) { kam.sinema = null; G.kunci = false; P.serah = false; P.bgk = 0; } Ms.gagalkan(tk ? 'Alex diamankan polisi' : ulang ? 'Alex kembali ke klinik' : 'Alex pingsan'); Pl.hapusSemua(); Pl.S.sudah = false; Pl.S.tangkap = 0; const M = D.K.misi; let T = tk ? M.polisi : M.klinik, dT = Math.hypot(T[0] - P.pos.x, T[1] - P.pos.z); for (const R of Wl.Wl.R) for (const t of R.w.tempat) if (t[0] === (tk ? 'polisi' : 'klinik')) { const q = Math.hypot(t[1] - P.pos.x, t[2] - P.pos.z); if (q < dT) { dT = q; T = [t[1], t[2], 1]; } } try { await Wl.siapkan(T[0], T[1]); } catch (e) { T = tk ? M.polisi : M.klinik; } const d = ulang || !tk && Bk.punya('rawat') ? 0 : Math.min(P.uang * .08, 2500) | 0; P.uang -= d; P.mati = false; P.nyawa = 100; P.sakit = 0; if (!tk && Bk.punya('rompi')) P.zirah = Math.max(P.zirah, 50); if (tk) { P.zirah = 0; for (const n in P.punya) P.punya[n].cad = Math.floor(P.punya[n].cad / 2); } Ms.titikBangun(T, jenis); Fs.segarkan(P.pos.x, P.pos.z, true); G.jam = (G.jam + 3) % 24; Ll.ulangAwal(); G.akhir = false; UI.pesan(tk ? `Kamu dibebaskan. Denda Rp ${UI.uang(d)}.` : ulang ? 'Kamu kembali di klinik dengan kesehatan penuh.' : `Kamu dirawat di klinik. Biaya Rp ${UI.uang(d)}.`); } catch (e) { Jg.catat('bangun', e); const M = D.K.misi, T = tk ? M.polisi : M.klinik; P.mati = false; P.nyawa = 100; P.sakit = 0; Ms.titikBangun(T, jenis); Ll.ulangAwal(); } finally { G.akhir = false; G.lambat = 1; P.aman = false; if (tk) { G.kunci = false; kam.sinema = null; P.serah = false; } }
  await UI.gelap(0, .8);
}
const jeda = s => new Promise(r => setTimeout(r, s * 1000)), NAMAMUTU = () => A_.mutu + '/' + G.mutu;
export { R, scene, cam, L, PP, D, PB, ukur, pindah, eq };
requestAnimationFrame(t => { Ir.lalu = t; if (!arg.has('henti')) requestAnimationFrame(putar); });
