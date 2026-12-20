import type { BloqueEditor, DocumentoEditor } from '@/data/panel/modelos';

export interface Requisito {
  readonly texto: string;
  readonly listo: boolean;
  readonly opcional?: boolean;
}

export const imagenesDe = (bloques: readonly BloqueEditor[]) =>
  bloques.flatMap(bloque => (bloque.tipo === 'foto' ? [bloque.imagen].filter(imagen => imagen.src) : bloque.tipo === 'galeria' ? bloque.imagenes : []));

function textoAlternativo(documento: DocumentoEditor): Requisito {
  const faltan = imagenesDe(documento.bloques).filter(imagen => !imagen.alt.trim()).length;
  if (faltan === 0) return { texto: 'Texto alternativo en las fotografías', listo: true };
  return { texto: `Falta texto alternativo en ${faltan === 1 ? '1 fotografía' : `${faltan} fotografías`}`, listo: false };
}

/** Lo que se revisa en «Antes de publicar»; un requisito no opcional sin cumplir impide publicar. */
export function revisar(documento: DocumentoEditor): readonly Requisito[] {
  const { titulo, datos, bloques, narracion } = documento;
  const conTitulo = Boolean(titulo.trim());
  switch (documento.tipo) {
    case 'publicacion': return [
      { texto: conTitulo ? 'Título escrito' : 'Falta el título', listo: conTitulo },
      datos.autoria.trim() ? { texto: 'Categoría y autoría pública', listo: true } : { texto: 'Falta la autoría pública', listo: false },
      textoAlternativo(documento),
    ];
    case 'album': {
      const galeria = bloques.find(bloque => bloque.tipo === 'galeria');
      const conPortada = Boolean(galeria?.imagenes.some(imagen => imagen.id === galeria.portada));
      return [
        { texto: conTitulo ? 'Título escrito' : 'Falta el título', listo: conTitulo },
        { texto: conPortada ? 'Portada elegida' : 'Falta elegir la portada', listo: conPortada },
        textoAlternativo(documento),
      ];
    }
    case 'poema': return [
      { texto: conTitulo ? 'Título escrito' : 'Falta el título', listo: conTitulo },
      datos.autoria.trim() ? { texto: 'Formato y autoría', listo: true } : { texto: 'Falta la autoría', listo: false },
      { texto: 'Lectura en audio (opcional)', listo: Boolean(narracion) || bloques.some(bloque => bloque.tipo === 'audio'), opcional: true },
    ];
    case 'ficha': {
      const conFoto = bloques.some(bloque => bloque.tipo === 'foto' && bloque.imagen.src);
      return [
        { texto: conTitulo ? 'Nombre común escrito' : 'Falta el nombre común', listo: conTitulo },
        { texto: conFoto ? 'Fotografía principal' : 'Falta la fotografía principal', listo: conFoto },
        { texto: datos.fuente.trim() ? 'Fuente de la información' : 'Falta la fuente de la información', listo: Boolean(datos.fuente.trim()) },
      ];
    }
  }
}

export const listoParaPublicar = (documento: DocumentoEditor) =>
  revisar(documento).every(requisito => requisito.listo || requisito.opcional);
