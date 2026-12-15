// Mapa central de enlaces del sitio público: para cambiar una dirección basta
// con cambiarla aquí.

export interface Enlace {
  readonly etiqueta: string;
  readonly href: string;
}

export interface Seccion {
  readonly id: 'inicio' | 'escuelas' | 'publicaciones' | 'galeria' | 'poemas' | 'territorio';
  readonly etiqueta: string;
  /** Sin href, la sección solo agrupa su submenú. */
  readonly href?: string;
  readonly submenu?: readonly Enlace[];
}

export const rutas = {
  inicio: '/',
  escuelas: '/#escuelas',
  buscar: '/buscar/',
  escuela: (id: string) => `/escuelas/${id}/`,
  contenido: (id: string) => `/contenido/${id}/`,
  publicacion: (id: string) => `/publicaciones/${id}/`,
  publicaciones: '/publicaciones/',
  galeria: '/galeria/',
  album: (id: string) => `/galeria/${id}/`,
  /** Galería filtrada por una escuela. */
  galeriaDe: (escuelaId: string) => `/galeria/?${new URLSearchParams({ escuela: escuelaId })}`,
  poemas: '/poemas/',
  poema: (id: string) => `/poemas/${id}/`,
  territorio: (id: string) => `/territorio/${id}/`,
  /** Territorio con la ficha de una especie abierta. */
  especie: (territorioId: string, id: string) => `/territorio/${territorioId}/?${new URLSearchParams({ ficha: id })}`,
} as const;

export const secciones: readonly Seccion[] = [
  { id: 'inicio', etiqueta: 'Inicio', href: rutas.inicio },
  {
    id: 'escuelas',
    etiqueta: 'Escuelas',
    submenu: [
      { etiqueta: 'Monte Verde', href: rutas.escuela('monte-verde') },
      { etiqueta: 'Ruca Raqui', href: rutas.escuela('ruca-raqui') },
    ],
  },
  { id: 'publicaciones', etiqueta: 'Publicaciones', href: rutas.publicaciones },
  { id: 'galeria', etiqueta: 'Galería', href: rutas.galeria },
  { id: 'poemas', etiqueta: 'Poemas', href: rutas.poemas },
  {
    id: 'territorio',
    etiqueta: 'Territorio',
    submenu: [
      { etiqueta: 'Vegas de Chivilcán', href: rutas.territorio('vegas-chivilcan') },
      { etiqueta: 'Lago Budi', href: rutas.territorio('lago-budi') },
    ],
  },
];
