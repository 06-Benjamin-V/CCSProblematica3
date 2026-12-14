// Mapa central de enlaces del sitio público.
// Algunas secciones aún no tienen página propia: apuntan de forma temporal a
// la búsqueda o a la ficha de contenido, y basta con cambiarlas aquí.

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

const buscar = (parametros: Record<string, string>) => `/buscar/?${new URLSearchParams(parametros)}`;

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
  territorio: (nombre: string) => buscar({ q: nombre }),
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
      { etiqueta: 'Vegas de Chivilcán', href: rutas.territorio('Vegas de Chivilcán') },
      { etiqueta: 'Lago Budi', href: rutas.territorio('Lago Budi') },
    ],
  },
];
