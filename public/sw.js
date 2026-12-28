// Guarda lo que se va abriendo para poder leerlo sin conexión. Con conexión,
// las páginas siempre vienen de la red.
const CACHE = 'trafkintu-v1';
const SIN_CONEXION = '/sin-conexion/';
const MAXIMO = 400;

self.addEventListener('install', evento => {
  evento.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const pagina = await fetch(SIN_CONEXION, { cache: 'reload' });
    if (!pagina.ok) throw new Error('No se pudo guardar la página sin conexión');
    const html = await pagina.clone().text();
    await cache.put(SIN_CONEXION, pagina);
    const archivos = new Set([...html.matchAll(/(?:src|href)="(\/_astro\/[^"]+)"/g)].map(([, ruta]) => ruta));
    await Promise.allSettled([...archivos].map(ruta => cache.add(ruta)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', evento => {
  evento.waitUntil((async () => {
    const nombres = await caches.keys();
    await Promise.all(nombres.filter(nombre => nombre.startsWith('trafkintu-') && nombre !== CACHE).map(nombre => caches.delete(nombre)));
    await self.clients.claim();
  })());
});

async function guardar(clave, respuesta) {
  if (respuesta.status !== 200 || respuesta.redirected) return;
  const cache = await caches.open(CACHE);
  await cache.put(clave, respuesta);
  const claves = (await cache.keys()).filter(({ url }) => new URL(url).pathname !== SIN_CONEXION);
  await Promise.all(claves.slice(0, Math.max(0, claves.length - MAXIMO)).map(antigua => cache.delete(antigua)));
}

async function responder(evento, url) {
  const { request } = evento;
  // El HTML es el mismo con cualquier parámetro: los filtros se aplican en el navegador.
  const clave = request.mode === 'navigate' ? url.pathname : request;
  // Los archivos de /_astro/ llevan su versión en el nombre, así que no cambian.
  if (url.pathname.startsWith('/_astro/')) {
    const guardada = await caches.match(clave);
    if (guardada) return guardada;
  }
  try {
    const respuesta = await fetch(request);
    evento.waitUntil(guardar(clave, respuesta.clone()).catch(() => {}));
    return respuesta;
  } catch (error) {
    const guardada = await caches.match(clave) ?? (request.mode === 'navigate' ? await caches.match(SIN_CONEXION) : undefined);
    if (guardada) return guardada;
    throw error;
  }
}

self.addEventListener('fetch', evento => {
  const { request } = evento;
  const url = new URL(request.url);
  // El audio y el video se piden por partes y pesan mucho: no se guardan.
  const esMedio = request.headers.has('range') || ['audio', 'video'].includes(request.destination);
  if (request.method !== 'GET' || url.origin !== location.origin || esMedio) return;
  evento.respondWith(responder(evento, url));
});
