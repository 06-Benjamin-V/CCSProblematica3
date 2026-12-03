import type { Album, Escuela, Especie, Poema, Publicacion, Territorio } from './modelos';

export const territorios: readonly Territorio[] = [
  { id: 'vegas-chivilcan', escuelaId: 'monte-verde', nombre: 'Vegas de Chivilcán', foto: '/media/inicio/vegas-chivilcan.webp' },
  { id: 'lago-budi', escuelaId: 'ruca-raqui', nombre: 'Lago Budi', foto: '/media/inicio/lago-budi.webp' },
];

// Registros ilustrativos para probar los filtros de flora y fauna por territorio.
export const especies: readonly Especie[] = [
  { id: 'junco', territorioId: 'vegas-chivilcan', nombreComun: 'Junco', grupo: 'flora' },
  { id: 'tagua', territorioId: 'vegas-chivilcan', nombreComun: 'Tagua', grupo: 'fauna' },
  { id: 'totora', territorioId: 'lago-budi', nombreComun: 'Totora', grupo: 'flora' },
  { id: 'cisne-cuello-negro', territorioId: 'lago-budi', nombreComun: 'Cisne de cuello negro', grupo: 'fauna' },
];

// Datos de ejemplo para el desarrollo del sitio p?blico.
export const escuelas: readonly Escuela[] = [
  { tipo: "escuelas", nombreCorto: "Monte Verde", mapaUrl: "https://maps.app.goo.gl/YaB8yzB4PqqCqBrh9", id: 'monte-verde', titulo: 'Escuela Reducción Monte Verde', etiqueta: 'Monte Verde · Temuco', texto: '14 publicaciones · 62 fotografías · 9 poemas', foto: '/media/inicio/EscuelaMonteVerde.webp' },
  { tipo: "escuelas", nombreCorto: "Ruca Raqui", mapaUrl: "https://maps.app.goo.gl/nbEreNpz7qcoqLPc7", id: 'ruca-raqui', titulo: 'Escuela Ruca Raqui', etiqueta: 'Ruca Raqui · Lago Budi', texto: '11 publicaciones · 48 fotografías · 12 poemas', foto: '/media/inicio/EscuelaRucaRaqui.webp' },
];
export const publicaciones: readonly Publicacion[] = [
  { tipo: "publicaciones", escuelaId: "monte-verde", categoria: "Experiencias", id: 'humedal', titulo: 'Aprender a escuchar el humedal', etiqueta: 'Monte Verde · Experiencias · 8 nov', texto: 'Una salida pedagógica para observar, conversar y reconocer la vida que nos rodea: aves, juncos y el agua que guarda memoria.', foto: '/media/inicio/Imagen.webp' },
  { tipo: "publicaciones", escuelaId: "ruca-raqui", categoria: "Cultura", id: 'memorias', titulo: 'Voces y memorias del Lago Budi', etiqueta: 'Ruca Raqui · Cultura · 6 nov', texto: 'La comunidad comparte sus recuerdos junto al lago.', foto: '/media/inicio/Miniatura.webp' },
  { tipo: "publicaciones", escuelaId: "monte-verde", categoria: "Cultura", id: 'ruka', titulo: 'Una visita para aprender junto a la ruka', etiqueta: 'Monte Verde · Cultura · 3 nov', texto: 'Una jornada para escuchar y aprender en comunidad.', foto: '/media/inicio/Miniatura1.webp' },
  { tipo: "publicaciones", escuelaId: "ruca-raqui", categoria: "Biodiversidad", id: 'cisnes', titulo: 'Lo que aprendimos contando cisnes', etiqueta: 'Ruca Raqui · Biodiversidad · 29 oct', texto: 'Observamos las aves que habitan el borde del agua.', foto: '/media/inicio/Portada.webp' },
];
export const poemas: readonly Poema[] = [
  { tipo: "poemas", escuelaId: "monte-verde", id: 'agua', titulo: 'Agua que guarda memoria', etiqueta: 'Monte Verde', texto: 'Agua que guarda memoria,\ncorre entre juncos y piedras,\nlleva la voz de mi escuela\nhasta la orilla del día.' },
  { tipo: "poemas", escuelaId: "ruca-raqui", id: 'aves', titulo: 'Donde viven las aves', etiqueta: 'Ruca Raqui', texto: 'En el borde del lago\nse escuchan voces,\naves que cuentan\nnuestros nombres.' },
  { tipo: "poemas", escuelaId: "monte-verde", id: 'semilla', titulo: 'La abuela y la semilla', etiqueta: 'Monte Verde', texto: 'Mi abuela guarda una semilla\nen la palma de su mano.\nMañana será verde\nlo que hoy sembramos.' },
  { tipo: "poemas", escuelaId: "ruca-raqui", id: 'isla', titulo: 'Camino a Isla Huapi', etiqueta: 'Ruca Raqui', texto: 'El camino se abre al agua.\nDesde la orilla miramos\nel cielo que cruza el lago.' },
];
export const albumes: readonly Album[] = [
  { tipo: "albumes", escuelaId: "ruca-raqui", id: 'lago', titulo: 'Cruzar el lago', etiqueta: 'Ruca Raqui · 8 fotografías', texto: 'Miradas desde la orilla del Lago Budi.', foto: '/media/inicio/Miniatura.webp' },
  { tipo: "albumes", escuelaId: "monte-verde", id: 'visita', titulo: 'Visita a la ruka', etiqueta: 'Monte Verde · 6 fotografías', texto: 'Una visita de nuestra comunidad escolar.', foto: '/media/inicio/Miniatura1.webp' },
  { tipo: "albumes", escuelaId: "monte-verde", id: 'manana', titulo: 'Una mañana junto al agua', etiqueta: 'Monte Verde · 12 fotografías', texto: 'Recuerdos de la salida al humedal.', foto: '/media/inicio/Imagen.webp' },
];
