import type { BloqueEditor, DatosEditor, DocumentoEditor, TipoContenido } from './modelos';

export const nuevoId = () => crypto.randomUUID();

const parrafo = (texto: string): BloqueEditor => ({ id: nuevoId(), tipo: 'texto', formato: 'parrafo', html: texto });
const subtitulo = (texto: string): BloqueEditor => ({ id: nuevoId(), tipo: 'texto', formato: 'subtitulo', html: texto });

const fotoPrincipal = (): BloqueEditor => ({ id: nuevoId(), tipo: 'foto', imagen: { id: nuevoId(), src: '', alt: '' }, pie: '', tamano: 'completa' });

export function ajustarBloques(documento: DocumentoEditor): DocumentoEditor {
  if (documento.tipo !== 'poema' && documento.tipo !== 'ficha') return documento;
  const textos = documento.bloques.filter(bloque => bloque.tipo === 'texto');
  if (documento.tipo === 'poema') return { ...documento, bloques: textos };
  const foto = documento.bloques.find(bloque => bloque.tipo === 'foto') ?? fotoPrincipal();
  return { ...documento, bloques: [foto, ...textos] };
}

const datosVacios: DatosEditor = { categoria: '', autoria: '', fecha: '', formato: '', grupo: '', nombreCientifico: '', fuente: '' };

export function documentoNuevo(tipo: TipoContenido): DocumentoEditor {
  const bloques: Record<TipoContenido, BloqueEditor[]> = {
    publicacion: [],
    album: [{ id: nuevoId(), tipo: 'galeria', columnas: 3, imagenes: [] }],
    poema: [],
    ficha: [fotoPrincipal(), subtitulo('Descripción'), parrafo(''), subtitulo('Dónde se encuentra'), parrafo('')],
  };
  const datos: Record<TipoContenido, Partial<DatosEditor>> = {
    publicacion: { categoria: 'Experiencias' },
    album: { categoria: 'Experiencias' },
    poema: { formato: 'Poema' },
    ficha: { grupo: 'Flora' },
  };
  return {
    id: nuevoId(),
    tipo,
    estado: 'borrador',
    titulo: '',
    bajada: '',
    datos: { ...datosVacios, ...datos[tipo] },
    bloques: bloques[tipo],
    guardado: new Date().toISOString(),
  };
}
