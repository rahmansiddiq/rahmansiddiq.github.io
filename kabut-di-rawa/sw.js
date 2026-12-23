// Menyimpan semua berkas game supaya bisa dimainkan tanpa internet.
// Kalau ada berkas yang diubah, ganti juga V supaya HP mengambil versi baru.
const V='kabut-17b1c5c9e3',F=["./", "audio.js", "data.js", "fonts/barlow-500.woff2", "fonts/barlow-600.woff2", "fonts/barlow-700.woff2", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "index.html", "lib/addons/postprocessing/EffectComposer.js", "lib/addons/postprocessing/MaskPass.js", "lib/addons/postprocessing/Pass.js", "lib/addons/postprocessing/RenderPass.js", "lib/addons/postprocessing/ShaderPass.js", "lib/addons/postprocessing/UnrealBloomPass.js", "lib/addons/shaders/CopyShader.js", "lib/addons/shaders/LuminosityHighPassShader.js", "lib/three.module.min.js", "main.js", "manifest.webmanifest", "models.js", "sky.js", "util.js", "weapons.js", "world.js"];
const isi=()=>caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'}))));
self.addEventListener('install',e=>e.waitUntil(isi().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kabut-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// Kalau simpanan terhapus oleh aplikasi lain di alamat yang sama, isi ulang saat game dibuka.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 if(e.request.mode==='navigate')e.waitUntil(caches.open(V).then(c=>c.keys()).then(k=>k.length<F.length?isi():0).catch(()=>{}));
 e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
