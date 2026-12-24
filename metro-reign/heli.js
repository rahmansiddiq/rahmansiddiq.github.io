// Helikopter: kendali ramah pemula. Maju, mundur, dan geser memerintah laju; naik dan turun memerintah laju tegak; dilepas berarti melayang di tempat.
import * as THREE from 'three';
import { tempelan } from './kendaraan.js';
import { tinggi } from './fisika.js';
import { Pesawat, Bt } from './pesawat.js';
import * as E from './efek.js';
const V = () => new THREE.Vector3(), F = V(), R = V(), Up = V(), a = V(), w = V(), M = new THREE.Matrix4(), S1 = V().set(1, 1, 1), YR = new THREE.Matrix4(), jepit = (x, l, h) => Math.max(l, Math.min(h, x)), G0 = 10.2;
export class Heli extends Pesawat {
  constructor(j, x, y, z, h, o) { super(j, x, y, z, h, o); this.mx = this.my = this.mz = this.mb = 0; this.pr = Math.random() * 6; this.kemudi = kemudiHeli; }
  luka(n) { if (this.kebal || this.mati) return; Object.getPrototypeOf(Pesawat.prototype).luka.call(this, n * 1.5); if (n > 90 && this.v.length() > 16) { this.nyawa = 0; this.bakar = 4; } }
  langkah(dt) {
    const r = this.badan, S = this.S, T = S.pesawat, t = r.translation(), o = r.rotation(), lv = r.linvel(), av = r.angvel(); this.pos.set(t.x, t.y, t.z); this.q.set(o.x, o.y, o.z, o.w); const v = this.v.set(lv.x, lv.y, lv.z), om = this.w.set(av.x, av.y, av.z); this.maju(F); R.set(-1, 0, 0).applyQuaternion(this.q); Up.set(0, 1, 0).applyQuaternion(this.q); const h = Math.atan2(F.x, F.z), sh = Math.sin(h), ch = Math.cos(h);
    const hidup = !this.mati && this.nyawa > 0 && !this.basahT, IM = this.M, th = this.th = Math.asin(jepit(F.y, -1, 1)), ph = this.ph = Math.atan2(-R.y, Up.y), vf = v.x * sh + v.z * ch, vs = v.x * -ch + v.z * sh; this.laju = vf; this.ta = (this.ta || 0) - dt; if (this.ta <= 0) { this.ta = .09; this.agl = Math.max(0, this.pos.y - Math.max(0, tinggi(this.pos.x, this.pos.z, this.pos.y + .5, 900))); }
    this.daya = jepit(this.daya + (hidup && this.supir ? dt * T.spul : -dt * .22), 0, 1); const siap = this.daya > .92, lantas = this.agl < .45; this.terbang = this.agl > 1.2; this.gr = 1; let ax = 0, az = 0, ay = 0; const mz = siap ? this.mz : 0, mx = siap ? this.mx : 0, my = this.my, mb = siap ? this.mb : 0;
    if (hidup && siap) {
      const naikkan = lantas && my <= .05; const tz = mz * (mz < 0 ? .45 : 1) * T.vm, tx = mx * T.vm * .42, k = lantas && my <= .05 ? 0 : 1; az = k * jepit((tz - vf) * .85, -T.tarik, T.tarik); ax = k * jepit((tx - vs) * 1.1, -T.tarik * .8, T.tarik * .8); let vy = my * T.vy; if (this.pos.y > 620) vy = Math.min(vy, -(this.pos.y - 620) * .1); if (my < 0 && this.agl < 9) vy = Math.max(vy, -1.1 - this.agl * .62); ay = naikkan ? G0 * .35 : G0 + jepit((vy - v.y) * 2.6, -9, 11);
      r.applyImpulse({ x: (sh * az - ch * ax) * IM * dt, y: ay * IM * dt, z: (ch * az + sh * ax) * IM * dt }, true);
      const tt = naikkan ? th : jepit(-az * .038 * T.lincah - vf * .0035, -.42, .36), tr = naikkan ? ph : jepit((ax * .034 + mb * Math.min(1, Math.abs(vf) / 22) * .42) * T.lincah, -.52, .52); const yb = -mb * (1.35 - Math.min(.65, Math.abs(vf) * .014)) * T.lincah; if (!naikkan) { w.set(0, yb, 0).addScaledVector(R, jepit((tt - th) * 3.4, -1.6, 1.6)).addScaledVector(F, jepit((tr - ph) * 3.6, -1.8, 1.8)); om.lerp(w, 1 - Math.exp(-dt * 5)); r.setAngvel(om, true); } else { r.setLinvel({ x: v.x * Math.exp(-dt * 3), y: v.y, z: v.z * Math.exp(-dt * 3) }, true); r.setAngvel({ x: om.x * .9, y: om.y * .9, z: om.z * .9 }, true); }
    } else if (!hidup && !this.basahT && this.terbang) { // jatuh berputar
      r.applyImpulse({ x: 0, y: G0 * .30 * IM * dt, z: 0 }, true); w.set(R.x * -.25, 4.2, R.z * -.25); om.lerp(w, 1 - Math.exp(-dt * 1.6)); r.setAngvel(om, true); if (Math.random() < dt * 24) { this.titik(0, 2.2, -1, a); E.asap(a.x, a.y, a.z, 1.4, .12, 2); } }
    // debu dan cipratan dari angin baling-baling
    if (siap && this.agl < 9 && this.tampil && Math.random() < dt * 26) { const g = Math.random() * 6.28, d = 2.5 + Math.random() * 3, y = this.pos.y - this.agl, x = this.pos.x + Math.cos(g) * d, z = this.pos.z + Math.sin(g) * d; if (y < .2) E.buih(x, .06, z, 1, Math.cos(g) * 3, Math.sin(g) * 3); else E.debu(x, y + .1, z, 1, .8, 1.8); }
    const jx = this.pos.x + 100, jz = this.pos.z - 350, j = Math.hypot(jx, jz); this.jauh = j > 3300; if (j > 3500 && jx * v.x + jz * v.z > 0) r.setLinvel({ x: v.x * .97, y: v.y, z: v.z * .97 }, true);
    if (this.pos.y < .35 && tinggi(this.pos.x, this.pos.z, this.pos.y + 2, 12) < -.6) { if (!this.basahT) { if (v.y < -10 || v.length() > 40) { this.nyawa = 0; this.bakar = 4; } this.basahT = .01; for (let i = 0; i < 22; i++) { this.titik((Math.random() - .5) * 3, .2, (Math.random() - .5) * 6, a); E.debu(a.x, .15, a.z, 1, 1.6, 4); } this.cebur?.(); } this.basahT += dt; const k = Math.exp(-dt * 2.2); r.setLinvel({ x: v.x * k, y: v.y * Math.exp(-dt * 4) + (this.basahT < 5 ? (-.3 - this.pos.y) * dt * 26 + G0 * dt : 0), z: v.z * k }, true); }
    this.kontak = lantas ? 3 : 0; this.nyalaLampu = this.daya > .05; this.sirene = this.daya > .05 ? .35 : 0; this.selip = 0; this.tuas = jepit(.5 + my * .5, 0, 1) * this.daya; this.rpm = .15 + this.daya * .55 + Math.max(0, my) * .2;
  }
  gambarBagian(cam, dt) {
    const T = this.S.pesawat, d = this.pos.distanceTo(cam.position), l = d > 120 ? 2 : d > 45 ? 1 : 0; if (d > 1500) return; this.pr += dt * this.daya * 31; M.compose(this.pos, this.q, S1); const [n, y, z] = T.rotor, m = new THREE.Matrix4().makeRotationY(this.pr).setPosition(0, y, z).premultiply(M); tempelan.push({ n, l, M: m, a: this.cA, b: this.cB, c: this.lampu }); const e = new THREE.Matrix4().makeRotationY(Math.PI / 2).premultiply(YR.makeRotationX(this.pr * 3.1)).setPosition(...T.ekor).premultiply(M); tempelan.push({ n: 'rotor_ekor', l, M: e, a: this.cA, b: this.cB, c: this.lampu });
  }
}
// masukan pemain
export function kemudiHeli(k, dt, boleh, K) {
  const s = K.kode || {}, T = K.sentuh || K.tuas; let y = 0, mz = 0, mx = 0, mb = 0; if (boleh) { if (T) { y = (K.t.gas ? 1 : 0) - (K.t.rem ? 1 : 0); mz = K.gy; mb = K.gx; } else if (K.pad && !(s.KeyW || s.KeyS || s.KeyA || s.KeyD)) { y = K.gt; mz = K.gy; mb = K.gx; } else { y = (s.Space ? 1 : 0) - (s.KeyC || s.ControlLeft || s.ShiftLeft ? 1 : 0); mz = (s.KeyW || s.ArrowUp ? 1 : 0) - (s.KeyS || s.ArrowDown ? 1 : 0); mb = (s.KeyD ? 1 : 0) - (s.KeyA ? 1 : 0); mx = (s.ArrowRight ? 1 : 0) - (s.ArrowLeft ? 1 : 0); } if (Math.abs(mb) < .06) mb = 0; if (Math.abs(mz) < .06) mz = 0; }
  const h = (v, t, c) => v + (t - v) * Math.min(1, dt * c); k.my = h(k.my, y, 5); k.mz = h(k.mz, mz, 4); k.mx = h(k.mx, mx, 4); k.mb = h(k.mb, Math.sign(mb) * Math.abs(mb) ** 1.3, 5); k.gas = Math.max(0, y); k.belok = k.mb;
}
