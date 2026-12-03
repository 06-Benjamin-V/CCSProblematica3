export type EscuelaId = 'monte-verde' | 'ruca-raqui';
export type TerritorioId = 'vegas-chivilcan' | 'lago-budi';

interface FichaPublica {
  readonly id: string;
  readonly titulo: string;
  readonly etiqueta: string;
  readonly texto: string;
  readonly foto?: string;
}

export interface Escuela extends FichaPublica {
  readonly id: EscuelaId;
  readonly tipo: 'escuelas';
  readonly nombreCorto: string;
  readonly mapaUrl: string;
}

export interface Publicacion extends FichaPublica {
  readonly tipo: 'publicaciones';
  readonly escuelaId: EscuelaId;
  readonly categoria: 'Experiencias' | 'Cultura' | 'Biodiversidad';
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
  readonly foto: string;
}

export interface Especie {
  readonly id: string;
  readonly territorioId: TerritorioId;
  readonly nombreComun: string;
  readonly grupo: 'flora' | 'fauna';
}

export type Contenido = Escuela | Publicacion | Poema | Album;
