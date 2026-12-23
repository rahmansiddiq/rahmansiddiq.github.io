// Rumput 3D di sekitar kamera (sementara kosong)
import * as THREE from 'three';
let g; export async function initRumput(scene) { g = new THREE.Group(); scene.add(g); return g; }
export function gambar() { } export function terapkan() { }
