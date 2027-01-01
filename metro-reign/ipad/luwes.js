// Gerak yang luwes: lengan dan dada menyusul badan saat berangkat, berhenti, dan berbelok; badan merunduk sebelum melompat dan menyerap jatuh sesudahnya; tangan bertumpu di tepi saat melompati tembok.
// Semua dosisnya kecil, setara orang biasa. Dipanggil sesudah kaki.js, hanya untuk orang yang dekat, dan tidak membuat objek baru tiap gambar.
import * as THREE from 'three';
const jepit = (x, l, h) => Math.max(l, Math.min(h, x)), halus = u => { u = jepit(u, 0, 1); return u * u * (3 - 2 * u); };
const A = new THREE.Vector3(), B = new THREE.Vector3();
// pegas teredam: nilai mengejar sasaran dan sedikit terlewat sebelum tenang
const pegas = (s, i, t, w, z, dt) => { s[i + 1] += (w * w * (t - s[i]) - 2 * z * w * s[i + 1]) * dt; s[i] += s[i + 1] * dt; };
// o.lw: [dada, laju, ayun lengan, laju, putar lengan, laju, kepala]
export function luwes(o, dt, TB, pemain) {
  const K = o.kk; if (o.hias && K && dt > 0) ayun(o, Math.min(dt, .05), TB, K); let s = o.lw; if (!K && !s) return; if (!s) s = o.lw = new Float32Array(7); dt = Math.min(dt, .05); if (!(dt > 0)) return;
  const bebas = K && !o.ka && !o.miring && !o.pegang && !(o.bidik && o.bidik.w > .05), ak = bebas ? K.ak : 0, om = bebas ? K.om : 0;
  pegas(s, 0, jepit(-ak * .010, -.07, .08), 10, .55, dt); pegas(s, 2, jepit(-ak * .022, -.16, .18), 7.5, .42, dt); pegas(s, 4, jepit(-om * .030, -.14, .14), 8, .45, dt); s[6] += (((pemain || !bebas) ? 0 : jepit(om * .11, -.38, .38)) - s[6]) * Math.min(1, dt * 7);
  if (Math.abs(s[0]) + Math.abs(s[2]) + Math.abs(s[4]) + Math.abs(s[6]) < .012) { if (!K) o.lw = null; return; }
  o.putar(TB.Spine1, 1, 0, 0, s[0]); o.fk(TB.Spine1 + 1);
  if (Math.abs(s[6]) > .01) { o.putar(TB.Neck, 0, 1, 0, s[6] * .4); o.fk1(TB.Head); o.putar(TB.Head, 0, 1, 0, s[6] * .6); o.fk1(TB.MJaw); }
  if (!o.pegang) for (const N of ['L ', 'R ']) { const a = TB[N + 'UpperArm'], f = TB[N + 'Forearm']; o.putar(a, 1, 0, 0, -s[2]); o.putar(a, 0, 1, 0, s[4]); o.fk1(f); o.putar(f, 1, 0, 0, -s[3] * .035); for (let j = f + 1; j <= f + 4; j++) o.fk1(j); }
}
// tas belanja dan koper berayun seperti bandul di tangan. o.by: [sudut, laju, letak tangan, laju tangan]
function ayun(o, dt, TB, K) { let b = o.by; const z = o.X[TB['L Hand'] * 3 + 2]; if (!b) { b = o.by = new Float32Array(4); b[2] = z; } const v = (z - b[2]) / dt, a = jepit((v - b[3]) / dt, -9, 9) * .5 + K.ak; b[2] = z; b[3] = v; b[1] += (-28 * b[0] - 2.2 * b[1] + a * 1.6) * dt; b[0] = jepit(b[0] + b[1] * dt, -.38, .38); }
// ancang-ancang lompat: j 0..1. Dada condong, kedua lengan ditarik ke belakang; lututnya ditekuk oleh kaki.js
export function poseAncang(o, TB, j) { j = halus(j); o.putar(TB.Spine, 1, 0, 0, .16 * j); o.fk(TB.Spine1); o.putar(TB.Spine1, 1, 0, 0, .12 * j); o.fk(TB.Spine2); o.putar(TB.Neck, 1, 0, 0, -.18 * j); o.fk1(TB.Head); o.fk1(TB.MJaw); for (const N of ['L ', 'R ']) { o.putar(TB[N + 'UpperArm'], 1, 0, 0, .62 * j); o.fk(TB[N + 'Forearm']); } }
// mendarat: menekuk dalam 0,1 detik lalu tegak lagi dalam 0,5 detik. k kuat 0..1, t detik sejak menyentuh tanah
export const daratan = t => t < .1 ? halus(t / .1) : 1 - halus((t - .1) / .5);
export function poseDarat(o, TB, k) { o.putar(TB.Spine, 1, 0, 0, .15 * k); o.fk(TB.Spine1); o.putar(TB.Spine1, 1, 0, 0, .10 * k); o.fk(TB.Spine2); o.putar(TB.Neck, 1, 0, 0, -.16 * k); o.fk1(TB.Head); o.fk1(TB.MJaw); for (const [N, z] of [['L ', 1], ['R ', -1]]) { o.putar(TB[N + 'UpperArm'], 0, 0, 1, z * .20 * k); o.putar(TB[N + 'UpperArm'], 1, 0, 0, -.16 * k); o.fk(TB[N + 'Forearm']); } }
// telapak tangan bertumpu di tepi tembok (titik dunia x,y,z; n arah keluar tembok), w bobot 0..1
export function tumpu(o, TB, x, y, z, n, w) { const c = Math.cos(o.arah), s = Math.sin(o.arah); for (const [N, k] of [['L ', .21], ['R ', -.21]]) { const dx = x - n.x * .09 - o.pos.x, dz = z - n.z * .09 - o.pos.z; A.set((dx * c - dz * s) / o.skala + k, (y - o.pos.y) / o.skala + .035, (dx * s + dz * c) / o.skala); const a = TB[N + 'UpperArm'], i = a * 3, d = Math.hypot(A.x - o.X[i], A.y - o.X[i + 1], A.z - o.X[i + 2]), g = w * halus((.74 - d) / .12) * halus((A.z + .12) / .16); if (g < .02) continue; o.ik(a, TB[N + 'Forearm'], TB[N + 'Hand'], A, B.set(k * 2.4, -.2, -.9), g); o.fk(TB[N + 'Hand']); } }
