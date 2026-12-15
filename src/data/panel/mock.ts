import fotoEstero from '@/assets/fotos/estero-humedal.webp';
import fotoLago from '@/assets/fotos/orilla-lago-budi.webp';
import fotoRuka from '@/assets/fotos/visita-ruka.webp';
import type { EscuelaId } from '@/data/publico/modelos';
import type { Actividad, Aviso, Borrador, ComentarioPendiente, Cuenta, Indicadores } from './modelos';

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
  { correo: 'encargada@monteverde.cl', nombre: 'Encargada de contenidos', cargo: 'Encargada', escuelaId: 'monte-verde' },
  { correo: 'encargado@rucaraqui.cl', nombre: 'Encargado de contenidos', cargo: 'Encargado', escuelaId: 'ruca-raqui' },
];

interface DatosPanel {
  readonly indicadores: Indicadores;
  readonly borradores: readonly Borrador[];
  readonly actividad: readonly Actividad[];
  readonly pendientes: readonly ComentarioPendiente[];
  readonly avisos: readonly Aviso[];
}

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
    pendientes: [{ id: 'c1', escuelaId: 'ruca-raqui', contenido: 'Aprender a escuchar el humedal' }],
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
    pendientes: [],
    avisos: [
      { id: 'n1', titulo: 'Monte Verde comentó una publicación', contenido: 'Lo que aprendimos contando cisnes', fecha: hace(130), leido: false },
    ],
  },
};
