// Tank, senjata jet tempur, dan titik bidiknya.
import * as THREE from 'three';
import { Kendaraan, kendaraan, tempelan, GRUP, grup, peta } from './kendaraan.js';
import { W, RP, sinar } from './fisika.js';
import { P, kam } from './pemain.js';
import { K } from './kendali.js';
import { tembak, kilat } from './laga.js';
import { takuti } from './warga.js';
import * as Lm from './lempar.js';
import * as E from './efek.js';
const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), d = V(), f = V(), q = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1), jepit = (x, l, h) => Math.max(l, Math.min(h, x)), sud = x => Math.atan2(Math.sin(x), Math.cos(x)), rnd = Math.random;
export const Hud = { laras: null, sasar: null, isi: 1, on: false }; const vL = V(), vS = V();
// garis rantai: panjang dan titik (z, y, sudut) di sepanjang lintasannya
const RT = (() => { // selubung empat lingkaran: roda ujung depan dan belakang, roda jalan pertama dan terakhir
  const O = [], bus = (z, y, r, u0, u1) => { for (let i = 0; i <= 10; i++) { const u = u0 + (u1 - u0) * i / 10; O.push([z + r * Math.cos(u), y + r * Math.sin(u)]); } }, dz = .81, dy = .33, g = Math.atan2(dy, dz) + Math.asin((.41 - .36) / Math.hypot(dz, dy)); // sudut garis singgung bawah
  bus(2.86, .80, .36, Math.PI / 2, -(Math.PI / 2 - g)); bus(2.05, .47, .41, -(Math.PI / 2 - g), -Math.PI / 2); bus(-2.05, .47, .41, -Math.PI / 2, -(Math.PI / 2 + g)); bus(-2.86, .80, .36, -(Math.PI / 2 + g), -Math.PI * 1.5); O.push(O[0]); const S = [0]; for (let i = 1; i < O.length; i++) S.push(S[i - 1] + Math.hypot(O[i][0] - O[i - 1][0], O[i][1] - O[i - 1][1]));
  const L = S[S.length - 1]; return { L, di(s) { s = (s % L + L) % L; let i = 1; while (S[i] < s) i++; const A = O[i - 1], B = O[i], u = (s - S[i - 1]) / (S[i] - S[i - 1] || 1); return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, Math.atan2(B[1] - A[1], B[0] - A[0])]; } }; })(), NM = 62;
export class Tank extends Kendaraan {
  constructor(x, y, z, h, o = {}) { super('tank', x, y, z, h, { nyawa: 6000, ...o, fisik: false }); this.naik.zirah = 7; this.mY = 0; this.mP = .03; this.cd = 0; this.mundur = 0; this.jL = this.jR = 0; this.hidup(); }
  hidup() {
    if (this.fisik) return; this.fisik = true; const m = this.S.massa, r = this.badan = W.createRigidBody(RP.RigidBodyDesc.dynamic().setTranslation(this.pos.x, this.pos.y, this.pos.z).setRotation(this.q).setLinvel(this.v.x, this.v.y, this.v.z).setLinearDamping(.05).setAngularDamping(.6).setCcdEnabled(true)), g = grup(GRUP.mobil, 0xffff & ~GRUP.orang);
    this.kol = [[1.70, .46, 3.25, 0, 1.12, 0, m * .85], [1.15, .36, 1.75, 0, 1.96, -.4, m * .15]].map(([hx, hy, hz, x, y, z, w]) => W.createCollider(RP.ColliderDesc.roundCuboid(hx - .08, hy - .08, hz - .08, .08).setTranslation(x, y, z).setMass(w).setFriction(.30).setRestitution(.02).setCollisionGroups(g).setActiveEvents(RP.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(m * 14), r)); this.kol.forEach(x => peta.set(x.handle, this));
    r.setAdditionalMassProperties(m * .35, { x: 0, y: .35, z: 0 }, { x: m * 2.4, y: m * 2.6, z: m * 1.3 }, { x: 0, y: 0, z: 0, w: 1 }, true); this.M = m * 1.35;
  }
  langkah(dt) {
    const bl = this.belok; this.belok = 0; super.langkah(dt); this.belok = bl; if (!this.badan) return; const r = this.badan, w = r.angvel(), vf = this.laju, hd = !this.mati && this.nyawa > 0; let wy = w.y;
    if (this.kontak > 1) { const t = hd ? -bl * (Math.abs(vf) < 3 ? 1.05 : .78) * (vf < -.6 ? -1 : 1) : 0; wy += (t - wy) * Math.min(1, dt * 7); r.setAngvel({ x: w.x, y: wy, z: w.z }, true); } this.jL += (vf - wy * 1.4) * dt; this.jR += (vf + wy * 1.4) * dt;
  }
  arahLaras(o) { return o.set(Math.sin(this.mY) * Math.cos(this.mP), Math.sin(this.mP), Math.cos(this.mY) * Math.cos(this.mP)).applyQuaternion(this.q); }
  poros(o) { return this.titik(Math.sin(this.mY) * 1.15, 1.98, -.25 + Math.cos(this.mY) * 1.15, o); }
  gambar(cam) {
    const D = this.pos.distanceTo(cam.position); if (D > 700) return; const l = D > 90 ? 2 : D > 45 ? 1 : 0, M = new THREE.Matrix4().compose(this.pos, this.q, S1), pas = (n, m, lv = l) => tempelan.push({ n, l: lv, M: m.premultiply(M), a: this.cA, b: this.cB, c: this.lampu });
    pas('tank_menara', new THREE.Matrix4().makeRotationY(this.mY).setPosition(0, 1.56, -.25)); { const m = new THREE.Matrix4().makeRotationX(-this.mP); m.setPosition(0, .42, 1.42); m.multiply(new THREE.Matrix4().makeTranslation(0, 0, -.42 * this.mundur)); pas('tank_laras', m.premultiply(new THREE.Matrix4().makeRotationY(this.mY).setPosition(0, 1.56, -.25))); }
    if (l === 2) return; for (const s of [1, -1]) { const j = s > 0 ? this.jL : this.jR; for (let i = 0; i < 7; i++) { const k = this.roda[(i < 4 ? 0 : 2) + (s > 0 ? 0 : 1)], m = new THREE.Matrix4().makeRotationX(j / .36); if (s < 0) m.premultiply(new THREE.Matrix4().makeRotationY(Math.PI)).multiply(new THREE.Matrix4().makeRotationX(-2 * j / .36)); m.setPosition(s * 1.40, .47 - jepit(k.s * .3, -.03, .03), 2.05 - i * .683); pas('r_tank', m); }
      if (l === 0) for (let i = 0; i < NM; i++) { const [z, y, u] = RT.di(i * RT.L / NM + j), m = new THREE.Matrix4().makeRotationX(Math.PI - u); m.setPosition(s * 1.40, y, z); pas('r_mata', m); } }
  }
}
// mobil yang digilas menjadi pipih dan mati
function gilas(k, dt) {
  const v = Math.abs(k.laju); if (v < .8) return; const s = Math.sign(k.laju), F = k.maju(f); for (const t of kendaraan) { if (t === k || t.S.tank || !t.fisik || t.D.L > 13 || t.S.kapal || t.S.pesawat && t.agl > 2 || (t.gepeng || 0) >= 1) continue; const x = t.pos.x - k.pos.x, z = t.pos.z - k.pos.z, u = (x * F.x + z * F.z) * s, w = Math.abs(x * -F.z + z * F.x); if (Math.abs(t.pos.y - k.pos.y) > 2 || u < -1 || u > 3.5 + t.D.L * .42 || w > 1.7 + t.D.W * .42) continue;
    if (!t.mati) { t.mati = true; t.nyawa = 0; t.tb = 8; t.sirene = 0; if (t.supir?.orang) t.supir.orang.buang(); t.supir = null; t.saatLedak?.(); for (const q of t.kol) { peta.delete(q.handle); W.removeCollider(q, false); } const q = W.createCollider(RP.ColliderDesc.cuboid(t.D.W / 2, .16, t.D.L / 2).setTranslation(0, .26, 0).setMass(t.S.massa).setFriction(.5).setCollisionGroups(grup(GRUP.mobil, 0xffff & ~GRUP.orang)), t.badan); t.kol = [q]; peta.set(q.handle, t); P.bunyi('tabrakan3', t.pos); P.bunyi('kaca1', t.pos); E.percik(t.pos.x, t.pos.y + .7, t.pos.z, 14, 5); E.debu(t.pos.x, t.pos.y + .4, t.pos.z, 6, 1, 2); kam.goyang = Math.min(.45, kam.goyang + .22); if (k === P.mobil) P.jahat?.(t.kubu === 'polisi' ? 'tabrakpolisi' : 'curiparkir', t.pos.x, t.pos.z); } t.gepeng = Math.min(1, (t.gepeng || 0) + dt * (1.2 + v * .5)); }
}
function meriam(k) {
  k.poros(a); k.arahLaras(d); b.copy(a).addScaledVector(d, 4.35); k.cd = 1.7; k.mundur = 1; Lm.lontar('peluruT', b, c.copy(d).multiplyScalar(140), P); kilat(b, 4); E.pijar(b.x, b.y, b.z, 45); for (let i = 0; i < 12; i++) E.asap(b.x + d.x * i * .22 + (rnd() - .5) * .5, b.y + (rnd() - .5) * .4, b.z + d.z * i * .22 + (rnd() - .5) * .5, 1.1, .62, 1.3); E.debu(k.pos.x, k.pos.y + .2, k.pos.z, 12, 2, 3.4); P.bunyi('ledak', b); P.bunyi('shotgun', b); k.badan.applyImpulseAtPoint({ x: -d.x * k.M * 1.3, y: 0, z: -d.z * k.M * 1.3 }, a, true); kam.goyang = Math.min(.6, kam.goyang + .42); P.jahat?.('tembak', k.pos.x, k.pos.z); takuti(k.pos.x, k.pos.z, 60);
}
// sasaran rudal: kendaraan yang paling dekat dengan arah hidung
function cariSasaran(k, F) { let r = null, best = 1e9; for (const t of kendaraan) { if (t === k || t.mati || t.dibuang || !t.supir && !(t.S.pesawat && t.agl > 5)) continue; a.copy(t.pos).sub(k.pos); const L = a.length(); if (L < 35 || L > 950) continue; const g = Math.acos(jepit(a.dot(F) / L, -1, 1)); if (g > (t === k.sasar ? .42 : .30)) continue; const s = g * 900 + L * (t.S.pesawat || t.kubu === 'polisi' ? .35 : 1); if (s < best) { best = s; r = t; } } return r; }
function jet(k, dt, api, dua) {
  const F = k.maju(f), T = k.S.pesawat.tempur; k.cd = Math.max(0, (k.cd || 0) - dt); k.cr = Math.max(0, (k.cr || 0) - dt); if ((k.ts = (k.ts || 0) - dt) <= 0) { k.ts = .15; k.sasar = cariSasaran(k, F); } if (k.sasar?.mati || k.sasar?.dibuang) k.sasar = null; k.titik(...T.kanon, b);
  let L = 700; const h = sinar(b, F, 700, 0xffff & ~GRUP.orang, k.badan); if (h) L = h.timeOfImpact; Hud.on = true; Hud.laras = vL.copy(b).addScaledVector(F, L); Hud.sasar = k.sasar ? vS.copy(k.sasar.pos).setY(k.sasar.pos.y + k.sasar.D.H * .5) : null; Hud.isi = 1 - k.cr / 1.3;
  if (api && k.cd <= 0) { k.cd = .06; tembak(b.clone(), F.clone(), 'meriam', P); kilat(b, 1.5); P.bunyi('rifle', b); kam.goyang = Math.min(.12, kam.goyang + .03); P.jahat?.('tembak', k.pos.x, k.pos.z); if (k.agl < 60) takuti(vL.x, vL.z, 30); }
  if (dua && k.cr <= 0) { k.cr = 1.3; k.sisi = -(k.sisi || 1); k.titik(k.sisi * 2.35, 1.05, 1.4, b); c.copy(k.v).addScaledVector(F, 45); const p = Lm.lontar('misil', b, c, P); p.sasar = k.sasar; P.bunyi('letup', b); P.bunyi('semprot', b); P.jahat?.('tembak', k.pos.x, k.pos.z); }
  if (k.daya > .80 && k.tampil) for (const s of [.52, -.52]) { k.titik(s, 1.70, -7.2, b); E.pt(b.x, b.y, b.z, { vx: k.v.x * .82, vy: k.v.y * .82, vz: k.v.z * .82, u: .09, s0: .34, s1: .10, r: 3.2, g: 1.5, b: 3.4, a: .8, k: 1 }); }
}
export function update(dt, boleh) {
  Hud.on = false; Hud.sasar = null; const k = P.mobil; for (const t of kendaraan) if (t.S.tank && t.fisik && !t.mati) { gilas(t, dt); t.mundur = Math.max(0, t.mundur - dt * 2.6); t.cd = Math.max(0, t.cd - dt); } if (!k || k.mati || P.nk > 0) return; const api = boleh && (K.pad ? K.t.ganti : K.t.tembak), dua = boleh && (K.pad ? K.t.gantiB : K.t.bidik || K.t.isi || K.t.kedua);
  if (k.S.pesawat?.tempur) return jet(k, dt, api, dua); if (!k.S.tank) return;
  // menara mengejar titik di tengah layar
  let L = 420; const h = sinar(kam.pos, kam.arah, 420, GRUP.statis | GRUP.mobil, k.badan); if (h) L = Math.max(12, h.timeOfImpact); b.copy(kam.pos).addScaledVector(kam.arah, L); k.poros(a); c.copy(b).sub(a).applyQuaternion(q.copy(k.q).invert()); const ty = Math.atan2(c.x, c.z), tp = jepit(Math.atan2(c.y, Math.hypot(c.x, c.z)), -.15, .42), ly = 1.5 * dt, e = sud(ty - k.mY); k.mY = sud(k.mY + jepit(e, -ly, ly)); k.mP += jepit(tp - k.mP, -.8 * dt, .8 * dt);
  k.poros(a); k.arahLaras(d); L = 420; const g = sinar(a, d, 420, GRUP.statis | GRUP.mobil, k.badan); if (g) L = g.timeOfImpact; Hud.on = true; Hud.laras = vL.copy(a).addScaledVector(d, L); Hud.isi = 1 - k.cd / 1.7; if (api && k.cd <= 0) meriam(k);
  k.cm = (k.cm || 0) - dt; if (dua && k.cm <= 0) { k.cm = .09; k.poros(a); k.arahLaras(d); b.copy(a).addScaledVector(d, 1.1); b.x += d.z * .3; b.z -= d.x * .3; tembak(b.clone(), d.clone(), 'topan', P); kilat(b); P.bunyi('rifle', b); P.jahat?.('tembak', k.pos.x, k.pos.z); takuti(k.pos.x, k.pos.z, 45); }
}
export function gambar(cam) { for (const k of kendaraan) if (k.S.tank && k.tampil) k.gambar(cam); }
