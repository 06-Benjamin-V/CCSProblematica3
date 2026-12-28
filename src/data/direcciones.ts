import type { ImageMetadata } from 'astro';
import { urlSupabase } from '@/lib/supabase/configuracion';

// En la base, las direcciones de los archivos no dependen del servidor:
//   storage:multimedia/escuelas/…  archivo de Supabase Storage
//   asset:estero-humedal.webp      fotografía de src/assets/fotos
// Así los contenidos sirven igual en local, en producción y tras cada build.
const fotos = new Map(
  Object.entries(import.meta.glob<{ default: ImageMetadata }>('/src/assets/fotos/*.webp', { eager: true }))
    .map(([ruta, modulo]) => [`asset:${ruta.split('/').pop()}`, modulo.default]),
);
const nombres = new Map([...fotos].map(([nombre, foto]) => [foto.src, nombre]));

const PUBLICO = `${urlSupabase}/storage/v1/object/public/`;

/** Imagen lista para `Photo`: local optimizable o dirección completa. */
export function imagenDe(src: string): ImageMetadata | string {
  if (src.startsWith('storage:')) return PUBLICO + src.slice('storage:'.length);
  return fotos.get(src) ?? src;
}

export function direccionDe(src: string): string {
  const imagen = imagenDe(src);
  return typeof imagen === 'string' ? imagen : imagen.src;
}

function haciaBase(src: string): string {
  if (urlSupabase && src.startsWith(PUBLICO)) return `storage:${src.slice(PUBLICO.length)}`;
  return nombres.get(src) ?? src;
}

const CAMPOS = new Set(['src', 'portada', 'subtitulos']);

function recorrer(valor: unknown, cambiar: (src: string) => string, campo?: string): unknown {
  if (typeof valor === 'string') return campo && CAMPOS.has(campo) ? cambiar(valor) : valor;
  if (Array.isArray(valor)) return valor.map(item => recorrer(item, cambiar));
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(Object.entries(valor).map(([clave, item]) => [clave, recorrer(item, cambiar, clave)]));
  }
  return valor;
}

/** Convierte todas las direcciones de un documento para usarlo en el navegador. */
export const abrirDirecciones = <T>(valor: T) => recorrer(valor, direccionDe) as T;
/** Lo inverso, antes de guardar en la base. */
export const guardarDirecciones = <T>(valor: T) => recorrer(valor, haciaBase) as T;
