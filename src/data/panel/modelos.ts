import type { EscuelaId, Foto, TamanoFoto } from '@/data/publico/modelos';

export type Cargo = 'Encargada' | 'Encargado';

/** Cuenta del panel. En la base corresponde a `usuario`, enlazado a Supabase Auth. */
export interface Cuenta {
  readonly correo: string;
  /** Nombre visible, por ejemplo «Encargada de contenidos». */
  readonly nombre: string;
  readonly cargo: Cargo | 'Administración';
  /** El administrador trabaja con cualquier escuela y crea las cuentas de los encargados. */
  readonly rol: 'encargado' | 'administrador';
  /** Escuela a la que pertenece; para el administrador, la que está viendo. */
  readonly escuelaId: EscuelaId;
}

/** Cuenta de un encargado, como la ve el administrador. */
export interface CuentaEncargado extends Cuenta {
  /** Desactivada, no puede ingresar; lo que publicó se conserva. */
  readonly activa: boolean;
}

export interface NuevoEncargado {
  readonly nombre: string;
  readonly correo: string;
  readonly cargo: Cargo;
  readonly escuelaId: EscuelaId;
  readonly contrasena: string;
}

export type TipoContenido = 'publicacion' | 'album' | 'poema' | 'ficha';

export interface Indicadores {
  readonly publicadas: number;
  readonly borradores: number;
  /** Hojas recibidas en el mes en curso. */
  readonly hojasDelMes: number;
}

/** Contenido sin publicar, para «Continúa donde quedaste». */
export interface Borrador {
  readonly id: string;
  readonly tipo: TipoContenido;
  readonly titulo: string;
  /** Cantidad de fotografías, si es un álbum. */
  readonly fotografias?: number;
  readonly foto?: Foto;
  /** Último guardado. Con `equipo`, falta enviarlo al servidor (RNF-09). */
  readonly guardado: { readonly en: 'servidor' | 'equipo'; readonly fecha: string };
}

interface ActividadBase {
  readonly id: string;
  /** Título del contenido en el que ocurrió. */
  readonly contenido: string;
  /** Fecha y hora ISO. */
  readonly fecha: string;
}

export type Actividad =
  | (ActividadBase & { readonly tipo: 'comentario'; readonly escuelaId: EscuelaId })
  | (ActividadBase & { readonly tipo: 'hojas'; readonly cantidad: number })
  | (ActividadBase & { readonly tipo: 'publicado' });

/** Comentario retenido por el filtro de lenguaje, a la espera de una revisión. */
export interface ComentarioPendiente {
  readonly id: string;
  readonly escuelaId: EscuelaId;
  readonly contenido: string;
}

/** Comentario en una publicación de la escuela; los pendientes los retuvo el filtro de lenguaje. */
export interface ComentarioPanel {
  readonly id: string;
  readonly publicacionId: string;
  readonly publicacion: string;
  readonly escuelaId: EscuelaId;
  readonly autor?: string;
  readonly cargo: string;
  /** Fecha y hora ISO. */
  readonly fecha: string;
  readonly texto: string;
  readonly estado: 'publicado' | 'pendiente';
  readonly respondeA?: string;
  readonly edicionPedida?: boolean;
}

export interface Aviso {
  readonly id: string;
  readonly titulo: string;
  readonly contenido: string;
  /** Fecha y hora ISO. */
  readonly fecha: string;
  readonly leido: boolean;
}

/** Datos de «Configuración» que el encargado puede cambiar. */
export interface Ajustes {
  readonly nombre: string;
  readonly avisarComentarios: boolean;
  readonly avisarPublicaciones: boolean;
}

/** Estado editorial de un contenido (RF-11). */
export type EstadoContenido = 'publicado' | 'borrador' | 'retirado';

/** Fila de «Contenidos»: cualquier publicación, álbum, poema o ficha de la escuela. */
export interface ContenidoPanel {
  readonly id: string;
  readonly tipo: TipoContenido;
  readonly titulo: string;
  readonly estado: EstadoContenido;
  /** Encargado que lo creó; se usa en el filtro «Autor». */
  readonly autor: string;
  /** Segunda línea de la fila, por ejemplo «Autoría colectiva · publicado por Encargada». */
  readonly detalle: string;
  /** Última modificación, fecha y hora ISO. */
  readonly actualizado: string;
  readonly foto?: Foto;
  /** Fotografías de un álbum, para la vista rápida. */
  readonly fotos?: readonly Foto[];
  /** Dirección en el sitio público, si se puede ver ahí. */
  readonly enlace?: string;
}

/** Atribución de una imagen que no es de elaboración propia. */
export interface CreditoImagen {
  readonly autor: string;
  readonly licencia: string;
  readonly enlace: string;
}

export interface ImagenEditor {
  readonly id: string;
  readonly src: string;
  /** Obligatorio para publicar. */
  readonly alt: string;
  /** En un álbum, lo que la comunidad cuenta de la fotografía. */
  readonly titulo?: string;
  readonly texto?: string;
  /** Si esta imagen tiene otra autoría que el resto de la galería. */
  readonly credito?: CreditoImagen;
}

/** Archivo de audio o video subido desde el editor. */
export interface MedioEditor {
  readonly src: string;
  readonly nombre: string;
  readonly duracionSegundos: number;
  readonly transcripcion: string;
  /** Solo en videos: imagen y subtítulos (WebVTT). */
  readonly portada?: string;
  readonly subtitulos?: string;
}

export type FormatoTexto = 'parrafo' | 'subtitulo' | 'cita';

export type BloqueEditor =
  | { readonly id: string; readonly tipo: 'texto'; readonly formato: FormatoTexto; readonly html: string; readonly autor?: string }
  | { readonly id: string; readonly tipo: 'foto'; readonly imagen: ImagenEditor; readonly pie: string; readonly tamano: TamanoFoto; readonly credito?: CreditoImagen }
  | { readonly id: string; readonly tipo: 'video'; readonly medio: MedioEditor; readonly pie: string }
  | { readonly id: string; readonly tipo: 'audio'; readonly medio: MedioEditor; readonly pie: string }
  | { readonly id: string; readonly tipo: 'galeria'; readonly columnas: 2 | 3 | 4; readonly imagenes: readonly ImagenEditor[]; readonly portada?: string; readonly credito?: CreditoImagen };

export type TipoBloque = BloqueEditor['tipo'];

/** Campos de la columna lateral; cada tipo usa los suyos. */
export interface DatosEditor {
  readonly categoria: string;
  readonly autoria: string;
  /** Fecha de publicación (AAAA-MM-DD); vacía, se usa el día en que se publica. */
  readonly fecha: string;
  /** Poema o relato. */
  readonly formato: string;
  /** Flora o fauna. */
  readonly grupo: string;
  readonly nombreCientifico: string;
  /** Tipo de ser vivo, por ejemplo «Ave». */
  readonly clase?: string;
  readonly fuente: string;
}

/** Contenido abierto en el editor. Se guarda solo mientras se escribe. */
export interface DocumentoEditor {
  readonly id: string;
  readonly tipo: TipoContenido;
  readonly estado: EstadoContenido;
  readonly titulo: string;
  /** Resumen breve o presentación, según el tipo. */
  readonly bajada: string;
  readonly datos: DatosEditor;
  readonly narracion?: MedioEditor;
  readonly bloques: readonly BloqueEditor[];
  /** Último guardado, fecha y hora ISO. */
  readonly guardado: string;
  /** Fecha de modificación en el servidor, para no pisar cambios de otra persona. Sin ella, es nuevo. */
  readonly version?: string;
}

/** Datos del perfil público de la escuela que edita el encargado (RF-13). */
export interface PerfilEscuela {
  readonly titulo: string;
  readonly comuna: string;
  readonly territorio: string;
  readonly enlace: string;
  readonly presentacion: string;
  readonly ubicacion: string;
  readonly correo: string;
  readonly emblema: Foto;
  readonly portada: Foto;
  readonly creditoPortada?: CreditoImagen;
}

export type VisibilidadVideo = 'publico' | 'no-listado';

/** Video del canal de YouTube de la plataforma, subido desde el editor. */
export interface VideoPanel {
  readonly id: string;
  readonly titulo: string;
  readonly duracionSegundos: number;
  readonly visibilidad: VisibilidadVideo;
  readonly estado: EstadoContenido;
  readonly portada: Foto;
  /** Fecha y hora ISO. */
  readonly subido: string;
  /** Publicación que lo muestra. */
  readonly publicacion?: { readonly id: string; readonly titulo: string };
  /** Dirección en YouTube; falta mientras el video no se sube al canal. */
  readonly youtube?: string;
}

/** Fotos que un encargado envía desde el teléfono para sumarlas a un álbum. */
export interface EnvioFotos {
  readonly albumId: string;
  readonly fotos: readonly ImagenEditor[];
  readonly credito?: CreditoImagen;
}
