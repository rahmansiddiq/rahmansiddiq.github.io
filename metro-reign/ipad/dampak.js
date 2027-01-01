// Rasa benturan: jeda sekejap saat kena (hit stop) dan guncangan kamera yang halus. Dua jam terpisah: yang terkena membeku, sedangkan percikan, debu, kamera, dan suara jalan terus.
export const Dk = { beku: 0, jumlah: 0 };
// jeda untuk fisika kendaraan; w dalam detik
export function bekukan(w) { Dk.beku = Math.max(Dk.beku, Math.min(.14, w)); Dk.jumlah++; }
// berapa bagian waktu yang dipakai dunia kendaraan pada langkah ini
export function saring(dt) { if (Dk.beku <= 0) return dt; const d = Math.min(Dk.beku, dt); Dk.beku -= d; return dt - d * .94; }
// guncangan: dua gelombang yang meluruh, bukan angka acak tiap gambar, jadi kamera selalu kembali ke tempatnya
const gl = (f, p) => { const t = performance.now() / 1000; return Math.sin(t * f + p) * .6 + Math.sin(t * f * 2.3 + p * 2) * .4; };
export function goyang(cam, g, kuat = .16) { if (g < .002) return; const e = cam.matrixWorld.elements, x = gl(47, 0) * g * kuat, y = gl(53, 2) * g * kuat; cam.position.x += e[0] * x + e[4] * y; cam.position.y += e[1] * x + e[5] * y; cam.position.z += e[2] * x + e[6] * y; }
export const miring = g => gl(41, 4) * .045 * g;
