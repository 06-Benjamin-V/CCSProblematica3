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
  /** Duración de la narración en minutos, si la publicación la tiene. */
  readonly narracionMinutos?: number;
}

export interface Poema extends FichaPublica {
  readonly tipo: 'poemas';
  readonly escuelaId: EscuelaId;
}

export interface Album extends FichaPublica {
  readonly tipo: 'albumes';
  readonly escuelaId: EscuelaId;
}

export interface Territorio {
  readonly id: TerritorioId;
  readonly escuelaId: EscuelaId;
  readonly nombre: string;
  readonly paisaje: Foto & { readonly credito: Credito };
}

export interface Especie {
  readonly id: string;
  readonly territorioId: TerritorioId;
  readonly nombreComun: string;
  readonly grupo: 'flora' | 'fauna';
}

export type Contenido = Escuela | Publicacion | Poema | Album;

/** Textos de bienvenida de la portada, editables por los encargados. */
export interface Portada {
  readonly titulo: string;
  readonly presentacion: string;
}
