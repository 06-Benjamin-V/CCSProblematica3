import type { EscuelaId } from '@/data/publico/modelos';
import { normalizar } from './listado';

export interface ResultadoBusqueda {
  readonly grupo: 'Publicaciones' | 'Poemas' | 'Territorio y galería' | 'Escuelas';
  readonly icono: 'documento' | 'libro' | 'hoja' | 'imagen' | 'ubicacion';
  readonly titulo: string;
  readonly meta: string;
  readonly escuelaId: EscuelaId;
  readonly href: string;
  /** Texto adicional en el que también se busca. */
  readonly texto: string;
}

/** Coincidencias con todas las palabras; primero las que las tienen en el título. */
export function buscar(indice: readonly ResultadoBusqueda[], consulta: string) {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (!palabras.length) return [];
  const contiene = (texto: string) => {
    const normalizado = normalizar(texto);
    return palabras.every(palabra => normalizado.includes(palabra));
  };
  return indice
    .filter(item => contiene(`${item.titulo} ${item.meta} ${item.texto}`))
    .map(item => ({ item, enTitulo: contiene(item.titulo) }))
    .sort((a, b) => Number(b.enTitulo) - Number(a.enTitulo))
    .map(({ item }) => item);
}
