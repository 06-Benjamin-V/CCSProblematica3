// Mapa central de enlaces del sitio público y del panel: para cambiar una dirección basta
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
  indiceBusqueda: '/busqueda.json',
  escuela: (id: string) => `/escuelas/${id}/`,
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
  /** Ingreso de encargados; `accesoDesde` recuerda la página a la que volver. */
  acceso: '/acceso/',
  accesoDesde: (ruta: string) => `/acceso/?${new URLSearchParams({ volver: ruta })}`,
  /** Adonde lleva el correo de recuperación. */
  nuevaContrasena: '/acceso/nueva-contrasena/',
  panel: {
    resumen: '/panel/',
    contenidos: '/panel/contenidos/',
    comentarios: '/panel/comentarios/',
    videos: '/panel/videos/',
    perfil: '/panel/perfil/',
    avisos: '/panel/avisos/',
    subirFotos: '/panel/subir-fotos/',
    /** Cuentas de los encargados; solo para el administrador. */
    encargados: '/panel/encargados/',
    /** Editor con un contenido nuevo de ese tipo. */
    crear: (tipo: string) => `/panel/editor/?${new URLSearchParams({ tipo })}`,
    editar: (tipo: string, id: string) => `/panel/editor/?${new URLSearchParams({ tipo, id })}`,
  },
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
