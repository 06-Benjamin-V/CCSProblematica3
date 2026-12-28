import type { ImageMetadata } from 'astro';

export type EscuelaId = 'monte-verde' | 'ruca-raqui';
export type TerritorioId = 'vegas-chivilcan' | 'lago-budi';

/** Imagen local optimizada por Astro o URL remota (por ejemplo, Supabase Storage). */
export interface Foto {
  readonly src: ImageMetadata | string;
  readonly alt: string;
}

/** Atribución de una imagen que no es de elaboración propia. */
export interface Credito {
  readonly autor: string;
  /** Vacía si no hay una dirección que enlazar, como en la licencia. */
  readonly fuenteUrl: string;
  readonly licencia: string;
  readonly licenciaUrl: string;
}

interface FichaPublica {
  readonly id: string;
  readonly titulo: string;
  readonly etiqueta: string;
  readonly texto: string;
  readonly foto?: Foto;
}

export interface Escuela extends FichaPublica {
  readonly id: EscuelaId;
  readonly tipo: 'escuelas';
  readonly nombreCorto: string;
  /** Comuna y territorio, por ejemplo «Temuco · Humedal Vegas de Chivilcán». */
  readonly lugar: string;
  readonly territorioId: TerritorioId;
  readonly mapaUrl: string;
  readonly foto: Foto;
  /** Fotografía de fondo de la portada de la escuela. */
  readonly portada: Foto;
  /** Presentación breve que escribe la propia escuela. */
  readonly presentacion: string;
  /** Comuna y región, por ejemplo «Temuco, Región de La Araucanía». */
  readonly ubicacion: string;
  readonly correo: string;
  /** Cantidad de encargados que publican en nombre de la escuela. */
  readonly encargados: number;
  readonly totales: {
    readonly publicaciones: number;
    readonly fotografias: number;
    readonly poemas: number;
  };
}

export const categoriasPublicacion = ['Experiencias', 'Cultura', 'Biodiversidad', 'Huerta', 'Salidas'] as const;
export type CategoriaPublicacion = (typeof categoriasPublicacion)[number];

export interface Publicacion extends FichaPublica {
  readonly tipo: 'publicaciones';
  readonly escuelaId: EscuelaId;
  readonly categoria: CategoriaPublicacion;
  /** Fecha de publicación en formato ISO (AAAA-MM-DD). */
  readonly fecha: string;
  readonly foto: Foto;
  /** Frase bajo el título del artículo; por defecto, `texto`. */
  readonly bajada?: string;
  /** Curso o equipo que escribió, por ejemplo «Equipo de 5.º básico». */
  readonly autoria?: string;
  /** Pie de la fotografía principal. */
  readonly pieFoto?: string;
  /** Cuerpo del artículo; sin él, se muestra `texto` como único párrafo. */
  readonly cuerpo?: readonly BloqueArticulo[];
  /** Narración grabada por la comunidad, si la publicación la tiene. */
  readonly narracion?: Narracion;
  /** Hojas (reacciones anónimas) recibidas. */
  readonly hojas: number;
}

export type BloqueArticulo =
  | { readonly tipo: 'parrafo'; readonly texto: string }
  | { readonly tipo: 'texto'; readonly html: string }
  | { readonly tipo: 'subtitulo'; readonly texto: string }
  | { readonly tipo: 'cita'; readonly texto: string; readonly autor?: string }
  | { readonly tipo: 'video'; readonly video: Video }
  | { readonly tipo: 'foto'; readonly foto: Foto; readonly tamano: TamanoFoto; readonly pie?: string; readonly credito?: Credito }
  | { readonly tipo: 'galeria'; readonly fotos: readonly Foto[]; readonly columnas: 2 | 3 | 4; readonly credito?: Credito }
  | { readonly tipo: 'audio'; readonly audio: Narracion; readonly titulo: string };

export type TamanoFoto = 'pequena' | 'mediana' | 'grande' | 'completa';

/** Archivo de audio o video con su duración, para mostrarla antes de cargarlo. */
interface Medio {
  readonly src: string;
  readonly duracionSegundos: number;
  /** Párrafos de la transcripción. */
  readonly transcripcion: readonly string[];
}

export type Narracion = Medio;

export interface Video extends Medio {
  readonly titulo: string;
  readonly portada?: Foto;
  /** Subtítulos en español (WebVTT). */
  readonly subtitulos?: string;
}

/** Comentario de un encargado; las respuestas cuelgan del comentario original. */
export interface Comentario {
  readonly id: string;
  readonly publicacionId: string;
  readonly escuelaId: EscuelaId;
  readonly autor?: string;
  /** Cargo de quien comenta, por ejemplo «Encargada». */
  readonly cargo: string;
  /** Fecha y hora ISO. */
  readonly fecha: string;
  readonly texto: string;
  /** Id del comentario al que responde. */
  readonly respondeA?: string;
}

/** Poema o relato breve. `texto` lleva el poema completo: un verso por línea y las estrofas separadas por una línea en blanco. */
export interface Poema extends FichaPublica {
  readonly tipo: 'poemas';
  readonly escuelaId: EscuelaId;
  /** Fecha de publicación en formato ISO (AAAA-MM-DD). */
  readonly fecha: string;
  /** Quién lo escribió, por ejemplo «Josefa M.», «Autoría colectiva» o «Anónimo». */
  readonly autoria: string;
  /** Curso, por ejemplo «6.º básico»; sin él, el poema es de la comunidad escolar. */
  readonly curso?: string;
  /** El poema leído en voz de la comunidad. */
  readonly narracion?: Narracion;
  /** Hojas (reacciones anónimas) recibidas. */
  readonly hojas: number;
}

/** Fotografía de un álbum: el `alt` de la foto es la descripción que se puede escuchar. */
export interface FotoAlbum {
  readonly titulo: string;
  /** Lo que la comunidad cuenta de la fotografía. */
  readonly texto: string;
  readonly foto: Foto;
}

export interface Album extends FichaPublica {
  readonly tipo: 'albumes';
  readonly escuelaId: EscuelaId;
  /** Fecha del álbum en formato ISO (AAAA-MM-DD). */
  readonly fecha: string;
  /** Curso o equipo que tomó las fotografías. */
  readonly autoria?: string;
  /** Portada del álbum. */
  readonly foto: Foto;
  readonly fotos: readonly FotoAlbum[];
  /** Hojas (reacciones anónimas) recibidas. */
  readonly hojas: number;
}

/** Relato de una pestaña del territorio (entorno, historia, cultura, espiritualidad). */
export interface RelatoTerritorio {
  /** Nombre de la pestaña, por ejemplo «Historia». */
  readonly tema: string;
  readonly titulo: string;
  readonly parrafos: readonly string[];
  /** El relato en voz de la comunidad. */
  readonly narracion?: Narracion;
}

export interface Territorio {
  readonly id: TerritorioId;
  readonly escuelaId: EscuelaId;
  readonly nombre: string;
  /** Nombre completo, por ejemplo «Humedal Vegas de Chivilcán». */
  readonly titulo: string;
  readonly bajada: string;
  /** Comuna y región. */
  readonly ubicacion: string;
  /** Cómo se nombra el lugar en los textos: «el humedal», «el lago». */
  readonly entorno: 'humedal' | 'lago';
  /** Fotografía propia de la escuela para la portada del territorio. */
  readonly portada: Foto;
  readonly paisaje: Foto & { readonly credito: Credito };
  /** El primero es el relato del entorno; le siguen historia, cultura y espiritualidad. */
  readonly relatos: readonly RelatoTerritorio[];
}

/** Ficha de flora y fauna (RF-19). */
export interface Especie {
  readonly id: string;
  readonly territorioId: TerritorioId;
  readonly nombreComun: string;
  readonly nombreCientifico: string;
  readonly grupo: 'flora' | 'fauna';
  /** Tipo visible en la ficha, por ejemplo «Planta», «Ave» o «Mamífero». */
  readonly clase: string;
  /** Una frase para la tarjeta. */
  readonly resumen: string;
  readonly descripcion: string;
  readonly foto: Foto & { readonly credito?: Credito };
  /** Relato grabado por la comunidad sobre la especie. */
  readonly relato?: Narracion & { readonly titulo: string };
  /** De dónde viene la información, por ejemplo «observación de la comunidad escolar, noviembre 2026». */
  readonly fuente: string;
}

/** Textos de bienvenida de la portada, editables por los encargados. */
export interface Portada {
  readonly titulo: string;
  readonly presentacion: string;
}
