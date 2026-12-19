import type { TipoContenido } from '@/data/panel/modelos';
import type { EscuelaId } from '@/data/publico/modelos';
import type { NombreIcono } from './components/Icono';

export const escuelas: Record<EscuelaId, { nombre: string; iniciales: string }> = {
  'monte-verde': { nombre: 'Monte Verde', iniciales: 'MV' },
  'ruca-raqui': { nombre: 'Ruca Raqui', iniciales: 'RR' },
};

export const tipos: Record<TipoContenido, { nombre: string; detalle: string; icono: NombreIcono }> = {
  publicacion: { nombre: 'Publicación', detalle: 'Texto, fotos y video', icono: 'documento' },
  album: { nombre: 'Álbum', detalle: 'Fotografías con descripción', icono: 'imagen' },
  poema: { nombre: 'Poema o relato', detalle: 'Con autoría individual, anónima o colectiva', icono: 'libro' },
  ficha: { nombre: 'Ficha de flora y fauna', detalle: 'Nombre, descripción y fuente', icono: 'hoja' },
};

/** «Encargada de contenidos» → «EC». */
export const iniciales = (nombre: string) =>
  nombre.split(/\s+/).filter(palabra => palabra.length > 2).slice(0, 2).map(palabra => palabra[0].toUpperCase()).join('');

export const enMinuscula = (texto: string) => texto.charAt(0).toLowerCase() + texto.slice(1);
