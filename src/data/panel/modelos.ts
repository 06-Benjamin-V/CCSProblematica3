import type { EscuelaId, Foto } from '@/data/publico/modelos';

/** Cuenta de un encargado. En la base corresponde a `usuario`, enlazado a Supabase Auth. */
export interface Cuenta {
  readonly correo: string;
  /** Nombre visible, por ejemplo «Encargada de contenidos». */
  readonly nombre: string;
  readonly cargo: 'Encargada' | 'Encargado';
  readonly escuelaId: EscuelaId;
}

export type TipoContenido = 'publicacion' | 'album' | 'poema' | 'ficha';

export interface Indicadores {
  readonly publicadas: number;
  readonly borradores: number;
  readonly enRevision: number;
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
export type EstadoContenido = 'publicado' | 'borrador' | 'revision' | 'retirado';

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
