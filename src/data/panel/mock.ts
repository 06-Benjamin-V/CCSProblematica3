import fotoEstero from '@/assets/fotos/estero-humedal.webp';
import fotoLago from '@/assets/fotos/orilla-lago-budi.webp';
import fotoRuka from '@/assets/fotos/visita-ruka.webp';
import { albumes, comentarios, escuelas, especies, poemas, publicaciones } from '@/data/publico/mock';
import type { EscuelaId, Foto } from '@/data/publico/modelos';
import { rutas } from '@/lib/rutas';
import type { Actividad, Aviso, Borrador, ComentarioPanel, ContenidoPanel, Cuenta, EstadoContenido, Indicadores, PerfilEscuela, TipoContenido, VideoPanel } from './modelos';

// Datos de ejemplo del panel, hasta conectar Supabase. Las fechas se calculan
// desde ahora para que «Hace 1 h» o «Ayer» sigan teniendo sentido.
const MINUTO = 60_000;
const hace = (minutos: number) => new Date(Date.now() - minutos * MINUTO).toISOString();
/** Hace `dias` días, a la hora indicada. */
const dia = (dias: number, hora: number, minuto = 0) => {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() - dias);
  fecha.setHours(hora, minuto, 0, 0);
  return fecha.toISOString();
};

export const cuentas: readonly Cuenta[] = [
  { correo: 'encargada@monteverde.cl', nombre: 'Encargada de contenidos', cargo: 'Encargada', rol: 'encargado', escuelaId: 'monte-verde' },
  { correo: 'encargado@rucaraqui.cl', nombre: 'Encargado de contenidos', cargo: 'Encargado', rol: 'encargado', escuelaId: 'ruca-raqui' },
  { correo: 'admin@trafkintu.cl', nombre: 'Administración', cargo: 'Administración', rol: 'administrador', escuelaId: 'monte-verde' },
];

interface DatosPanel {
  readonly indicadores: Indicadores;
  readonly borradores: readonly Borrador[];
  readonly actividad: readonly Actividad[];
  readonly comentarios: readonly ComentarioPanel[];
  readonly avisos: readonly Aviso[];
}

/** Los comentarios del sitio público que recibió cada escuela en sus publicaciones. */
const publicados = (escuelaId: EscuelaId): ComentarioPanel[] => comentarios.flatMap(comentario => {
  const publicacion = publicaciones.find(item => item.id === comentario.publicacionId);
  return publicacion?.escuelaId === escuelaId ? [{ ...comentario, publicacion: publicacion.titulo, estado: 'publicado' as const }] : [];
});

export const panel: Record<EscuelaId, DatosPanel> = {
  'monte-verde': {
    indicadores: { publicadas: 14, borradores: 3, enRevision: 1, hojasDelMes: 86 },
    borradores: [
      {
        id: 'humedal',
        tipo: 'publicacion',
        titulo: 'Aprender a escuchar el humedal',
        foto: { src: fotoEstero, alt: '' },
        guardado: { en: 'servidor', fecha: hace(2) },
      },
      {
        id: 'visita',
        tipo: 'album',
        titulo: 'Visita a la ruka',
        fotografias: 8,
        foto: { src: fotoRuka, alt: '' },
        guardado: { en: 'equipo', fecha: hace(95) },
      },
    ],
    actividad: [
      { id: 'a1', tipo: 'comentario', escuelaId: 'ruca-raqui', contenido: 'Aprender a escuchar el humedal', fecha: hace(60) },
      { id: 'a2', tipo: 'hojas', cantidad: 12, contenido: 'Agua que guarda memoria', fecha: hace(90) },
      { id: 'a3', tipo: 'publicado', contenido: 'Una mañana junto al agua', fecha: dia(1, 16) },
    ],
    comentarios: [
      {
        id: 'p1',
        publicacionId: 'humedal',
        publicacion: 'Aprender a escuchar el humedal',
        escuelaId: 'ruca-raqui',
        cargo: 'Encargada',
        fecha: hace(120),
        texto: 'Qué i… el que escribió esto.',
        estado: 'pendiente',
      },
      ...publicados('monte-verde'),
    ],
    avisos: [
      { id: 'n1', titulo: 'Comentario por revisar', contenido: 'Aprender a escuchar el humedal', fecha: hace(60), leido: false },
      { id: 'n2', titulo: 'Publicación en revisión', contenido: 'Juncos y totoras del humedal', fecha: dia(1, 17, 20), leido: false },
      { id: 'n3', titulo: 'Álbum publicado', contenido: 'Una mañana junto al agua', fecha: dia(1, 16), leido: true },
      { id: 'n4', titulo: 'Ruca Raqui respondió tu comentario', contenido: 'Voces y memorias del Lago Budi', fecha: dia(3, 11, 30), leido: true },
      { id: 'n5', titulo: 'Recordatorio: borrador sin terminar', contenido: 'Visita a la ruka', fecha: dia(4, 9), leido: true },
    ],
  },
  'ruca-raqui': {
    indicadores: { publicadas: 11, borradores: 1, enRevision: 0, hojasDelMes: 64 },
    borradores: [
      {
        id: 'lago-sala',
        tipo: 'publicacion',
        titulo: 'Palabras que nos enseña el lago',
        foto: { src: fotoLago, alt: '' },
        guardado: { en: 'servidor', fecha: hace(25) },
      },
    ],
    actividad: [
      { id: 'a1', tipo: 'comentario', escuelaId: 'monte-verde', contenido: 'Lo que aprendimos contando cisnes', fecha: hace(130) },
      { id: 'a2', tipo: 'hojas', cantidad: 7, contenido: 'Camino a Isla Huapi', fecha: dia(1, 12) },
    ],
    comentarios: publicados('ruca-raqui'),
    avisos: [
      { id: 'n1', titulo: 'Monte Verde comentó una publicación', contenido: 'Lo que aprendimos contando cisnes', fecha: hace(130), leido: false },
    ],
  },
};

// Contenidos de cada escuela. Los publicados salen del catálogo del sitio
// público, así «Ver en el sitio» abre una página que existe.
const mediodia = (fecha: string) => `${fecha}T12:00:00-03:00`;

interface Fila {
  readonly id: string;
  readonly tipo: TipoContenido;
  readonly titulo: string;
  readonly estado: EstadoContenido;
  readonly autor: string;
  readonly detalle?: string;
  readonly actualizado: string;
  readonly foto?: Foto;
  readonly fotos?: readonly Foto[];
  readonly enlace?: string;
}

const fila = ({ detalle, ...datos }: Fila): ContenidoPanel => ({ ...datos, detalle: detalle ?? `Por ${datos.autor}` });

const publicacion = (id: string, autor: string, actualizado: string, estado: EstadoContenido = 'publicado') => {
  const datos = publicaciones.find(item => item.id === id)!;
  return fila({ id, tipo: 'publicacion', titulo: datos.titulo, estado, autor, actualizado, foto: datos.foto, enlace: rutas.publicacion(id) });
};

const album = (id: string, autor: string, actualizado: string, estado: EstadoContenido = 'publicado') => {
  const datos = albumes.find(item => item.id === id)!;
  return fila({
    id, tipo: 'album', titulo: datos.titulo, estado, autor, actualizado,
    foto: datos.foto, fotos: datos.fotos.map(foto => foto.foto), enlace: rutas.album(id),
  });
};

const poema = (id: string, autor: string, actualizado: string) => {
  const datos = poemas.find(item => item.id === id)!;
  const cargo = autor.split(' ')[0];
  return fila({
    id, tipo: 'poema', titulo: datos.titulo, estado: 'publicado', autor, actualizado,
    detalle: `${datos.autoria} · publicado por ${cargo}`, enlace: rutas.poema(id),
  });
};

const ficha = (id: string, autor: string, actualizado: string, estado: EstadoContenido = 'publicado') => {
  const datos = especies.find(item => item.id === id)!;
  return fila({
    id, tipo: 'ficha', titulo: datos.nombreComun, estado, autor, actualizado,
    detalle: `Ficha de ${datos.grupo}`, enlace: rutas.especie(datos.territorioId, id),
  });
};

const ENCARGADA = 'Encargada de contenidos';
const RESPONSABLE_MV = 'Encargado responsable';
const ENCARGADO = 'Encargado de contenidos';
const RESPONSABLE_RR = 'Encargada responsable';

export const contenidos: Record<EscuelaId, readonly ContenidoPanel[]> = {
  'monte-verde': [
    publicacion('humedal', ENCARGADA, dia(0, 10, 42)),
    album('visita', RESPONSABLE_MV, dia(0, 9, 15), 'borrador'),
    poema('agua', ENCARGADA, mediodia('2026-11-07')),
    fila({ id: 'juncos', tipo: 'publicacion', titulo: 'Juncos y totoras del humedal', estado: 'revision', autor: ENCARGADA, actualizado: mediodia('2026-11-06'), foto: { src: fotoEstero, alt: '' } }),
    fila({ id: 'totora-borrador', tipo: 'ficha', titulo: 'Totora', estado: 'borrador', autor: ENCARGADA, detalle: 'Ficha de flora', actualizado: mediodia('2026-11-04') }),
    album('salida-comunidad', RESPONSABLE_MV, mediodia('2026-10-28'), 'retirado'),
    poema('semilla', ENCARGADA, mediodia('2026-10-27')),
    publicacion('ruka', RESPONSABLE_MV, mediodia('2026-10-25')),
    publicacion('semillas', ENCARGADA, mediodia('2026-10-22')),
    album('manana', ENCARGADA, mediodia('2026-10-20')),
    publicacion('manana-agua', RESPONSABLE_MV, mediodia('2026-10-15')),
    poema('totora', ENCARGADA, mediodia('2026-10-14')),
    ficha('trile-chivilcan', ENCARGADA, mediodia('2026-10-10')),
    ficha('cisne-chivilcan', RESPONSABLE_MV, mediodia('2026-10-08')),
    ficha('coipo-chivilcan', ENCARGADA, mediodia('2026-10-05')),
    poema('lluvia', ENCARGADA, mediodia('2026-09-22')),
    poema('fogon', RESPONSABLE_MV, mediodia('2026-08-28')),
    album('sonidos-humedal', RESPONSABLE_MV, mediodia('2026-07-30')),
  ],
  'ruca-raqui': [
    fila({ id: 'palabras-lago', tipo: 'publicacion', titulo: 'Palabras que nos enseña el lago', estado: 'borrador', autor: ENCARGADO, actualizado: hace(25), foto: { src: fotoLago, alt: '' } }),
    album('lago', ENCARGADO, mediodia('2026-11-20')),
    album('isla-huapi', RESPONSABLE_RR, mediodia('2026-11-10')),
    publicacion('memorias', ENCARGADO, mediodia('2026-11-06')),
    poema('aves', ENCARGADO, mediodia('2026-11-02')),
    publicacion('cisnes', RESPONSABLE_RR, mediodia('2026-10-29')),
    poema('isla', ENCARGADO, mediodia('2026-10-20')),
    ficha('trile-budi', RESPONSABLE_RR, mediodia('2026-10-18'), 'revision'),
    publicacion('lago-sala', ENCARGADO, mediodia('2026-10-15')),
    ficha('cisne-budi', ENCARGADO, mediodia('2026-10-12')),
    ficha('totora-budi', ENCARGADO, mediodia('2026-10-09')),
    poema('sala-lago', RESPONSABLE_RR, mediodia('2026-10-06')),
    poema('cuello-negro', ENCARGADO, mediodia('2026-09-10')),
    album('escribir-lago', ENCARGADO, mediodia('2026-08-22')),
    album('aves-lago', RESPONSABLE_RR, mediodia('2026-06-12')),
  ],
};

export const perfiles = Object.fromEntries(escuelas.map(escuela => {
  const [comuna = '', territorio = ''] = escuela.lugar.split(' · ');
  const perfil: PerfilEscuela = {
    titulo: escuela.titulo,
    comuna,
    territorio,
    enlace: '',
    presentacion: escuela.presentacion,
    ubicacion: escuela.ubicacion,
    correo: escuela.correo,
    emblema: escuela.foto,
    portada: escuela.portada,
  };
  return [escuela.id, perfil];
})) as Record<EscuelaId, PerfilEscuela>;

const videosDe = (escuelaId: EscuelaId): VideoPanel[] => publicaciones
  .filter(publicacion => publicacion.escuelaId === escuelaId)
  .flatMap(publicacion => (publicacion.cuerpo ?? []).flatMap(bloque => (bloque.tipo === 'video'
    ? [{
      id: `${publicacion.id}-video`,
      titulo: bloque.video.titulo,
      duracionSegundos: bloque.video.duracionSegundos,
      visibilidad: 'no-listado' as const,
      estado: 'publicado' as const,
      portada: bloque.video.portada,
      subido: mediodia(publicacion.fecha),
      publicacion: { id: publicacion.id, titulo: publicacion.titulo },
    }]
    : [])));

export const videos: Record<EscuelaId, readonly VideoPanel[]> = {
  'monte-verde': videosDe('monte-verde'),
  'ruca-raqui': videosDe('ruca-raqui'),
};
