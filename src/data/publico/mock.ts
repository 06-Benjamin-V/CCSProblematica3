import escuelaMonteVerde from '@/assets/fotos/escuela-monte-verde.webp';
import escuelaRucaRaqui from '@/assets/fotos/escuela-ruca-raqui.webp';
import esteroHumedal from '@/assets/fotos/estero-humedal.webp';
import isloteAves from '@/assets/fotos/islote-aves.webp';
import orillaLagoBudi from '@/assets/fotos/orilla-lago-budi.webp';
import paisajeLagoBudi from '@/assets/fotos/paisaje-lago-budi.webp';
import paisajeVegasChivilcan from '@/assets/fotos/paisaje-vegas-chivilcan.webp';
import visitaRuka from '@/assets/fotos/visita-ruka.webp';
import type { Album, Escuela, Especie, Poema, Portada, Publicacion, Territorio } from './modelos';

// Datos de ejemplo para el desarrollo del sitio público.

export const portada: Portada = {
  titulo: 'Saberes que nacen junto al agua.',
  presentacion:
    'Dos comunidades escolares, una junto al humedal de Vegas de Chivilcán y otra frente al Lago Budi, comparten lo que aprenden, crean y cuidan.',
};

export const territorios: readonly Territorio[] = [
  {
    id: 'lago-budi',
    escuelaId: 'ruca-raqui',
    nombre: 'Lago Budi',
    paisaje: {
      src: paisajeLagoBudi,
      alt: 'Lago Budi al atardecer, con una isla boscosa al fondo',
      credito: {
        autor: 'Jorge Manriquez P.',
        fuenteUrl: 'https://commons.wikimedia.org/wiki/File:Budi_Lake_01.jpg',
        licencia: 'CC BY-SA 3.0',
        licenciaUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
      },
    },
  },
  {
    id: 'vegas-chivilcan',
    escuelaId: 'monte-verde',
    nombre: 'Vegas de Chivilcán',
    paisaje: {
      src: paisajeVegasChivilcan,
      alt: 'Humedal Vegas de Chivilcán con pastizales y espejos de agua',
      credito: {
        autor: 'Nicolaswtc',
        fuenteUrl: 'https://commons.wikimedia.org/wiki/File:Humedal_Chivilc%C3%A1n.jpg',
        licencia: 'CC BY-SA 4.0',
        licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      },
    },
  },
];

// Registros ilustrativos para probar los filtros de flora y fauna por territorio.
export const especies: readonly Especie[] = [
  { id: 'junco', territorioId: 'vegas-chivilcan', nombreComun: 'Junco', grupo: 'flora' },
  { id: 'tagua', territorioId: 'vegas-chivilcan', nombreComun: 'Tagua', grupo: 'fauna' },
  { id: 'totora', territorioId: 'lago-budi', nombreComun: 'Totora', grupo: 'flora' },
  { id: 'cisne-cuello-negro', territorioId: 'lago-budi', nombreComun: 'Cisne de cuello negro', grupo: 'fauna' },
];

export const escuelas: readonly Escuela[] = [
  {
    tipo: 'escuelas',
    id: 'monte-verde',
    titulo: 'Escuela Reducción Monte Verde',
    nombreCorto: 'Monte Verde',
    etiqueta: 'Monte Verde · Temuco',
    lugar: 'Temuco · Humedal Vegas de Chivilcán',
    territorioId: 'vegas-chivilcan',
    mapaUrl: 'https://maps.app.goo.gl/YaB8yzB4PqqCqBrh9',
    texto: 'Comunidad escolar junto al humedal Vegas de Chivilcán.',
    presentacion: 'Somos una comunidad que aprende junto al humedal. Compartimos experiencias, memoria y saberes que queremos cuidar.',
    ubicacion: 'Temuco, Región de La Araucanía',
    correo: 'contacto@monteverde.cl',
    encargados: 3,
    totales: { publicaciones: 14, fotografias: 62, poemas: 9 },
    foto: {
      src: escuelaMonteVerde,
      alt: 'Estudiantes y docentes de la Escuela Reducción Monte Verde reunidos bajo el alero de la escuela',
    },
    portada: { src: esteroHumedal, alt: 'Estero de aguas claras entre pastizales dorados y cerros' },
  },
  {
    tipo: 'escuelas',
    id: 'ruca-raqui',
    titulo: 'Escuela Ruca Raqui',
    nombreCorto: 'Ruca Raqui',
    etiqueta: 'Ruca Raqui · Isla Huapi',
    lugar: 'Saavedra · Isla Huapi, Lago Budi',
    territorioId: 'lago-budi',
    mapaUrl: 'https://maps.app.goo.gl/nbEreNpz7qcoqLPc7',
    texto: 'Comunidad escolar frente al Lago Budi, en Isla Huapi.',
    presentacion: 'Somos una comunidad junto al Lago Budi. Compartimos relatos, oficios y aprendizajes de Isla Huapi.',
    ubicacion: 'Saavedra, Región de La Araucanía',
    correo: 'contacto@rucaraqui.cl',
    encargados: 3,
    totales: { publicaciones: 11, fotografias: 48, poemas: 12 },
    foto: {
      src: escuelaRucaRaqui,
      alt: 'Estudiantes de la Escuela Ruca Raqui trabajando en la sala de clases',
    },
    portada: { src: orillaLagoBudi, alt: 'Lancha detenida junto a la orilla del Lago Budi' },
  },
];

export const publicaciones: readonly Publicacion[] = [
  {
    tipo: 'publicaciones',
    id: 'humedal',
    escuelaId: 'monte-verde',
    categoria: 'Experiencias',
    fecha: '2026-11-08',
    titulo: 'Aprender a escuchar el humedal',
    etiqueta: 'Monte Verde · Experiencias',
    texto: 'Una salida pedagógica para observar, conversar y reconocer la vida que nos rodea: aves, juncos y el agua que guarda memoria.',
    narracionMinutos: 4,
    foto: { src: esteroHumedal, alt: 'Estero de aguas claras entre pastizales dorados y cerros' },
  },
  {
    tipo: 'publicaciones',
    id: 'memorias',
    escuelaId: 'ruca-raqui',
    categoria: 'Cultura',
    fecha: '2026-11-06',
    titulo: 'Voces y memorias del Lago Budi',
    etiqueta: 'Ruca Raqui · Cultura',
    texto: 'Nuestra comunidad comparte una mirada desde Isla Huapi.',
    narracionMinutos: 5,
    foto: { src: orillaLagoBudi, alt: 'Lancha detenida junto a la orilla del Lago Budi' },
  },
  {
    tipo: 'publicaciones',
    id: 'ruka',
    escuelaId: 'monte-verde',
    categoria: 'Cultura',
    fecha: '2026-11-03',
    titulo: 'Una visita para aprender junto a la ruka',
    etiqueta: 'Monte Verde · Cultura',
    texto: 'Una jornada para escuchar y aprender en comunidad.',
    foto: { src: visitaRuka, alt: 'Estudiantes escuchan a un guía junto a figuras de madera y una ruka' },
  },
  {
    tipo: 'publicaciones',
    id: 'cisnes',
    escuelaId: 'ruca-raqui',
    categoria: 'Biodiversidad',
    fecha: '2026-10-29',
    titulo: 'Lo que aprendimos contando cisnes',
    etiqueta: 'Ruca Raqui · Biodiversidad',
    texto: 'Registro de una mañana de observación en el lago.',
    narracionMinutos: 3,
    foto: { src: isloteAves, alt: 'Islote con vegetación y aves volando sobre el lago' },
  },
  {
    tipo: 'publicaciones',
    id: 'semillas',
    escuelaId: 'monte-verde',
    categoria: 'Huerta',
    fecha: '2026-10-22',
    titulo: 'Semillas que viajaron entre escuelas',
    etiqueta: 'Monte Verde · Huerta',
    texto: 'Un intercambio de semillas y de cuidados.',
    foto: { src: escuelaMonteVerde, alt: 'Estudiantes y docentes reunidos bajo el alero de la Escuela Reducción Monte Verde' },
  },
  {
    tipo: 'publicaciones',
    id: 'manana-agua',
    escuelaId: 'monte-verde',
    categoria: 'Salidas',
    fecha: '2026-10-15',
    titulo: 'Una mañana junto al agua',
    etiqueta: 'Monte Verde · Salidas',
    texto: 'Registros de nuestra salida al territorio.',
    foto: { src: esteroHumedal, alt: 'Estero de aguas claras entre pastizales dorados y cerros' },
  },
  {
    tipo: 'publicaciones',
    id: 'lago-sala',
    escuelaId: 'ruca-raqui',
    categoria: 'Experiencias',
    fecha: '2026-10-15',
    titulo: 'Escribimos el lago en la sala',
    etiqueta: 'Ruca Raqui · Experiencias',
    texto: 'Relatos que nacieron después de una salida.',
    foto: { src: escuelaRucaRaqui, alt: 'Estudiantes de la Escuela Ruca Raqui escribiendo en la sala de clases' },
  },
];

export const poemas: readonly Poema[] = [
  { tipo: 'poemas', escuelaId: 'monte-verde', id: 'agua', titulo: 'Agua que guarda memoria', etiqueta: 'Monte Verde', texto: 'Agua que guarda memoria,\ncorre entre juncos y piedras,\nlleva la voz de mi escuela\nhasta la orilla del día.' },
  { tipo: 'poemas', escuelaId: 'ruca-raqui', id: 'aves', titulo: 'Donde viven las aves', etiqueta: 'Ruca Raqui', texto: 'En el borde del lago\nse escuchan voces,\naves que cuentan\nnuestros nombres.' },
  { tipo: 'poemas', escuelaId: 'monte-verde', id: 'semilla', titulo: 'La abuela y la semilla', etiqueta: 'Monte Verde', texto: 'Mi abuela guarda una semilla\nen la palma de su mano.\nMañana será verde\nlo que hoy sembramos.' },
  { tipo: 'poemas', escuelaId: 'ruca-raqui', id: 'isla', titulo: 'Camino a Isla Huapi', etiqueta: 'Ruca Raqui', texto: 'El camino se abre al agua.\nDesde la orilla miramos\nel cielo que cruza el lago.' },
];

export const albumes: readonly Album[] = [
  { tipo: 'albumes', escuelaId: 'ruca-raqui', id: 'lago', titulo: 'Cruzar el lago', etiqueta: 'Ruca Raqui · 8 fotografías', texto: 'Miradas desde la orilla del Lago Budi.', foto: { src: orillaLagoBudi, alt: 'Lancha detenida junto a la orilla del Lago Budi' } },
  { tipo: 'albumes', escuelaId: 'monte-verde', id: 'visita', titulo: 'Visita a la ruka', etiqueta: 'Monte Verde · 6 fotografías', texto: 'Una visita de nuestra comunidad escolar.', foto: { src: visitaRuka, alt: 'Estudiantes escuchan a un guía junto a figuras de madera y una ruka' } },
  { tipo: 'albumes', escuelaId: 'monte-verde', id: 'manana', titulo: 'Una mañana junto al agua', etiqueta: 'Monte Verde · 12 fotografías', texto: 'Recuerdos de la salida al humedal.', foto: { src: esteroHumedal, alt: 'Estero de aguas claras entre pastizales dorados y cerros' } },
];
