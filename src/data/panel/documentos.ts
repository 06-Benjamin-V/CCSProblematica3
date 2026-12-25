import { albumes, especies, poemas, publicaciones } from '@/data/publico/mock';
import type { Credito, Foto, Narracion } from '@/data/publico/modelos';
import type { BloqueEditor, ContenidoPanel, CreditoImagen, DatosEditor, DocumentoEditor, ImagenEditor, MedioEditor, TipoContenido } from './modelos';

export const nuevoId = () => crypto.randomUUID();

const escapar = (texto: string) => texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const srcDe = (foto: Foto) => (typeof foto.src === 'string' ? foto.src : foto.src.src);

const imagen = (foto: Foto): ImagenEditor => ({ id: nuevoId(), src: srcDe(foto), alt: foto.alt });
const credito = ({ autor, licencia, fuenteUrl }: Credito): CreditoImagen => ({ autor, licencia, enlace: fuenteUrl });
const medio = (narracion: Narracion, nombre: string): MedioEditor => ({
  src: narracion.src,
  nombre,
  duracionSegundos: narracion.duracionSegundos,
  transcripcion: narracion.transcripcion.join('\n\n'),
});

const parrafo = (texto: string): BloqueEditor => ({ id: nuevoId(), tipo: 'texto', formato: 'parrafo', html: escapar(texto) });
const subtitulo = (texto: string): BloqueEditor => ({ id: nuevoId(), tipo: 'texto', formato: 'subtitulo', html: escapar(texto) });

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

/** Arma el documento de un contenido de ejemplo a partir del catálogo del sitio público. */
export function documentoDeEjemplo(fila: ContenidoPanel): DocumentoEditor {
  const base = { ...documentoNuevo(fila.tipo), id: fila.id, estado: fila.estado, titulo: fila.titulo, guardado: fila.actualizado };

  const articulo = publicaciones.find(item => item.id === fila.id);
  if (fila.tipo === 'publicacion' && articulo) {
    const cuerpo = (articulo.cuerpo ?? [{ tipo: 'parrafo' as const, texto: articulo.texto }]).flatMap((bloque): BloqueEditor[] => {
      switch (bloque.tipo) {
        case 'parrafo': return [parrafo(bloque.texto)];
        case 'texto': return [{ id: nuevoId(), tipo: 'texto', formato: 'parrafo', html: bloque.html }];
        case 'subtitulo': return [subtitulo(bloque.texto)];
        case 'cita': return [{ id: nuevoId(), tipo: 'texto', formato: 'cita', html: escapar(bloque.texto), autor: bloque.autor }];
        case 'video': return [{ id: nuevoId(), tipo: 'video', medio: medio(bloque.video, bloque.video.titulo), pie: bloque.video.titulo }];
        case 'audio': return [{ id: nuevoId(), tipo: 'audio', medio: medio(bloque.audio, bloque.titulo), pie: bloque.titulo }];
        case 'foto': return [{
          id: nuevoId(), tipo: 'foto', imagen: imagen(bloque.foto), pie: bloque.pie ?? '', tamano: bloque.tamano,
          credito: bloque.credito && credito(bloque.credito),
        }];
        case 'galeria': return [{
          id: nuevoId(), tipo: 'galeria', columnas: bloque.columnas, imagenes: bloque.fotos.map(imagen),
          credito: bloque.credito && credito(bloque.credito),
        }];
      }
    });
    const portada: BloqueEditor = { id: nuevoId(), tipo: 'foto', imagen: imagen(articulo.foto), pie: articulo.pieFoto ?? '', tamano: 'mediana' };
    return {
      ...base,
      bajada: articulo.bajada ?? '',
      datos: { ...base.datos, categoria: articulo.categoria, autoria: articulo.autoria ?? '' },
      narracion: articulo.narracion && medio(articulo.narracion, 'Narración de la comunidad'),
      bloques: [...cuerpo.slice(0, 1), portada, ...cuerpo.slice(1)],
    };
  }

  const coleccion = albumes.find(item => item.id === fila.id);
  if (fila.tipo === 'album' && coleccion) {
    const imagenes = coleccion.fotos.map(foto => imagen(foto.foto));
    return {
      ...base,
      bajada: coleccion.texto,
      datos: { ...base.datos, autoria: coleccion.autoria ?? '' },
      bloques: [{ id: nuevoId(), tipo: 'galeria', columnas: 3, imagenes, portada: imagenes[0]?.id }],
    };
  }

  const versos = poemas.find(item => item.id === fila.id);
  if (fila.tipo === 'poema' && versos) {
    return {
      ...base,
      datos: { ...base.datos, autoria: [versos.autoria, versos.curso].filter(Boolean).join(' · ') },
      narracion: versos.narracion && medio(versos.narracion, 'Lectura en voz alta'),
      bloques: versos.texto.split('\n\n').map(estrofa => ({
        id: nuevoId(), tipo: 'texto', formato: 'parrafo', html: estrofa.split('\n').map(escapar).join('<br>'),
      })),
    };
  }

  const especie = especies.find(item => item.id === fila.id) ?? especies.find(item => item.nombreComun === fila.titulo);
  if (fila.tipo === 'ficha' && especie) {
    return {
      ...base,
      titulo: especie.nombreComun,
      datos: {
        ...base.datos,
        grupo: especie.grupo === 'flora' ? 'Flora' : 'Fauna',
        nombreCientifico: especie.nombreCientifico,
        fuente: especie.fuente,
      },
      narracion: especie.relato && medio(especie.relato, especie.relato.titulo),
      bloques: [
        { id: nuevoId(), tipo: 'foto', imagen: imagen(especie.foto), pie: '', tamano: 'completa', credito: especie.foto.credito && credito(especie.foto.credito) },
        subtitulo('Descripción'),
        parrafo(especie.descripcion),
      ],
    };
  }

  return base;
}
