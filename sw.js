/* Apenas o site deste escopo. Nenhum pedido externo, áudio ou progresso entra no cache. */
const base = self.registration.scope;
const prefixo = 'palacio-es:' + base;
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function responder(req) {
  const url = new URL(req.url);
  const pagina = req.mode === 'navigate' && [base,base+'index.html'].includes(url.origin+url.pathname);
  const buscar = async () => {
    const meta = await caches.open(prefixo);
    const ativo = await meta.match(base);
    if (!ativo) return;
    const {nome} = await ativo.json();
    if (!nome.startsWith(prefixo + ':')) return;
    return caches.match(pagina ? base : req, {cacheName:nome});
  };
  if (!pagina && url.searchParams.has('v') && req.cache !== 'reload') {
    const salvo = await buscar().catch(() => null);
    if (salvo) return salvo;
  }
  try {
    const r = await fetch(req);
    if (r.ok || r.status < 500) return r;
    return await buscar() || r;
  } catch {
    return await buscar() || Response.error();
  }
}
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET' && e.request.url.startsWith(base)) e.respondWith(responder(e.request));
});
