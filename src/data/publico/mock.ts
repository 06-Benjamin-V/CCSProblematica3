import escuelaMonteVerde from '@/assets/fotos/escuela-monte-verde.webp';
import escuelaRucaRaqui from '@/assets/fotos/escuela-ruca-raqui.webp';
import esteroHumedal from '@/assets/fotos/estero-humedal.webp';
import isloteAves from '@/assets/fotos/islote-aves.webp';
import orillaLagoBudi from '@/assets/fotos/orilla-lago-budi.webp';
import paisajeLagoBudi from '@/assets/fotos/paisaje-lago-budi.webp';
import paisajeVegasChivilcan from '@/assets/fotos/paisaje-vegas-chivilcan.webp';
import visitaRuka from '@/assets/fotos/visita-ruka.webp';
import type { Album, BloqueArticulo, Comentario, Escuela, Especie, Poema, Portada, Publicacion, Territorio } from './modelos';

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

// Cuerpos de ejemplo. La narración lee la bajada y el cuerpo, así que su
// transcripción se arma con el mismo texto.
const cuerpoHumedal: readonly BloqueArticulo[] = [
  { tipo: 'parrafo', texto: 'Durante nuestra salida compartimos preguntas sobre el agua, las aves y las plantas del humedal. Cada observación abrió una conversación entre estudiantes y encargados de la escuela.' },
  { tipo: 'subtitulo', texto: 'Aprender desde lo que nos rodea' },
  { tipo: 'parrafo', texto: 'Este espacio reúne lo que la comunidad decidió compartir: experiencias que pueden encontrarse con las de la otra escuela, sin perder su origen ni su sentido.' },
  { tipo: 'parrafo', texto: 'Caminamos en silencio durante algunos minutos. Así aparecieron sonidos que antes no notábamos: el viento entre los juncos, el agua que corre bajo las piedras y el llamado de un trile escondido.' },
  { tipo: 'cita', texto: 'Antes de hablar, el humedal nos pidió escuchar.', autor: 'Estudiante de 5.º básico' },
  {
    tipo: 'video',
    video: {
      titulo: 'Recorrido junto al humedal',
      src: '/media/ejemplos/recorrido-humedal.mp4',
      subtitulos: '/media/ejemplos/recorrido-humedal.vtt',
      portada: { src: paisajeVegasChivilcan, alt: '' },
      duracionSegundos: 24,
      transcripcion: [
        'Caminamos por el borde del estero, mirando dónde crecen los juncos.',
        'Desde la loma se ve todo el humedal de Vegas de Chivilcán.',
        'Más adelante encontramos un islote donde descansan las aves.',
        'Cerramos el recorrido escuchando el humedal en silencio.',
      ],
    },
  },
  { tipo: 'parrafo', texto: 'Las fotografías y los relatos conservan su escuela y su autoría. Si quieres reutilizarlos, consulta primero a la comunidad que los compartió.' },
];

const cuerpoMemorias: readonly BloqueArticulo[] = [
  { tipo: 'parrafo', texto: 'Desde Isla Huapi, las familias de nuestra escuela recuerdan cómo se cruzaba el lago antes de que llegaran los caminos. Cada relato trae nombres de lugares, de botes y de personas que siguen presentes.' },
  { tipo: 'subtitulo', texto: 'Escuchar a los mayores' },
  { tipo: 'parrafo', texto: 'Los estudiantes prepararon preguntas y las llevaron a sus casas. Las respuestas volvieron a la sala convertidas en mapas, dibujos y pequeñas grabaciones.' },
  { tipo: 'cita', texto: 'El lago nos une; no es lo que nos separa.', autor: 'Apoderada de la comunidad' },
  { tipo: 'parrafo', texto: 'Compartimos estas memorias con la Escuela Reducción Monte Verde para seguir conversando sobre el agua que cuida cada territorio.' },
];

const cuerpoCisnes: readonly BloqueArticulo[] = [
  { tipo: 'parrafo', texto: 'Una mañana de octubre salimos a la orilla con binoculares, cuadernos y mucha paciencia. Nuestro objetivo era contar los cisnes de cuello negro que llegan al lago.' },
  { tipo: 'subtitulo', texto: 'Contar sin molestar' },
  { tipo: 'parrafo', texto: 'Aprendimos a mantener distancia, a hablar en voz baja y a anotar solo lo que veíamos. Al final contamos treinta y dos cisnes, además de taguas y garzas.' },
  { tipo: 'parrafo', texto: 'Repetiremos el conteo en primavera para comparar los registros y compartirlos con la otra escuela.' },
];

const textoDe = (cuerpo: readonly BloqueArticulo[]) =>
  cuerpo.flatMap(bloque => (bloque.tipo === 'video' ? [] : [bloque.texto]));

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
    foto: { src: esteroHumedal, alt: 'Estero de aguas claras entre pastizales dorados y cerros' },
    bajada: 'Una salida pedagógica para observar, conversar y reconocer la vida que nos rodea.',
    autoria: 'Equipo de 5.º básico',
    pieFoto: 'El territorio nos invita a observar con atención. Fotografía: Escuela Reducción Monte Verde.',
    cuerpo: cuerpoHumedal,
    narracion: {
      src: '/media/ejemplos/narracion-humedal.m4a',
      duracionSegundos: 62,
      transcripcion: ['Una salida pedagógica para observar, conversar y reconocer la vida que nos rodea.', ...textoDe(cuerpoHumedal)],
    },
    hojas: 24,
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
    foto: { src: orillaLagoBudi, alt: 'Lancha detenida junto a la orilla del Lago Budi' },
    autoria: 'Equipo de 6.º básico',
    pieFoto: 'La orilla del Lago Budi, cerca de Isla Huapi. Fotografía: Escuela Ruca Raqui.',
    cuerpo: cuerpoMemorias,
    narracion: {
      src: '/media/ejemplos/narracion-memorias.m4a',
      duracionSegundos: 45,
      transcripcion: ['Nuestra comunidad comparte una mirada desde Isla Huapi.', ...textoDe(cuerpoMemorias)],
    },
    hojas: 31,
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
    hojas: 12,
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
    foto: { src: isloteAves, alt: 'Islote con vegetación y aves volando sobre el lago' },
    autoria: 'Equipo de 4.º básico',
    pieFoto: 'Uno de los islotes donde descansan las aves. Fotografía: Escuela Ruca Raqui.',
    cuerpo: cuerpoCisnes,
    narracion: {
      src: '/media/ejemplos/narracion-cisnes.m4a',
      duracionSegundos: 37,
      transcripcion: ['Registro de una mañana de observación en el lago.', ...textoDe(cuerpoCisnes)],
    },
    hojas: 18,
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
    hojas: 9,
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
    hojas: 7,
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
    hojas: 15,
  },
];

export const comentarios: readonly Comentario[] = [
  {
    id: 'c1',
    publicacionId: 'humedal',
    escuelaId: 'ruca-raqui',
    cargo: 'Encargada',
    fecha: '2026-12-12T15:20:00-03:00',
    texto: 'En nuestro territorio también escuchamos primero el agua. ¿Qué aves reconocieron durante la visita?',
  },
  {
    id: 'c2',
    publicacionId: 'humedal',
    escuelaId: 'monte-verde',
    cargo: 'Encargado',
    fecha: '2026-12-13T10:05:00-03:00',
    texto: 'Reconocimos trile y garza. Compartiremos un registro de las especies que observamos.',
    respondeA: 'c1',
  },
  {
    id: 'c3',
    publicacionId: 'humedal',
    escuelaId: 'ruca-raqui',
    cargo: 'Encargado',
    fecha: '2026-12-13T18:40:00-03:00',
    texto: 'Nos gustaría hacer la misma caminata en silencio junto al lago y compartir lo que escuchemos.',
  },
  {
    id: 'c4',
    publicacionId: 'memorias',
    escuelaId: 'monte-verde',
    cargo: 'Encargada',
    fecha: '2026-12-10T12:00:00-03:00',
    texto: 'Gracias por compartir estas memorias. En Temuco también hay relatos sobre cómo se cruzaba el humedal.',
  },
];

type DatosPoema = Omit<Poema, 'tipo' | 'etiqueta' | 'narracion'> & {
  /** Lectura de ejemplo, grabada con voz sintética; la transcripción es el poema. */
  lectura?: { src: string; duracionSegundos: number };
};

const poema = ({ lectura, ...datos }: DatosPoema): Poema => ({
  tipo: 'poemas',
  etiqueta: datos.escuelaId === 'monte-verde' ? 'Monte Verde' : 'Ruca Raqui',
  ...datos,
  // Una estrofa por párrafo, con los versos separados por barras.
  narracion: lectura && { ...lectura, transcripcion: datos.texto.split('\n\n').map(estrofa => estrofa.replaceAll('\n', ' / ')) },
});

export const poemas: readonly Poema[] = [
  poema({
    id: 'agua', escuelaId: 'monte-verde', titulo: 'Agua que guarda memoria', fecha: '2026-11-08', autoria: 'Autoría colectiva', hojas: 41,
    texto: 'Agua que guarda memoria,\ncamino de aves y juncos,\nterritorio que nos enseña\na escuchar antes de hablar.\n\nEn cada orilla una historia,\nen cada encuentro una voz.\nLo que compartimos vive\ncuando lo cuidamos entre todos.',
    lectura: { src: '/media/ejemplos/poema-agua.m4a', duracionSegundos: 20 },
  }),
  poema({
    id: 'aves', escuelaId: 'ruca-raqui', titulo: 'Donde viven las aves', fecha: '2026-11-02', autoria: 'Josefa M.', curso: '6.º básico', hojas: 33,
    texto: 'En el borde del lago\nse escuchan voces,\nalas que vuelven\ncada invierno.\n\nMi abuelo dice\nque las aves saben el camino\nporque nunca olvidan\ndónde las esperan.',
    lectura: { src: '/media/ejemplos/poema-aves.m4a', duracionSegundos: 16 },
  }),
  poema({
    id: 'semilla', escuelaId: 'monte-verde', titulo: 'La abuela y la semilla', fecha: '2026-10-27', autoria: 'Anónimo', hojas: 29,
    texto: 'Me dijo que la semilla\nno se compra ni se guarda sola:\nse comparte,\ncomo la palabra.\n\nLa sembramos junto a la sala\ny cada mañana\nalguien pasa a mirarla\ncomo quien saluda.',
    lectura: { src: '/media/ejemplos/poema-semilla.m4a', duracionSegundos: 17 },
  }),
  poema({
    id: 'isla', escuelaId: 'ruca-raqui', titulo: 'Camino a Isla Huapi', fecha: '2026-10-20', autoria: 'Autoría colectiva', curso: '8.º básico', hojas: 52,
    texto: 'El bote avanza lento,\nel viento trae olor a pasto,\ny el lago nos cuenta\nquién llegó primero.\n\nDesde la orilla miramos\nel cielo que cruza el agua.\nCamino a Isla Huapi\ntambién se aprende a esperar.',
    lectura: { src: '/media/ejemplos/poema-isla.m4a', duracionSegundos: 18 },
  }),
  poema({
    id: 'totora', escuelaId: 'monte-verde', titulo: 'Totora', fecha: '2026-10-14', autoria: 'Tomás H.', curso: '4.º básico', hojas: 47,
    texto: 'Crece derecha\ncon los pies en el agua.\nCon ella se tejen\ncanastos y abrigo.\n\nLa cortamos con cuidado,\nsin llevarnos más de la cuenta,\npara que el humedal\nvuelva a vestirse.',
    lectura: { src: '/media/ejemplos/poema-totora.m4a', duracionSegundos: 17 },
  }),
  poema({
    id: 'sala-lago', escuelaId: 'ruca-raqui', titulo: 'El lago en la sala', fecha: '2026-10-06', autoria: 'Autoría colectiva', curso: '6.º básico', hojas: 45,
    texto: 'Escribimos el lago\ncon palabras chicas,\ncada una una ola\nque vuelve a la orilla.\n\nAfuera llueve despacio\ny en el cuaderno\nel agua sigue\nsin mojar a nadie.',
    lectura: { src: '/media/ejemplos/poema-sala-lago.m4a', duracionSegundos: 15 },
  }),
  poema({
    id: 'lluvia', escuelaId: 'monte-verde', titulo: 'Lluvia sobre el estero', fecha: '2026-09-22', autoria: 'Amanda R.', curso: '5.º básico', hojas: 18,
    texto: 'Cae la lluvia en el estero\ny el agua conversa con el agua.\nLos juncos se inclinan\npara escuchar mejor.',
    lectura: { src: '/media/ejemplos/poema-lluvia.m4a', duracionSegundos: 10 },
  }),
  poema({
    id: 'cuello-negro', escuelaId: 'ruca-raqui', titulo: 'Cisne de cuello negro', fecha: '2026-09-10', autoria: 'Martina P.', curso: '7.º básico', hojas: 26,
    texto: 'Blanco el cuerpo,\nnegra la pregunta del cuello,\nel cisne cruza el lago\ncomo quien escribe despacio.',
    lectura: { src: '/media/ejemplos/poema-cuello-negro.m4a', duracionSegundos: 10 },
  }),
  poema({
    id: 'fogon', escuelaId: 'monte-verde', titulo: 'Alrededor del fogón', fecha: '2026-08-28', autoria: 'Autoría colectiva', curso: '3.º básico', hojas: 21,
    texto: 'Alrededor del fogón\nlas palabras se calientan.\nLa abuela cuenta\ny el humo se lleva la historia\npara que otros la escuchen.',
    lectura: { src: '/media/ejemplos/poema-fogon.m4a', duracionSegundos: 12 },
  }),
];

// Fotografías propias de las escuelas, reutilizadas como ejemplo en los álbumes.
// El texto alternativo es la descripción que se puede escuchar en el visor.
const imagenes = {
  muelle: { src: orillaLagoBudi, alt: 'Lancha detenida junto al muelle en la orilla del Lago Budi, con casas de madera y cerros nevados al fondo.' },
  estero: { src: esteroHumedal, alt: 'Estero de aguas claras que corre entre piedras y pastizales dorados. Al fondo, cerros con luz de mañana.' },
  ruka: { src: visitaRuka, alt: 'Estudiantes escuchan a un guía junto a figuras de madera tallada y una ruka con techo de paja.' },
  comunidad: { src: escuelaMonteVerde, alt: 'Estudiantes y docentes reunidos bajo el alero pintado de colores de la Escuela Reducción Monte Verde.' },
  islote: { src: isloteAves, alt: 'Islote con vegetación baja en medio del lago, bajo un cielo con nubes y aves volando.' },
  sala: { src: escuelaRucaRaqui, alt: 'Estudiantes de la Escuela Ruca Raqui escriben en sus mesas, en una sala con pizarra verde.' },
} as const;

const etiquetaAlbum = (escuelaId: Album['escuelaId'], fotos: readonly unknown[]) =>
  `${escuelaId === 'monte-verde' ? 'Monte Verde' : 'Ruca Raqui'} · ${fotos.length} fotografías`;

type DatosAlbum = Omit<Album, 'tipo' | 'etiqueta'>;
const album = (datos: DatosAlbum): Album => ({ tipo: 'albumes', etiqueta: etiquetaAlbum(datos.escuelaId, datos.fotos), ...datos });

export const albumes: readonly Album[] = [
  album({
    escuelaId: 'ruca-raqui', id: 'lago', fecha: '2026-11-20', titulo: 'Cruzar el lago', autoria: 'Equipo de 6.º básico', hojas: 31,
    texto: 'Miradas desde la orilla del Lago Budi, el día que cruzamos a Isla Huapi.',
    foto: imagenes.muelle,
    fotos: [
      { titulo: 'Esperando la lancha', texto: 'Llegamos temprano al muelle. Mientras esperábamos, contamos las aves que pasaban.', foto: imagenes.muelle },
      { titulo: 'La isla a lo lejos', texto: 'Desde la lancha vimos el islote donde descansan las aves del lago.', foto: imagenes.islote },
      { titulo: 'Agua que corre', texto: 'Una compañera trajo esta foto del estero de Monte Verde para comparar las aguas.', foto: imagenes.estero },
      { titulo: 'De regreso a la sala', texto: 'Escribimos lo que sentimos al cruzar y lo compartimos con la otra escuela.', foto: imagenes.sala },
      { titulo: 'El muelle al volver', texto: 'Al volver, el muelle estaba lleno de gente esperando la lancha de la tarde.', foto: imagenes.muelle },
      { titulo: 'Aves sobre el islote', texto: 'Las aves volaban en círculos sobre el islote. Anotamos cuántas vimos.', foto: imagenes.islote },
      { titulo: 'Mapa del recorrido', texto: 'En la sala dibujamos el recorrido de la lancha sobre un mapa del lago.', foto: imagenes.sala },
      { titulo: 'Último vistazo', texto: 'Antes de irnos miramos el lago una vez más desde la orilla.', foto: imagenes.muelle },
    ],
  }),
  album({
    escuelaId: 'monte-verde', id: 'visita', fecha: '2026-11-14', titulo: 'Visita a la ruka', autoria: 'Equipo de 4.º básico', hojas: 22,
    texto: 'Una visita de nuestra comunidad escolar para conocer la ruka y sus historias.',
    foto: imagenes.ruka,
    fotos: [
      { titulo: 'Bienvenida a la ruka', texto: 'El guía nos recibió y nos contó cómo se construye una ruka.', foto: imagenes.ruka },
      { titulo: 'Figuras de madera', texto: 'Miramos las figuras talladas y preguntamos qué representa cada una.', foto: imagenes.ruka },
      { titulo: 'Conversación en el patio', texto: 'De vuelta en la escuela, compartimos lo aprendido con los demás cursos.', foto: imagenes.comunidad },
      { titulo: 'Junto al estero', texto: 'En el camino de regreso paramos a escuchar el agua.', foto: imagenes.estero },
      { titulo: 'Preguntas para Ruca Raqui', texto: 'Escribimos preguntas para la otra escuela sobre sus rukas.', foto: imagenes.comunidad },
      { titulo: 'Despedida', texto: 'Nos despedimos agradeciendo a la familia que nos recibió.', foto: imagenes.ruka },
    ],
  }),
  album({
    escuelaId: 'ruca-raqui', id: 'isla-huapi', fecha: '2026-11-10', titulo: 'Miradas desde Isla Huapi', autoria: 'Equipo de 7.º básico', hojas: 18,
    texto: 'El lago, las aves y la isla vistos por quienes viven en ella.',
    foto: imagenes.islote,
    fotos: [
      { titulo: 'El islote de las aves', texto: 'Cada mañana las aves se juntan sobre este islote.', foto: imagenes.islote },
      { titulo: 'Orilla del lago', texto: 'Desde la orilla se ve la lancha que nos conecta con el continente.', foto: imagenes.muelle },
      { titulo: 'Escribir el paisaje', texto: 'En la sala describimos el lago con nuestras propias palabras.', foto: imagenes.sala },
      { titulo: 'Nubes sobre el agua', texto: 'El cielo cambió varias veces durante la tarde.', foto: imagenes.islote },
      { titulo: 'Camino al muelle', texto: 'Así se ve el muelle desde el camino a la escuela.', foto: imagenes.muelle },
    ],
  }),
  album({
    escuelaId: 'monte-verde', id: 'manana', fecha: '2026-11-08', titulo: 'Una mañana junto al agua', autoria: 'Equipo de 5.º básico', hojas: 27,
    texto: 'Registros de nuestra salida al humedal: lo que vimos, escuchamos y quisimos guardar.',
    foto: imagenes.estero,
    fotos: [
      { titulo: 'Llegada al muelle', texto: 'Empezamos la mañana mirando una foto del lago que nos envió Ruca Raqui.', foto: imagenes.muelle },
      { titulo: 'Observación junto al agua', texto: 'Nos detuvimos a escuchar el estero. Cada grupo anotó tres sonidos y una pregunta para la otra escuela.', foto: imagenes.estero },
      { titulo: 'Conversación junto a la ruka', texto: 'Un vecino nos contó cómo cambió el humedal desde que era niño.', foto: imagenes.ruka },
      { titulo: 'Registro en comunidad', texto: 'Ordenamos lo que anotamos y lo compartimos con apoderados y docentes.', foto: imagenes.comunidad },
      { titulo: 'La isla desde el bote', texto: 'Comparamos nuestro humedal con el islote del Lago Budi.', foto: imagenes.islote },
      { titulo: 'De vuelta en la sala', texto: 'Ruca Raqui nos mostró cómo registran ellos sus salidas.', foto: imagenes.sala },
      { titulo: 'Juncos y totoras', texto: 'Buscamos juncos y totoras en la orilla del estero.', foto: imagenes.estero },
      { titulo: 'El regreso', texto: 'Terminamos la mañana con ganas de volver al agua.', foto: imagenes.muelle },
    ],
  }),
  album({
    escuelaId: 'monte-verde', id: 'salida-comunidad', fecha: '2026-09-18', titulo: 'Salida en comunidad', autoria: 'Equipo de 6.º básico', hojas: 15,
    texto: 'Una jornada compartida con familias y vecinos de Monte Verde.',
    foto: imagenes.comunidad,
    fotos: [
      { titulo: 'Bajo el alero', texto: 'Nos reunimos bajo el alero de la escuela antes de salir.', foto: imagenes.comunidad },
      { titulo: 'Rumbo a la ruka', texto: 'Caminamos juntos hasta la ruka de una familia vecina.', foto: imagenes.ruka },
      { titulo: 'El estero', texto: 'Paramos junto al estero para observar el agua.', foto: imagenes.estero },
      { titulo: 'De regreso', texto: 'Volvimos a la escuela a compartir lo que vimos.', foto: imagenes.comunidad },
    ],
  }),
  album({
    escuelaId: 'ruca-raqui', id: 'escribir-lago', fecha: '2026-08-22', titulo: 'Escribimos el lago en la sala', autoria: 'Equipo de 5.º básico', hojas: 12,
    texto: 'Lo que el lago nos inspira, escrito en la sala de clases.',
    foto: imagenes.sala,
    fotos: [
      { titulo: 'Manos a la obra', texto: 'Cada estudiante escribió un recuerdo del lago.', foto: imagenes.sala },
      { titulo: 'La foto que inspiró', texto: 'Usamos esta foto del islote para empezar a escribir.', foto: imagenes.islote },
      { titulo: 'El muelle en palabras', texto: 'Algunos escribieron sobre el muelle y la lancha.', foto: imagenes.muelle },
      { titulo: 'Leer en voz alta', texto: 'Al final leímos los textos en voz alta al curso.', foto: imagenes.sala },
    ],
  }),
  album({
    escuelaId: 'monte-verde', id: 'sonidos-humedal', fecha: '2026-07-30', titulo: 'Sonidos del humedal', autoria: 'Equipo de 3.º básico', hojas: 9,
    texto: 'Una salida corta para escuchar el agua y las aves del humedal.',
    foto: imagenes.estero,
    fotos: [
      { titulo: 'Silencio para escuchar', texto: 'Cerramos los ojos un minuto para escuchar el estero.', foto: imagenes.estero },
      { titulo: 'Lo que escuchamos', texto: 'De vuelta en la escuela, dibujamos los sonidos.', foto: imagenes.comunidad },
      { titulo: 'Agua entre piedras', texto: 'El agua sonaba distinto entre las piedras.', foto: imagenes.estero },
    ],
  }),
  album({
    escuelaId: 'ruca-raqui', id: 'aves-lago', fecha: '2026-06-12', titulo: 'Aves del Lago Budi', autoria: 'Equipo de 8.º básico', hojas: 20,
    texto: 'Registro de las aves que vimos en el lago durante el otoño.',
    foto: imagenes.islote,
    fotos: [
      { titulo: 'Bandada sobre el islote', texto: 'Contamos más de veinte aves sobre el islote.', foto: imagenes.islote },
      { titulo: 'Desde el muelle', texto: 'Algunas aves se acercaron al muelle.', foto: imagenes.muelle },
      { titulo: 'Fichas de aves', texto: 'En la sala hicimos una ficha de cada ave que vimos.', foto: imagenes.sala },
      { titulo: 'Atardecer en el lago', texto: 'Al final del día las aves volvieron al islote.', foto: imagenes.islote },
    ],
  }),
  album({
    escuelaId: 'monte-verde', id: 'historias-ruka', fecha: '2026-05-08', titulo: 'Historias de la ruka', autoria: 'Equipo de 5.º básico', hojas: 14,
    texto: 'Relatos que nos compartieron en la ruka, contados con imágenes.',
    foto: imagenes.ruka,
    fotos: [
      { titulo: 'Escuchar a los mayores', texto: 'Escuchamos con atención las historias de la comunidad.', foto: imagenes.ruka },
      { titulo: 'Compartir en la escuela', texto: 'Contamos las historias al resto de la escuela.', foto: imagenes.comunidad },
      { titulo: 'El agua en los relatos', texto: 'Muchas historias hablaban del agua y del humedal.', foto: imagenes.estero },
    ],
  }),
];
