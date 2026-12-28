// Membidik: kunci bidik di layar sentuh, kepekaan sesuai zoom, bantuan bidik ringan, hentakan yang pulih sendiri, dan teropong.
import { K } from './kendali.js';
const jepit = (x, l, h) => Math.max(l, Math.min(h, x)), sud = x => Math.atan2(Math.sin(x), Math.cos(x)), lem = (a, b, t) => a + (b - a) * t, hl = u => { u = jepit(u, 0, 1); return u * u * (3 - 2 * u); };
const T31 = Math.tan(31 * Math.PI / 180);
export const Bd = { kunci: false, tB: 0, sc: 0, zi: {}, z: 1, napas: 1, habis: false, tahan: false, bahu: 1, pekaB: 1, pekaT: 1, bantu: .7, sx: 0, sy: 0, hy: 0, hx: 0, pu: 0, tE: 9, n: 0, ox: 0, oy: 0, st: 0, fk: 1, gerak: 0, T: null, snap: 0, t: 0 };
export const zoomKeFov = z => 2 * Math.atan(T31 / z) * 180 / Math.PI;
export const lensa = (P, S) => S?.lensa || (P.lensa && P.senjata === 'rimba' ? [2.5] : null);
export const lepasKunci = () => { Bd.kunci = false; Bd.tB = 0; };
// true selama pemain membidik. Di layar sentuh: ketuk untuk mengunci, ketuk lagi untuk melepas, atau tahan lalu lepas.
export function membidik(boleh, dt) {
  if (!boleh) { /* melayang atau terhuyung sebentar tidak melepas kunci bidik */ if ((Bd.tl = (Bd.tl || 0) + dt) > .8) lepasKunci(); return false; } Bd.tl = 0; if (!K.sentuh) { Bd.kunci = false; return !!K.t.bidik; }
  if (K.baru.bidik) { K.baru.bidik = false; Bd.kunci = !Bd.kunci; Bd.tB = 0; } if (K.t.bidik) Bd.tB += dt; else { if (Bd.tB > .45) Bd.kunci = false; Bd.tB = 0; } return Bd.kunci;
}
// geseran jari atau tetikus menjadi putaran kamera
export function masukan(dt, P, kam, lx, ly) {
  const j = K.sentuh ? 1 - Math.exp(-dt / .024) : 1; Bd.sx += lx; Bd.sy += ly; let x = Bd.sx * j, y = Bd.sy * j; Bd.sx -= x; Bd.sy -= y; const v = Math.hypot(x, y) / Math.max(dt, .004); Bd.gerak = v;
  if (P.bidik) { const z = Math.tan(kam.fov * Math.PI / 360) / T31; let s = Math.min(1, z * 1.06) * (Bd.sc > .5 ? Bd.pekaT : Bd.pekaB); if (K.sentuh) s *= lem(.74, 1.16, hl(v / 3.4)); s *= Bd.fk; x *= s; y *= s; } else if (P.tahan > 0) { x *= Bd.fk; y *= Bd.fk; }
  if (y > 0 && Bd.pu > 0) Bd.pu = Math.max(0, Bd.pu - y); return [x, y];
}
// bantuan bidik: melambat di dekat sasaran, ikut bergeser sedikit, dan menempel lembut. Tidak pernah menyeret kamera dari jauh.
export function bantu(dt, P, kam, T, api, mulai) {
  Bd.fk = 1; if (!T || !(Bd.bantu > 0)) { Bd.T = null; Bd.snap = 0; return; } const dx = T.x - kam.pos.x, dz = T.z - kam.pos.z, D = Math.hypot(dx, dz) || 1, by = Math.atan2(dx, dz), t = T.rendah ? 1.1 : 1.75, y0 = Math.atan2(T.y + t * .42 - kam.pos.y, D), y1 = Math.atan2(T.y + t * .90 - kam.pos.y, D), R = Math.atan(.42 / D) + .004;
  const ey = sud(by - kam.yaw), ep = kam.pitch < y0 ? y0 - kam.pitch : kam.pitch > y1 ? y1 - kam.pitch : 0, e = Math.hypot(ey, ep), g = Bd.bantu; if (mulai && e < Math.max(.13, R * 3)) Bd.snap = .2;
  Bd.fk = lem(1 - .55 * g, 1, hl((e - R * .7) / (R * 2.2)));
  if (Bd.T === T && Bd.by !== undefined && e < R * 2.4) { const d = sud(by - Bd.by); if (Math.abs(d) < .06) kam.yaw += d * .55 * g; } Bd.T = T; Bd.by = by;
  let k = 0; if (Bd.snap > 0) { Bd.snap -= dt; if (Bd.gerak > 2.2) Bd.snap = 0; k = 1 - Math.exp(-dt * 13 * g); } else if (e < R * 3.4 && (api || Bd.gerak > .05)) k = 1 - Math.exp(-dt * 2.6 * g * (1 - hl(e / (R * 3.4)) * .6)); if (k) { const ty = Math.abs(ey) < R * .35 ? 0 : ey; kam.yaw += ty * k; kam.pitch += ep * k; }
}
// hentakan: naik cepat tetapi halus, lalu sebagian besar turun kembali setelah berhenti menembak
export function hentak(S, bidik) { const s = S.tendang * (bidik ? .58 : .72); Bd.n = Bd.tE < .35 ? Bd.n + 1 : 0; Bd.hy += s; Bd.hx += (Math.sin(Bd.n * .9 + .6) * .34 + (Math.random() - .5) * .22) * s; Bd.tE = 0; }
export function pulihkan(dt, kam) { Bd.tE += dt; const k = 1 - Math.exp(-dt / .034), y = Bd.hy * k, x = Bd.hx * k; Bd.hy -= y; Bd.hx -= x; kam.pitch += y; kam.yaw += x; Bd.pu += y * .78; if (Bd.tE > .11 && Bd.pu > 1e-5) { const r = Bd.pu * (1 - Math.exp(-dt * 6.5)); Bd.pu -= r; kam.pitch -= r; } }
// teropong: masuk, tingkat zoom, ayunan napas
export function teropong(dt, P, B, L) {
  const on = !!L && P.bidik && P.mode === 'kaki' && !P.mobil && B.w > .55 && !(B.cabut > 0) && !(B.isi > 0); Bd.sc = jepit(Bd.sc + (on ? dt : -dt) / .20, 0, 1); Bd.t += dt; Bd.n0 = P.senjata; if (!L || Bd.sc <= 0) { Bd.ox = Bd.oy = 0; Bd.napas = Math.min(1, Bd.napas + dt / 5); Bd.tahan = false; return; }
  const i = Bd.zi[P.senjata] = jepit(Bd.zi[P.senjata] ?? 0, 0, L.length - 1); Bd.z = Bd.sc < .5 ? L[i] : lem(Bd.z, L[i], 1 - Math.exp(-dt * 11)); if (Bd.habis && Bd.napas > .4) Bd.habis = false; const th = !!K.t.lari && !Bd.habis && Bd.sc > .5; Bd.tahan = th; Bd.napas = jepit(Bd.napas + (th ? -dt / 4.6 : dt / 5.5), 0, 1); if (Bd.napas <= 0) Bd.habis = true;
  const a = .0036 * (P.rendah ? .45 : 1) * (1 + Math.min(3, P.v2) * 1.3) * (th ? .06 : Bd.habis ? 1.9 : 1); Bd.st = lem(Bd.st, a, 1 - Math.exp(-dt * 5)); const t = Bd.t; Bd.ox = (Math.sin(t * .92) + .45 * Math.sin(t * 2.21 + 1)) * Bd.st; Bd.oy = (.75 * Math.sin(t * 1.31 + 2) + .35 * Math.sin(t * 2.87)) * Bd.st;
  if (Bd.sc > .5 && B.kokang > 0) { /* baut ditarik sambil tetap meneropong: bidikan ikut bergoyang */ B.kokang = Math.max(0, B.kokang - dt / 1.05); const u = Math.sin(Math.PI * B.kokang) * .16 / Bd.z; Bd.oy -= u * .45; Bd.ox += Math.sin(Math.PI * 2 * B.kokang) * u * .35; }
}
export const geserZoom = (P, L, d, putar) => { if (!L) return; let i = (Bd.zi[P.senjata] ?? 0) + d; if (putar) i = (i + L.length) % L.length; Bd.zi[P.senjata] = jepit(i, 0, L.length - 1); };
