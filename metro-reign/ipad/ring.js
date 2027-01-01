// Ring tinju: kamera pertandingan, wasit dan hitungannya, aturan tinju (hanya pukulan), dan langkah mundur saat lawan jatuh.
import * as THREE from 'three';
import { Dm, OX, OY, OZ } from './dalam.js';
import { TB } from './rig.js';
import { P, kam, dekatkan, aturKamera } from './pemain.js';
import { melangkah } from './tarung.js';
import { K } from './kendali.js';
import * as UI from './antarmuka.js';
import * as Sr from './suara.js';
const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), m_ = V(), sud = x => Math.atan2(Math.sin(x), Math.cos(x)), J = (v, x, y) => Math.max(x, Math.min(y, v)), rnd = Math.random;
const LT = OY + .92, TEPI = 2.28; // tinggi kanvas dan batas langkah di dalam tali
export class Ring {
  // w: petinju lawan, wasit: Sosok
  constructor(w, wasit) { this.w = w; this.wasit = wasit; this.s = 1; this.fi = null; this.geser = 0; this.mid = null; this.n = 0; this.tn = 0; this.siapa = null; this.angkat = 0; this.usai = 0; w.tinju = true; P.tinju = true; if (wasit) { wasit.pose = (o, dt) => this.poseWasit(o, dt); wasit.vx = wasit.vz = 0; wasit.yg = LT; } kam.ring = (dt, cam) => this.kamera(dt, cam); this.D = Dm.R.D; this.tk = [this.D.tokoh, this.D.kunci]; this.D.tokoh = .9; this.D.kunci = [.3, 1, .3, 2.6, 2.35, 2.0]; }
  lepas() { if (this.D) { [this.D.tokoh, this.D.kunci] = this.tk; this.D = null; } kam.ring = null; kam.lompat = true; P.tinju = false; if (this.w) { this.w.skrip = null; this.w.tinju = false; } }
  letak(o, q, v) { if (o.B) o.B.pusat(v); else v.set(q.x, LT + 1, q.z); return v; }
  // kamera menyamping dari belakang bahu, cukup tinggi supaya tali dan tiang sudut tidak menutupi petinju
  kamera(dt, cam) {
    const w = this.w, A = this.letak(P, P.pos, a), B = this.letak(w, w, b), dx = B.x - A.x, dz = B.z - A.z, D = Math.hypot(dx, dz), jt = P.B || w.B || w.tumbang, th = D > .25 ? Math.atan2(dx, dz) : this.th ?? 0; this.th = th; const u = P.B ? .34 : w.B ? .66 : .47; m_.set(A.x + dx * u, 0, A.z + dz * u); this.mid ? this.mid.lerp(m_, Math.min(1, dt * 5)) : this.mid = m_.clone();
    this.geser += -K.lx * 1.0; K.lx = K.ly = 0; this.geser = J(this.geser, -1.6, 1.6) * Math.exp(-dt * .35); const mir = jt ? 1.2 : .98, f1 = th + Math.PI + mir, f2 = th + Math.PI - mir; if (this.fi == null) this.fi = f1; const j1 = Math.abs(sud(f1 - this.fi)), j2 = Math.abs(sud(f2 - this.fi)); if (this.s > 0 ? j2 + .5 < j1 : j1 + .5 < j2) this.s = -this.s; const t = this.s > 0 ? f1 : f2; this.fi += sud(t - this.fi) * Math.min(1, dt * 2.1);
    const f = this.fi + this.geser, asp = cam.aspect < 1 ? 1.28 : 1, R = (this.R = (this.R ?? 3.6) + (J(2.75 + D * .62, 3.05, 4.6) * asp - (this.R ?? 3.6)) * Math.min(1, dt * 3)); this.yl = (this.yl ?? LT + 1.12) + ((jt ? LT + .62 : LT + 1.12) - (this.yl ?? LT + 1.12)) * Math.min(1, dt * 3);
    if (this.D) { this.D.kunci[0] = Math.sin(f) * .6; this.D.kunci[2] = Math.cos(f) * .6; } // lampu ring dari arah penonton, wajah petinju tidak gelap
    cam.position.set(this.mid.x + Math.sin(f) * R, LT + 1.92 + (jt ? .25 : 0), this.mid.z + Math.cos(f) * R); if (kam.goyang > .002) { kam.goyang *= Math.exp(-dt * 7); cam.position.x += (rnd() - .5) * kam.goyang * .16; cam.position.y += (rnd() - .5) * kam.goyang * .16; }
    c.set(this.mid.x, this.yl, this.mid.z); cam.lookAt(c); kam.pos.copy(cam.position); kam.arah.copy(c).sub(cam.position).normalize(); kam.yaw = Math.atan2(kam.arah.x, kam.arah.z); kam.pitch = -.16; kam.pivot.set(P.pos.x, P.pos.y + 1.5, P.pos.z); kam.diam = 9; dekatkan(cam, .15); aturKamera(cam, 50, dt); P.o.tampil = true;
  }
  // wasit mengangkat tangan sekali tiap hitungan
  poseWasit(o, dt) { this.angkat += ((this.naik > 0 ? 1 : 0) - this.angkat) * Math.min(1, dt * 14); if (this.naik > 0) this.naik -= dt; if (!this.siapa && !this.tunjuk && this.angkat < .03) return; const u = this.angkat, H = c.fromArray(o.X, TB['R Hand'] * 3), N = a.fromArray(o.X, TB.Neck * 3), k = this.siapa ? 1 : Math.min(1, u * 1.4); b.set(N.x - .24, N.y - .10 + u * .52, N.z + .34 - u * .16); o.ik(TB['R UpperArm'], TB['R Forearm'], TB['R Hand'], b.lerpVectors(H.clone(), b, k), m_.set(-.8, -.5, .1)); o.fk(TB.Neck); }
  // satu langkah. Hasil: 1 pemain menang, -1 kalah, 0 masih bertanding
  update(dt) {
    const w = this.w, r = this.wasit, jp = !!P.B || P.mode === 'jatuh', jw = w.mati || w.tumbang || !!w.B, s = jp ? 'p' : jw ? 'w' : null;
    if (s !== this.siapa) { this.siapa = s; this.n = 0; this.tn = .75; if (s === 'p') P.lamaJ = 2.5 + rnd() * .9; else if (s === 'w' && !w.mati) w.bangun = 2.4 + rnd() * 1.3; if (s) Sr.bunyi('sorakramai', { x: OX, y: LT + 1, z: OZ }); }
    if (s) { const ko = s === 'p' ? P.mati : w.mati; if ((this.tn -= dt) <= 0) { this.tn = ko ? .5 : .62; this.n++; if (ko || this.n < 9) { UI.hitung(this.n); this.naik = .26; Sr.bunyi('klik', { x: r?.x ?? OX, y: LT + 1.5, z: r?.z ?? OZ }); } if (ko && this.n >= 10) return s === 'p' ? -1 : 1; } if (P.mati && !P.B && s === 'p') return -1; }
    // lawan mundur ke sudut netral selama pemain dihitung
    if (jp && !w.mati && !w.tumbang) { w.skrip ||= t => { w.tr.update(t); const dx = w.x - P.pos.x, dz = w.z - P.pos.z, D = Math.hypot(dx, dz) || 1; let tx = w.x + dx / D, tz = w.z + dz / D; if (Math.abs(tx - OX) > TEPI || Math.abs(tz - OZ) > TEPI) { tx = OX - (P.pos.x - OX) * .9; tz = OZ - (P.pos.z - OZ) * .9; } const h = Math.atan2(P.pos.x - w.x, P.pos.z - w.z), j = Math.atan2(tx - w.x, tz - w.z); melangkah(w, t, D < 2.3 ? 1.35 : 0, j, h, !P.mati, false); if (P.mati && this.n > 3) w.o.atas('sorak', { lama: .3 }); }; } else if (w.skrip) { w.skrip = null; w.o.lepasAtas(.2); if (w.ot) w.ot.cd = 1.1 + rnd() * .6; }
    // kedua petinju tidak saling menembus dan tetap di dalam tali
    if (!s) { const dx = w.x - P.pos.x, dz = w.z - P.pos.z, D = Math.hypot(dx, dz); if (D < .62 && D > .01) { const g = (.62 - D) * Math.min(1, dt * 10); w.x += dx / D * g; w.z += dz / D * g; } } if (!w.B) { w.x = OX + J(w.x - OX, -TEPI, TEPI); w.z = OZ + J(w.z - OZ, -TEPI, TEPI); }
    if (r) this.gerakWasit(dt, r, s); return 0;
  }
  gerakWasit(dt, r, s) {
    const w = this.w, A = this.letak(P, P.pos, a), B = this.letak(w, w, b), mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2; let tx, tz, hx = mx, hz = mz;
    if (s) { const q = s === 'p' ? A : B, l = s === 'p' ? B : A, dx = OX - q.x, dz = OZ - q.z, d = Math.hypot(dx, dz) || 1, sx = Math.cos(this.th ?? 0), sz = -Math.sin(this.th ?? 0); let e = dx / d * .7 + sx * .8, g = dz / d * .7 + sz * .8; const n = Math.hypot(e, g) || 1; tx = q.x + e / n * 1.25; tz = q.z + g / n * 1.25; if (Math.hypot(tx - l.x, tz - l.z) < .8) { tx = q.x - e / n * 1.2; tz = q.z + g / n * 1.2; } hx = q.x; hz = q.z; }
    else { const fi = this.fi ?? 0, sx = -Math.sin(fi), sz = -Math.cos(fi); tx = mx + sx * 1.95; tz = mz + sz * 1.95; if (Math.abs(tx - OX) > TEPI || Math.abs(tz - OZ) > TEPI) { const q = [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].map(([x, z]) => [mx + x * 1.95, mz + z * 1.95, (x * sx + z * sz)]).filter(([x, z]) => Math.abs(x - OX) <= TEPI && Math.abs(z - OZ) <= TEPI).sort((p, q) => q[2] - p[2])[0]; if (q) [tx, tz] = q; } }
    tx = OX + J(tx - OX, -TEPI, TEPI); tz = OZ + J(tz - OZ, -TEPI, TEPI); let dx = tx - r.x, dz = tz - r.z, d = Math.hypot(dx, dz), ex = 0, ez = 0; for (const q of [A, B]) { const x = r.x - q.x, z = r.z - q.z, l = Math.hypot(x, z); if (l < 1.0 && l > .01) { ex += x / l * (1.0 - l) * 4; ez += z / l * (1.0 - l) * 4; } } dx += ex; dz += ez; d = Math.hypot(dx, dz); this.jln = d > (this.jln ? .18 : .5); const v = this.jln ? J(d * 1.6, .5, s ? 2.2 : 1.7) : 0; melangkah(r, dt, v, Math.atan2(dx, dz), Math.atan2(hx - r.x, hz - r.z), false, r.o.wanita); r.x = OX + J(r.x - OX, -TEPI, TEPI); r.z = OZ + J(r.z - OZ, -TEPI, TEPI); r.y = LT; r.k0 = r.o.k; r.taruh();
  }
}
