import { nuevoId } from '@/data/panel/documentos';
import type { BloqueEditor } from '@/data/panel/modelos';

export const nombreBloque = (bloque: BloqueEditor) => ({
  texto: bloque.tipo === 'texto' && bloque.formato === 'subtitulo' ? 'subtítulo' : 'párrafo',
  foto: 'fotografía',
  video: 'video',
  audio: 'audio',
  galeria: 'galería de fotografías',
}[bloque.tipo]);

export function copiarBloque(bloque: BloqueEditor): BloqueEditor {
  if (bloque.tipo === 'galeria') {
    const imagenes = bloque.imagenes.map(imagen => ({ ...imagen, id: nuevoId() }));
    const portada = imagenes[bloque.imagenes.findIndex(imagen => imagen.id === bloque.portada)]?.id;
    return { ...bloque, id: nuevoId(), imagenes, portada };
  }
  if (bloque.tipo === 'foto') return { ...bloque, id: nuevoId(), imagen: { ...bloque.imagen, id: nuevoId() } };
  return { ...bloque, id: nuevoId() };
}

export function mover<T>(lista: readonly T[], desde: number, hasta: number): T[] {
  const copia = [...lista];
  const [elemento] = copia.splice(desde, 1);
  copia.splice(hasta, 0, elemento!);
  return copia;
}

export function desplazarAlArrastrar() {
  const barra = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
  const margen = 96;
  const desplazar = (evento: DragEvent) => {
    const arriba = evento.clientY - barra;
    const abajo = innerHeight - evento.clientY;
    if (arriba < margen) scrollBy(0, -Math.ceil((margen - arriba) / 4));
    else if (abajo < margen) scrollBy(0, Math.ceil((margen - abajo) / 4));
  };
  document.addEventListener('dragover', desplazar, true);
  return () => document.removeEventListener('dragover', desplazar, true);
}
