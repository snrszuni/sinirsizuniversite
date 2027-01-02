/* Önce ağ: yeni sürüm yayınlanır yayınlanmaz kurulu uygulamaya da ulaşır.
   Ağ yoksa ya da 4 saniyede cevap gelmezse son görülen sayfa açılır. */
const KASA = "su-fa859250f01c";
const CEKIRDEK = ["./", "./index.html", "./uygulama.js", "./manifest.webmanifest", "./qrcode.min.js", "./icon-192.png", "./icon-512.png", "./fontlar/font.css", "./sifirdan-yapay-zeka.html", "./kasif.png", "./fontlar/fraunces-latin-ext-opsz-normal.woff2", "./fontlar/fraunces-latin-opsz-normal.woff2", "./fontlar/manrope-latin-ext-wght-normal.woff2", "./fontlar/manrope-latin-wght-normal.woff2"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(KASA)
    .then(k => k.addAll(CEKIRDEK.map(a => new Request(a, {cache: "reload"}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(l => Promise.all(l.filter(a => a !== KASA).map(a => caches.delete(a))))
    .then(() => self.clients.claim()));
});
function agdan(istek){
  return fetch(istek, {cache: "no-cache"}).then(c => {
    if(c.ok){ const kopya = c.clone(); caches.open(KASA).then(k => k.put(istek, kopya)); }
    return c;
  });
}
self.addEventListener("fetch", e => {
  const i = e.request;
  if(i.method !== "GET" || !i.url.startsWith(self.location.origin)) return;
  const sayfa = i.mode === "navigate";
  e.respondWith((async () => {
    const eski = await caches.match(i, {ignoreSearch: sayfa});
    // Yazı tipi ve simgeler sürümle birlikte değişir; kasadan gelir
    if(eski && /\.(woff2|png)$/.test(new URL(i.url).pathname)) return eski;
    const ag = agdan(i);
    // Hiç görülmemiş sayfa yavaş ağda da beklenir; ana sayfa yalnız ağ hiç yokken onun yerine açılır
    if(!eski) return sayfa ? ag.catch(async h => { const ev = await caches.match("./index.html"); if(ev) return ev; throw h; }) : ag;
    const bekle = new Promise(r => setTimeout(() => r(eski), 4000));
    return Promise.race([ag.catch(() => eski), bekle]);
  })());
});
