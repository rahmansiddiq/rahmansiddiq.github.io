// Memanjat: melompati rintangan rendah, naik tembok, bergantung di tepi, dan memanjat dinding tinggi selama tenaga masih ada.
import * as THREE from 'three';
import { sinar, tinggi, RP, W } from './fisika.js';
import { GRUP, grup } from './kendaraan.js';
import { klip, TB } from './rig.js';
import { tumpu } from './luwes.js';
const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), sud = x => Math.atan2(Math.sin(x), Math.cos(x)), lem = (x, y, t) => x + (y - x) * t, halus = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const M = GRUP.statis | GRUP.mobil, TG = 2.10; // tinggi tangan saat bergantung
let P, K, badan; export const siapkanPanjat = (p, k, b2) => { P = p; K = k; badan = b2; };
const kena = (x, y, z, dx, dz, L) => { const h = sinar(a.set(x, y, z), b.set(dx, 0, dz), L, M, P.mobil?.badan); return h && Math.abs(h.normal.y) < .4 ? h : null; };
// ada tembok di arah h? kembalikan arah permukaan, jarak, dan tinggi tepinya (atau tak hingga)
export function lihatTembok(h, L = .85, y0 = 0) {
  const p = P.pos, dx = Math.sin(h), dz = Math.cos(h); let t = null; for (const y of [1.0, .55, 1.5]) { const k = kena(p.x, p.y + y0 + y, p.z, dx, dz, L + .27); if (k && (!t || k.timeOfImpact < t.d)) t = { d: k.timeOfImpact, n: { x: k.normal.x, z: k.normal.z }, y }; } if (!t) return null; const l = Math.hypot(t.n.x, t.n.z) || 1; t.n.x /= l; t.n.z /= l; if (dx * t.n.x + dz * t.n.z > -.55) return null;
  t.x = p.x + dx * t.d; t.z = p.z + dz * t.d; t.puncak = Infinity; // titik kena di permukaan
  for (let y = .5; y < 3.7; y += .45) { const k = kena(p.x, p.y + y0 + y, p.z, dx, dz, t.d + .55); if (k) continue; const q = tepiAtas(t, p.y + y0 + y); if (q != null) { t.puncak = q - p.y; break; } }
  if (t.puncak < Infinity) { t.tebal = 9; for (const s of [.5, .9]) if (tinggi(t.x - t.n.x * s, t.z - t.n.z * s, p.y + t.puncak + .4, 4) < p.y + t.puncak - .35) { t.tebal = s; break; } const at = p.y + t.puncak; t.muat = !sinar(a.set(t.x - t.n.x * .32, at + .15, t.z - t.n.z * .32), b.set(0, 1, 0), 1.5, GRUP.statis) && lega(t, at, .55); }
  return t;
}
// ruang setebal badan di atas tepi sampai sejauh L ke dalam: tidak ada batang pohon, tiang, atau dinding di tempat badan akan berhenti
const lega = (t, at, L) => { for (const y of [.55, 1.25]) for (const s of [0, .2, -.2]) if (kena(t.x + t.n.x * .25 + t.n.z * s, at + y, t.z + t.n.z * .25 - t.n.x * s, -t.n.x, -t.n.z, .5 + L)) return false; return true; };
// dinding yang dipanjat harus lebih lebar dari badan: batang pohon dan tiang lampu bukan dinding
const lebar = t => [-.38, .38].every(s => kena(P.pos.x + t.n.z * s, P.pos.y + 1.6, P.pos.z - t.n.x * s, -t.n.x, -t.n.z, t.d + .75));
const tepiAtas = (t, y) => { let m = null; for (const s of [.16, .34]) { const q = tinggi(t.x - t.n.x * s, t.z - t.n.z * s, y, 3.9); if (q > y - .95 && q <= y + .01 && (m == null || q > m)) m = q; } return m; };
const mulai = (st, o) => { P.mode = 'panjat'; P.pj = Object.assign({ st, t: 0, x0: P.pos.x, y0: P.pos.y, z0: P.pos.z, h0: P.h }, o); P.v.set(0, 0, 0); P.vy = 0; P.tanah = false; P.udara = 0; P.rendah = false; P.o.lepasAtas(.08); P.o.bidik.w = 0; P.tr_?.lepas(); };
export const selesaiPanjat = (vy = 0) => { P.mode = 'kaki'; P.pj = null; P.vy = vy; P.tanah = vy === 0; P.udara = vy ? .2 : 0; badan.setTranslation(P.pos, true); badan.setNextKinematicTranslation(P.pos); };
// coba memanjat; hasil true bila mulai
export function cobaPanjat(h, o = {}) {
  const t = lihatTembok(h, o.L || .85); if (!t) return false; const H = t.puncak, hw = Math.atan2(-t.n.x, -t.n.z), dy = t.n;
  if (H < .5 && H > 0) return false; if (H <= 1.45 && (t.muat || t.tebal < 1)) { // lompati atau naik ke atasnya
    if (o.udara && H < .75) return false; const at = P.pos.y + H; let ex = t.x - dy.x * .55, ez = t.z - dy.z * .55, ey = at, lewat = false; if (t.tebal < 1) { const s = t.tebal + .75, g = tinggi(t.x - dy.x * s, t.z - dy.z * s, at + .5, 6), k = sinar(a.set(t.x - dy.x * .2, at + .5, t.z - dy.z * .2), b.set(-dy.x, 0, -dy.z), s + .3, M); if (!k && g > at - 4.5 && g > -.6 && lega(t, at, s)) { ex = t.x - dy.x * s; ez = t.z - dy.z * s; ey = g; lewat = true; } else if (!t.muat) return false; }
    mulai('lompati', { ex, ey, ez, at, lewat, tx: t.x, tz: t.z, n: dy, h: hw, w: lewat ? .62 : .58, jatuh: ey < at - 1.9 }); P.o.aksi('naik1', .1, .667 / (lewat ? .62 : .58)); P.bunyi('lompat', P.pos); return true; }
  if (o.rendah) return false; if (H <= 3.35 && t.muat) { gapai(t, H, hw); return true; }
  if (H > 3.35 && (P.tenaga ?? 1) > .12 && !o.udara2 && lebar(t)) { mulai('dinding', { n: t.n, h: hw, px: t.x + dy.x * .36, pz: t.z + dy.z * .36, t: 0 }); if (!o.udara) P.pj.y1 = P.pos.y + .35; P.o.main('panjat', .2, 1); P.bunyi('panjat', P.pos); return true; } return false;
}
// kedua telapak tangan bertumpu di tepi yang dilompati, lalu lepas saat badan sudah lewat
export function posePanjat(o, dt) { const J = P.pj; if (J?.st !== 'lompati') return; const u = J.t / J.w; tumpu(o, TB, J.tx, J.at, J.tz, J.n, halus(u / .16) * (1 - halus((u - .5) / .25))); }
// melompat meraih tepi lalu menarik badan ke atas
function gapai(t, H, hw) { const yg = P.pos.y + H - TG, R = klip().tebing.r, n = R.length; let i = 0; const kurang = TG - H; if (kurang > 0) while (i < n - 1 && R[i][1] / 1000 < kurang) i++; mulai('gapai', { n: t.n, h: hw, px: t.x + t.n.x * .33, pz: t.z + t.n.z * .33, ye: P.pos.y + H, yg: kurang > 0 ? P.pos.y : yg, i, w: kurang > 0 ? .13 : .16 + Math.min(.26, (H - TG) * .26), tx: t.x, tz: t.z }); P.o.aksi(kurang > 0 ? 'tebing' : 'lompat1', .12, kurang > 0 ? .01 : 1.5, kurang > 0 ? i / 24 : .05); P.bunyi('lompat', P.pos); }
function tebing(J, i0 = 0) { J.st = 'tebing'; J.t = i0 / 24; J.y0 = J.ye - TG; J.x0 = P.pos.x; J.z0 = P.pos.z; P.o.aksi('tebing', .12, 1.55, J.t); P.bunyi('panjat', P.pos); }
export function updatePanjat(dt, boleh) {
  const J = P.pj, o = P.o; J.t += dt; P.v2 = 0; P.h += sud(J.h - P.h) * Math.min(1, dt * 14); const gx = boleh ? K.gx : 0, gy = boleh ? K.gy : 0;
  if (J.st === 'lompati') { const u = Math.min(1, J.t / J.w), s = halus(u), naik = J.at - J.y0; P.pos.x = lem(J.x0, J.ex, s); P.pos.z = lem(J.z0, J.ez, s); const k = J.lewat ? .5 : .62; P.pos.y = u < k ? J.y0 + naik * Math.sin(u / k * Math.PI / 2) : J.jatuh ? J.at : lem(J.at, J.ey, halus((u - k) / (1 - k))); if (u >= 1) { selesaiPanjat(J.jatuh ? -1 : 0); const v = P.kejarLari ? 5 : 2.6; P.v.set(Math.sin(J.h) * v, 0, Math.cos(J.h) * v); } }
  else if (J.st === 'gapai') { const u = Math.min(1, J.t / J.w), s = halus(u); P.pos.x = lem(J.x0, J.px, s); P.pos.z = lem(J.z0, J.pz, s); P.pos.y = lem(J.y0, J.yg, Math.sin(u * Math.PI / 2)); if (u >= 1) { if (J.i) tebing(J, J.i); else if (gy > .1 || P.oto) tebing(J); else { J.st = 'gantung'; o.main('gantung', .15); P.bunyi('panjat', P.pos); } } }
  else if (J.st === 'gantung') { P.pos.y = J.ye - TG; if (boleh && gy > .4 && J.t > .15) tebing(J); else if (boleh && (K.baru.jongkok || gy < -.6 && J.t > .4)) { K.baru.jongkok = false; selesaiPanjat(-.5); P.pos.x += J.n.x * .1; P.pos.z += J.n.z * .1; } else if (boleh && K.baru.lompat) { K.baru.lompat = false; tolak(J); } else if (Math.abs(gx) > .3) { // bergeser di tepi
      const s = Math.sign(gx) * dt * .75, dx = J.n.z * s, dz = -J.n.x * s, k = kena(P.pos.x + dx, P.pos.y + TG - .35, P.pos.z + dz, -J.n.x, -J.n.z, .9), at = k && tepiAtas({ x: P.pos.x + dx - J.n.x * k.timeOfImpact, z: P.pos.z + dz - J.n.z * k.timeOfImpact, n: J.n }, J.ye + .4); if (k && at != null && Math.abs(at - J.ye) < .3) { P.pos.x += dx; P.pos.z += dz; J.ye = at; J.px += dx; J.pz += dz; J.geser = 1; } } }
  else if (J.st === 'tebing') { const R = klip().tebing.r, f = Math.min(R.length - 1.001, (J.t = o.detik) * 24), i = f | 0, u = f - i, L = R[R.length - 1], y = lem(R[i][1], R[i + 1][1], u) / L[1], z = lem(R[i][2], R[i + 1][2], u) / L[2], m = .33 + .42; P.pos.y = J.y0 + y * TG; const zz = Math.max(0, z); P.pos.x = J.x0 - J.n.x * m * zz; P.pos.z = J.z0 - J.n.z * m * zz; if (f >= R.length - 1.2) { P.pos.y = J.ye + .01; selesaiPanjat(0); o.main('diam', .25); } }
  else if (J.st === 'dinding') {
    if (J.t < .22) { const u = halus(J.t / .22); P.pos.x = lem(J.x0, J.px, u); P.pos.z = lem(J.z0, J.pz, u); if (J.y1) P.pos.y = lem(J.y0, J.y1, u); return; }
    const cepat = K.t.lari || P.lariT ? 1.5 : 1, vy = gy > .15 ? 1.15 * cepat * gy : gy < -.15 ? 1.35 * gy : 0, vx = Math.abs(gx) > .2 ? gx * .85 : 0; P.tenaga = Math.max(0, (P.tenaga ?? 1) - dt * (vy || vx ? .088 * (cepat > 1 ? 1.3 : 1) : .03)); P.pakaiTenaga = .6;
    if (boleh && K.baru.lompat) { K.baru.lompat = false; tolak(J); return; } if (boleh && K.baru.jongkok || P.tenaga <= 0) { K.baru.jongkok = false; P.pos.x += J.n.x * .12; P.pos.z += J.n.z * .12; selesaiPanjat(-1); if (P.tenaga <= 0) P.pesanTenaga?.(); return; }
    const dx = J.n.z * vx * dt, dz = -J.n.x * vx * dt; const nx = P.pos.x + dx, nz = P.pos.z + dz, k = kena(nx, P.pos.y + 1.15, nz, -J.n.x, -J.n.z, .95), kb = kena(nx, P.pos.y + .45, nz, -J.n.x, -J.n.z, .95);
    if (vy > 0) { const at = kena(nx, P.pos.y + 1.75, nz, -J.n.x, -J.n.z, .95); if (!at) { const w = k || kb; if (w) { const T = { x: nx - J.n.x * w.timeOfImpact, z: nz - J.n.z * w.timeOfImpact, n: J.n }, y = tepiAtas(T, P.pos.y + 2.5) ?? tepiAtas(T, P.pos.y + 1.8); if (y != null && !sinar(a.set(T.x - J.n.x * .32, y + .15, T.z - J.n.z * .32), b.set(0, 1, 0), 1.45, GRUP.statis)) { J.ye = y; const kr = TG - (y - P.pos.y), R = klip().tebing.r; let i = 0; if (kr > 0) while (i < R.length - 1 && R[i][1] / 1000 < kr) i++; tebing(J, i); return; } } } }
    if (k || kb) { const w = k || kb; let ey = vy * dt; if (vy > 0 && sinar(a.set(P.pos.x, P.pos.y + 1.5, P.pos.z), b.set(0, 1, 0), .55 + ey, GRUP.statis)) ey = 0; if (vy > 0 && !k) ey = 0; P.pos.x = nx + -J.n.x * (w.timeOfImpact - .36); P.pos.z = nz - J.n.z * (w.timeOfImpact - .36); P.pos.y += ey; J.ey = ey / dt; const n = w.normal, l = Math.hypot(n.x, n.z); if (l > .8) { J.n = { x: n.x / l, z: n.z / l }; J.h = Math.atan2(-n.x, -n.z); } } else if (!vx) { selesaiPanjat(-1); return; }
    if (vy < 0 && tinggi(P.pos.x, P.pos.z, P.pos.y + .6, 1.2) > P.pos.y - .08) { P.pos.y = tinggi(P.pos.x, P.pos.z, P.pos.y + .6, 1.2); selesaiPanjat(0); return; } const g = Math.hypot(J.ey || 0, vx); o.main('panjat', .2, 1); o.laju = g > .05 ? (vy < 0 ? -1 : 1) * Math.max(.7, g / 1.05) : 0; J.jj = (J.jj || 0) + g * dt; if (J.jj > .55) { J.jj = 0; P.bunyi('panjat', P.pos); }
  }
}
function tolak(J) { P.pos.x += J.n.x * .15; P.pos.z += J.n.z * .15; selesaiPanjat(4.2); P.v.set(J.n.x * 3.8, 0, J.n.z * 3.8); P.h = Math.atan2(J.n.x, J.n.z); P.bunyi('lompat', P.pos); }
