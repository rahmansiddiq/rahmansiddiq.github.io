// Metro Reign — permainan dunia terbuka orisinal. Titik masuk: muat aset, putaran utama, mutu gambar, dan alur mati/tertangkap.
import * as Dl from './dealer.js';
import * as THREE from 'three';
import { U, KUAL, Langit, Pasca, pasang } from './inti.js';
import * as Bm from './bumi.js';
import * as Rg from './rig.js';
import * as Fs from './fisika.js';
import * as Kd from './kendaraan.js';
import * as Ll from './lalu.js';
import * as Lg from './laga.js';
import * as E from './efek.js';
import * as Hs from './hias.js';
import * as Pl from './polisi.js';
import { P, kam, initPemain, updatePemain, updateKamera, cekKamera, pindah, naik, turun, mobilDekat, lepasMobil } from './pemain.js';
import { K, initKendali, bacaKendali, tekan, picu } from './kendali.js';
import * as Sr from './suara.js';
import * as UI from './antarmuka.js';
import * as Ms from './misi.js';
const arg = new URLSearchParams(location.search), UJI = arg.has('uji');
export const G = { st: 'muat', jam: 16.7, hari: 1, hujan: 0, hujanT: 0, cuaca: 500, padat: 1, fps: 60, lambat: 1 };
// ---------- mutu gambar
export const MUTU = {
  rendah: { halus: false, tek: 512, orang: .5, aniso: 2, pantul: 64, jarak: .6, mobil: 15, motor: 4, parkir: 14, warga: 11, fisikMobil: 27, samples: 0, ao: false, dpr: 1.15, bay: 1024, bayJ: 1024, polisi: 4 },
  sedang: { halus: false, tek: 512, orang: .5, aniso: 4, pantul: 128, jarak: .8, mobil: 24, motor: 7, parkir: 22, warga: 18, fisikMobil: 32, samples: 2, ao: false, dpr: 1.5, bay: 2048, bayJ: 1536, polisi: 5 },
  tinggi: { halus: true, tek: 1024, orang: 1, aniso: 8, pantul: 128, jarak: 1, mobil: 36, motor: 10, parkir: 34, warga: 28, fisikMobil: 36, samples: 4, ao: true, dpr: 1.6, bay: 2048, bayJ: 2048, polisi: 5 } };
const ua = navigator.userAgent, tablet = /iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), hp = !tablet && /Android|iPhone|Mobile/i.test(ua); export const perangkat = hp ? 'hp' : tablet ? 'tablet' : 'komputer';
let mutu = arg.get('mutu') || Ms.simpanan.atur.mutu || (hp ? 'rendah' : tablet ? 'sedang' : 'tinggi'); if (!MUTU[mutu]) mutu = 'sedang'; Object.assign(KUAL, MUTU[mutu]); G.mutu = mutu;
const kanvas = document.getElementById('k'); let R, scene, cam, L, PP, D, PB, sembunyi = [], eq, skala = hp ? 1.2 : tablet ? 1.1 : 1, tahan = 0;
function renderer() {
  R = new THREE.WebGLRenderer({ canvas: kanvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: UJI, stencil: false }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.info.autoReset = false;
  kanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); UI.galat('Gambar 3D terhenti karena memori perangkat penuh. Muat ulang halaman, lalu pilih mutu gambar Rendah di Pengaturan.'); });
}
function ukur() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, KUAL.dpr) * skala; R.setPixelRatio(1); const a = Math.max(320, Math.round(w * d)), b = Math.max(200, Math.round(h * d)); if (a === G.lw && b === G.lh) return; G.lw = a; G.lh = b; R.setSize(a, b, false); cam.aspect = w / h; cam.updateProjectionMatrix(); PP.ukur(a, b, { samples: KUAL.samples, ao: KUAL.ao }); }
const buatMat = nm => {
  const kos = (r, g, b) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; }; const mat = pasang(new THREE.MeshStandardMaterial({ map: kos(120, 100, 90), normalMap: kos(128, 128, 255), normalScale: new THREE.Vector2(1, -1), roughness: .74, alphaTest: .45, side: THREE.DoubleSide }), null, 'og'); const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  mat.userData.siap = false; const s = KUAL.orang, w = nm === 'raka' ? 3072 : ['mira', 'darma', 'laras', 'bara'].includes(nm) ? 2304 : 1536; const o = { w: Math.round(w * s * (hp ? .67 : 1)), h: Math.round(w * 2 / 3 * s * (hp ? .67 : 1)) }; const nw = Math.round((w > 1536 ? 1536 : 768) * s), n = { w: nw, h: Math.round(nw * 2 / 3) }; buatMat.t.push(Promise.all([Bm.tekstur(`o_${nm}.webp`, { ...o, srgb: true }), Bm.tekstur(`n_${nm}.webp`, n)]).then(([a, b]) => { mat.map = a; mat.normalMap = b; mat.needsUpdate = true; mat.userData.siap = true; }).catch(() => { mat.userData.siap = true; })); return { mat, depth };
}; buatMat.t = [];
// ---------- muat
export async function muatSemua() {
  Bm.muat.total = 19359986; Bm.muat.cb = () => UI.kemajuan(Math.min(.97, Bm.muat.n / Bm.muat.total)); renderer(); scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .15, 4200); G.scene = scene; G.cam = cam; G.R = R;
  const [, oj, ob, og] = await Promise.all([Bm.muatTekstur(R), Bm.ambil('orang.json', 'json'), Bm.ambil('orang.bin'), Bm.ambil('gerak.bin'), Sr.muatSuara()]); Bm.buatMaterial(); D = await Bm.muatDunia(scene, R); G.D = D; await Fs.initFisika(D.K); await Kd.initKendaraan(scene, Fs.RP, Fs.W); Rg.initRig(oj, og, ob, scene, buatMat); eq = new Fs.RP.EventQueue(true);
  L = new Langit(R, scene); L.L[0].shadow.mapSize.setScalar(KUAL.bay); L.L[1].shadow.mapSize.setScalar(KUAL.bayJ); PP = new Pasca(R); G.L = L; G.PP = PP; PB = new Bm.Perabot(scene, D); G.PB = PB; Ll.initJalan(D.K); const ck = Hs.initHias(scene, D, PB); const alat = Lg.initLaga(scene, D), ef = E.initEfek(scene); Ll.setSinar((a, b, l) => Fs.sinar(a, b, l)); Lg.setPemain(P); Lg.setBunyi(Sr.bunyi); P.bunyi = Sr.bunyi; Pl.S.bunyi = Sr.bunyi; P.jahat = Pl.jahat;
  sembunyi = [D.laut, ck, ...Kd.grupGambar(), ...alat, ...ef]; await Dl.initDealer(scene); Fs.segarkan(-352, 129, true); initPemain(); Ms.init(G); for (const n of ['mira', 'laras', 'darma', 'w1', 'w3', 'p1', 'p2']) Rg.initRig.siap(n); G.akhiri = akhiri; Sr.pasangKota(D.K); UI.init(G); initKendali(kanvas, { mode: UI.mode, tuas: UI.tuas, lepas: () => { if (G.st === 'main' && !kam.sinema && !UJI) UI.bukaHp(); } }); UI.terapkan(); if (matchMedia('(pointer:coarse)').matches && navigator.maxTouchPoints > 0) { K.sentuh = true; } UI.mode(K.sentuh); ukur(); addEventListener('resize', () => { G.lw = 0; ukur(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && G.st === 'main' && !kam.sinema && !UJI) UI.bukaHp(); }); await Promise.race([Promise.all(buatMat.t), new Promise(r => setTimeout(r, 9000))]); UI.kemajuan(1);
}
// muat tekstur tokoh lain sedikit demi sedikit setelah permainan berjalan
function hangatkan() { const L = ['geng1', 'geng2', 'geng3', 'polisi', 'satpam', 'w2', 'p3', 'w5', 'p4', 'w6', 'p5', 'brigade', 'w4', 'w7', 'bara']; const f = () => { const n = L.shift(); if (!n) return; Rg.initRig.siap(n); Promise.all(buatMat.t).then(() => setTimeout(f, 350)); }; setTimeout(f, 900); }
// ---------- buka permainan: menu lalu main
export async function buka() {
  await muatSemua(); G.st = 'menu'; lalu = performance.now(); const m = document.getElementById('muat'); await new Promise(r => setTimeout(r, 350)); m.classList.add('pergi'); setTimeout(() => m.hidden = true, 950); UI.menuUtama(async baru => { if (G.mulai) return; G.mulai = true; await UI.gelap(1, .55); UI.sembunyiMenu(); K.aktif = true; await Ms.mulaiPermainan(baru); hangatkan(); UI.mode(K.sentuh); UI.kunciTetikus(); G.mulai = false; });
}
// ---------- langkah permainan
const v = new THREE.Vector3(), fokus = new THREE.Vector3(); let segar = 0; export const rintang = [];
function fisika(dt) {
  const n = Math.min(4, Math.max(1, Math.ceil(dt / (1 / 58)))), h = Math.min(dt, .075) / n; Fs.W.timestep = h; for (let i = 0; i < n; i++) { for (const k of Kd.kendaraan) if (k.fisik) { k.langkah(h); if (k.v.lengthSq() > 16) Hs.tabrakBenda(k, Sr.bunyi); } Fs.W.step(eq); eq.drainContactForceEvents(e => benturan(e, h)); }
  for (const k of Kd.kendaraan) if (k.fisik) { const t = k.badan.translation(), o = k.badan.rotation(); k.pos.set(t.x, t.y, t.z); k.q.set(o.x, o.y, o.z, o.w); if (t.y < -7.5) { if (k === P.mobil) continue; k.mati = true; } }
}
function benturan(e, h) { const A = Kd.peta.get(e.collider1()), B = Kd.peta.get(e.collider2()), f = e.totalForceMagnitude(); for (const [k, o] of [[A, B], [B, A]]) { if (!k) continue; const dv = f * h / k.M; if (dv < 1) continue; const d = Math.min(260, (dv - 1) * 11) * (o && o.M < k.M * .5 ? .5 : 1) * (k.supir?.ai && !(o?.supir?.pemain) ? .45 : k.supir?.pemain && o?.supir?.ai ? .55 : 1); k.luka(d); if (k.id !== benturan.k || G.t - benturan.t > .12) { benturan.k = k.id; benturan.t = G.t; k.titik((Math.random() - .5) * k.D.W, .5, Math.sign(k.laju || 1) * k.D.L * .46, v); if (dv > 2) { E.percik(v.x, v.y, v.z, Math.min(14, 3 + dv * 1.5 | 0), 6); E.debu(v.x, v.y, v.z, 2, .5, 1); } Sr.bunyi('tabrakan', k.pos, dv); } if (k === P.mobil) { kam.goyang = Math.min(.6, kam.goyang + dv * .05); if (dv > 8) P.luka(Math.min(40, (dv - 8) * (k.motor ? 3 : 1.3)), null); if (k.motor && dv > 4.5) turun('lempar'); if (o?.kubu === 'polisi' && dv > 1.6) Pl.jahat('tabrakpolisi', k.pos.x, k.pos.z); else if (o?.lalu && dv > 2) { o.lalu.kaget = 2.5; Sr.bunyi('klakson', o.pos); if (dv > 5) Pl.jahat('curiparkir', k.pos.x, k.pos.z); } } } }
export function maju(dt) {
  G.t = (G.t || 0) + dt; bacaKendali(); const boleh = G.st === 'main' && !G.kunci && !P.mati; cekKamera(); updatePemain(dt, boleh); fisika(dt); if (P.mobil) P.pos.copy(P.mobil.pos); segar -= dt; if (segar <= 0) { segar = .2; Fs.segarkan(P.pos.x, P.pos.z); }
  rintang.length = 0; if (P.mode === 'kaki' || P.mode === 'jatuh') rintang.push(P.pos); for (const p of Ll.pejalan) if (p.y < 3.12) rintang.push(p); for (const p of Lg.petarung) if (!p.mati) rintang.push(p); Ll.updateLalu(dt, P.pos, cam, rintang, G.padat); Ll.updatePejalan(dt, P.pos, cam, G.padat); for (const p of [...Lg.petarung]) { p.update(dt, P); if (p.mati && p.tm > 14 && (p.tm > 40 || Math.hypot(p.x - P.pos.x, p.z - P.pos.z) > 45)) p.buang(); } bangunWarga(); Lg.updateBoneka(dt); Lg.updateKerusakan(dt); Pl.updatePolisi(dt, cam); Hs.updateHias(dt); jejak(dt);
  if (boleh && tekan('aksi')) aksi(); if (!kam.sinema && G.st === 'main' && !P.mati) { if (tekan('peta')) UI.bukaHp('peta'); else if (tekan('hp') || tekan('jeda')) UI.bukaHp(); if (P.mobil && tekan('radio')) UI.pesan(Sr.gantiRadio(), 'radio'); if (P.mobil && tekan('lampu')) P.mobil.nyalaLampu = !P.mobil.nyalaLampu; } if (P.mobil?.S.sirene) { Sr.klakson(false); if (boleh && tekan('klakson')) { const k = P.mobil; k.sirene = k.sirene ? 0 : 1; k.nyaring = !!k.sirene; UI.pesan(k.sirene ? 'Sirene menyala' : 'Sirene mati', 'sirene'); } } else if (P.mobil && K.t.klakson && boleh) Sr.klakson(true); else Sr.klakson(false); Ms.update(dt); Dl.updateDealer(dt, P.pos, G.hari, Ms.buatTokoh); updateKamera(dt, cam); E.updateEfek(dt, cam); waktu(dt); Sr.updateSuara(dt, cam, G); K.baru = {};
}
function bangunWarga() { for (const p of Ll.pejalan) if (p.st === 'jatuh' && p.B && p.bangun) { if (p.B.t > p.bangun && p.B.diam > .2 && p.nyawa > 0) { const c = p.B.pusat(v), h = Math.atan2(p.B.P[0].x - c.x, p.B.P[0].z - c.z); p.x = c.x; p.z = c.z; p.y = Fs.lantai(c.x, c.z, c.y + .4); p.h = h; Lg.boneka.splice(Lg.boneka.indexOf(p.B), 1); p.B = null; Rg.bangkit(p.o, p.x, p.y, p.z, h, 'jongkok', .7); p.st = 'diam'; p.t = 0; p.lm = .8; p.m = null; p.bangun = 0; p.takutNanti = true; } } else if (p.takutNanti && p.st === 'diam' && p.t > .75) { p.takutNanti = false; p.takut(P.pos.x, P.pos.z, 12); } }
function jejak() { // bekas ban, asap ban, debu
  for (const k of Kd.kendaraan) { if (!k.fisik) continue; const j = k.selip > .38 && k.v.lengthSq() > 14 && U.uBasah.value < .5; for (let i = 0; i < 4; i++) { const w = k.roda[i], id = k.id * 4 + i; if (k.motor && i % 2) continue; if (j && w.k && (w.geser > .3 || (k.rt && i > 1))) { k.titik(w.x, .02, w.z, v); const h = k.h; E.bekasBan(id, v.x, Fs.lantai(v.x, v.z, v.y + .4), v.z, Math.cos(h), -Math.sin(h), Math.min(1, k.selip * 1.2)); if (Math.random() < .22 * k.selip) E.asap(v.x, v.y + .12, v.z, .75, .72, .8); } else E.bekasBan(id, 0, 0, 0, 0, 0, 0); } }
}
function aksi() { if (Ms.aksi()) return; if (P.mobil) { turun(); return; } const k = mobilDekat(); if (k) naik(k); }
function waktu(dt) {
  if (!G.jamHenti) { G.jam += dt / 96 * (G.jam > 21 || G.jam < 4.5 ? 1.7 : 1); if (G.jam >= 24) { G.jam -= 24; G.hari++; } G.cuaca -= dt; if (G.cuaca <= 0) { G.hj = G.hj ? 0 : 1; G.cuaca = G.hj ? 110 + Math.random() * 60 : 420 + Math.random() * 380; } } const t = G.hj ?? 0; G.hujan += Math.max(-dt / 14, Math.min(dt / 14, t - G.hujan)); const b = U.uBasah.value; U.uBasah.value = Math.max(0, Math.min(1, b + (G.hujan > .25 ? dt / 16 : -dt / 55))); U.uT.value += dt; U.uAng.value = 1 + G.hujan * .9; if (G.hujan > .85) { G.kl = (G.kl ?? 9) - dt; if (G.kl <= 0) { G.kl = 9 + Math.random() * 18; G.kk = 1; setTimeout(() => Sr.bunyi('guntur'), 900 + Math.random() * 1500); } } G.kk = Math.max(0, (G.kk || 0) - dt * 2.6); U.uKilat.value = G.kk > 0 ? G.kk * (Math.sin(G.kk * 24) > 0 ? 2.4 : .5) : 0;
}
// ---------- gambar
let lampuS = false; // lampu lembut di sisi kamera saat adegan malam
export function gambar(dt) {
  L.waktu(G.jam, G.hujan); L.pantulan(!L.rt); E.aturHujan(G.hujan, cam); PB.update(cam); Kd.gambarKendaraan(cam, dt); Rg.updateRig(dt, cam.position, KUAL.jarak < .7 ? 85 : 120); Lg.mulaiAlat(); for (const o of Rg.orang) if (o.bidik) Lg.gambarSenjata(o); Ms.gambar?.(dt); Lg.selesaiAlat(); cam.getWorldDirection(v).setY(0).normalize(); const ls = kam.sinema ? U.uMalam.value : 0; if (ls > .05 && !E.adaPijar()) { U.uPijar.value.set(cam.position.x - v.z * .8, cam.position.y + .5, cam.position.z + v.x * .8, 2.2 * ls); U.uPijarW.value.set(0xffd9b4); lampuS = true; } else if (lampuS && !E.adaPijar()) { U.uPijar.value.w = 0; lampuS = false; } const mb = !!P.mobil || cam.position.y > 14, r = L.atur.dekat = mb ? 46 : KUAL.bay > 1500 ? 34 : 26; fokus.copy(cam.position).addScaledVector(v, r * .62); fokus.y = Math.max(0, Math.min(cam.position.y, 90)) * (cam.position.y > 14 ? .6 : 1); const h = [...sembunyi, ...scene.children.filter(o => o.name.startsWith('o_'))]; L.bayangan(fokus, h); const u = PP.akhir.uniforms; u.cepat.value = P.mobil && !kam.sinema && KUAL.halus ? Math.max(0, Math.min(1, (Math.abs(P.mobil.laju) - 21) / 34)) : 0; u.sakit.value = Math.min(1, P.sakit * .8 + (P.nyawa < 25 && !P.mati ? .28 + .12 * Math.sin(U.uT.value * 5) : 0)); u.waktu.value = U.uT.value % 7; R.info.reset(); PP.gambar(scene, cam, L.ekspos);
}
let lalu = 0, rata = 16, naikT = 0, atas = hp ? 1.5 : tablet ? 1.25 : 1; function putar(t) { // resolusi menyesuaikan kemampuan perangkat
  requestAnimationFrame(putar); const dt = Math.min(.1, (t - lalu) / 1000 || .016); lalu = t; if (document.hidden || G.st === 'muat') return; if (G.st === 'main') maju(dt * G.lambat); else if (G.st === 'menu') { UI.gerakMenu(dt, cam, G); Sr.updateSuara(dt, cam, G); U.uT.value += dt; } else { bacaKendali(); if (K.pad && G.st === 'hp' && (tekan('hp') || tekan('jongkok') || tekan('jeda'))) UI.tutupHp(); else if (K.pad && G.st === 'toko' && tekan('jongkok')) UI.tutupToko(); K.baru = {}; } if (G.st !== 'henti') gambar(G.st === 'main' ? dt * G.lambat : G.st === 'menu' ? dt : 0); UI.update(dt, G);
  rata += (dt * 1000 - rata) * .04; tahan += dt; if (tahan > 2.2 && G.st === 'main' && !arg.has('skala')) { if (rata > 25 && skala > .55 || skala > 1 && rata > 19.5) { if (skala > 1) atas = Math.max(1, skala * .92); skala = Math.max(.55, skala * (rata > 36 ? .8 : .9)); tahan = 0; naikT = 0; ukur(); } else if (rata < 18.2) { naikT += dt; if (naikT > 7 && skala < atas) { skala = Math.min(atas, skala * 1.1); naikT = 0; tahan = 0; ukur(); } } }
}
// ---------- pingsan / tertangkap
export async function akhiri(jenis) { if (G.akhir) return; G.akhir = true; G.lambat = .35; Sr.bunyi(jenis === 'tangkap' ? 'borgol' : 'pingsan'); UI.kabar(jenis); await jeda(2.6); await UI.gelap(1, .6); G.lambat = 1; Ms.gagalkan(jenis === 'tangkap' ? 'Raka diamankan polisi' : 'Raka pingsan'); Pl.hapusSemua(); Pl.S.sudah = false; Pl.S.tangkap = 0; const M = D.K.misi, T = jenis === 'tangkap' ? M.polisi : M.klinik; const d = Math.min(P.uang * .08, 2500) | 0; P.uang -= d; P.mati = false; P.nyawa = 100; P.sakit = 0; if (jenis === 'tangkap') { P.zirah = 0; for (const n in P.punya) P.punya[n].cad = Math.floor(P.punya[n].cad / 2); } Ms.titikBangun(T, jenis); Fs.segarkan(P.pos.x, P.pos.z, true); G.jam = (G.jam + 3) % 24; Ll.ulangAwal(); G.akhir = false; UI.pesan(jenis === 'tangkap' ? `Kamu dibebaskan. Denda Rp ${UI.uang(d)}.` : `Kamu dirawat di klinik. Biaya Rp ${UI.uang(d)}.`); await UI.gelap(0, .8); }
const jeda = s => new Promise(r => setTimeout(r, s * 1000));
export { R, scene, cam, L, PP, D, PB, ukur, pindah, eq };
requestAnimationFrame(t => { lalu = t; if (!arg.has('henti')) requestAnimationFrame(putar); });
