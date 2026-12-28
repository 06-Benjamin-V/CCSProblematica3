import type { BloqueEditor, CreditoImagen, DocumentoEditor, ImagenEditor, MedioEditor, PerfilEscuela, TipoContenido } from '@/data/panel/modelos';
import { imagenDe } from '@/data/direcciones';
import { textoDeHtml, versosDeHtml } from '@/lib/texto-enriquecido';
import type { Album, BloqueArticulo, CategoriaPublicacion, Credito, Escuela, Especie, Foto, Narracion, Poema, Publicacion } from './modelos';

// Del documento que guarda el editor a lo que muestra el sitio.

/** Lo que guardan las columnas `documento` y `publicado`. */
export type Documento = Pick<DocumentoEditor, 'titulo' | 'bajada' | 'datos' | 'narracion' | 'bloques'>;

export interface FilaPublicada {
  readonly codigo: string;
  readonly tipo: TipoContenido;
  readonly fecha_publicacion: string;
  readonly publicado: Documento;
  readonly hojas: number;
}

const foto = ({ src, alt }: { src: string; alt: string }): Foto => ({ src: imagenDe(src), alt });

const licencias: Record<string, string> = {
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/deed.es',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/deed.es',
  'CC BY-NC 4.0': 'https://creativecommons.org/licenses/by-nc/4.0/deed.es',
  'CC0 (dominio público)': 'https://creativecommons.org/publicdomain/zero/1.0/deed.es',
};
const credito = (dato?: CreditoImagen): Credito | undefined => dato && {
  autor: dato.autor,
  fuenteUrl: /^https?:\/\//.test(dato.enlace) ? dato.enlace : '',
  licencia: dato.licencia,
  licenciaUrl: licencias[dato.licencia] ?? '',
};

const parrafos = (texto: string) => texto.split(/\n\s*\n/).map(parrafo => parrafo.trim()).filter(Boolean);
const medio = (dato: MedioEditor): Narracion => {
  const src = imagenDe(dato.src);
  return {
    src: typeof src === 'string' ? src : src.src,
    duracionSegundos: dato.duracionSegundos,
    transcripcion: parrafos(dato.transcripcion),
  };
};

const imagenes = (bloque: BloqueEditor): readonly ImagenEditor[] =>
  (bloque.tipo === 'foto' ? [bloque.imagen] : bloque.tipo === 'galeria' ? bloque.imagenes : []).filter(imagen => imagen.src);

const textos = (bloques: readonly BloqueEditor[]) =>
  bloques.flatMap(bloque => (bloque.tipo === 'texto' && bloque.formato !== 'subtitulo' ? [textoDeHtml(bloque.html)] : [])).filter(Boolean);

/** El comienzo del texto, para las tarjetas de lo que no tiene resumen. */
function extracto(bloques: readonly BloqueEditor[], largo = 160) {
  const texto = textos(bloques)[0] ?? '';
  return texto.length <= largo ? texto : `${texto.slice(0, texto.lastIndexOf(' ', largo))}…`;
}

function articulo(bloque: BloqueEditor): BloqueArticulo[] {
  switch (bloque.tipo) {
    case 'texto': {
      const texto = textoDeHtml(bloque.html);
      if (!texto) return [];
      if (bloque.formato === 'subtitulo') return [{ tipo: 'subtitulo', texto }];
      if (bloque.formato === 'cita') return [{ tipo: 'cita', texto, autor: bloque.autor?.trim() || undefined }];
      return [{ tipo: 'texto', html: bloque.html }];
    }
    case 'foto':
      return bloque.imagen.src
        ? [{ tipo: 'foto', foto: foto(bloque.imagen), tamano: bloque.tamano, pie: bloque.pie.trim() || undefined, credito: credito(bloque.credito) }]
        : [];
    case 'galeria': {
      const fotos = imagenes(bloque).map(foto);
      return fotos.length ? [{ tipo: 'galeria', fotos, columnas: bloque.columnas, credito: credito(bloque.credito) }] : [];
    }
    case 'audio':
      return [{ tipo: 'audio', audio: medio(bloque.medio), titulo: bloque.pie.trim() || bloque.medio.nombre }];
    case 'video': {
      const { portada, subtitulos } = bloque.medio;
      return [{
        tipo: 'video',
        video: { ...medio(bloque.medio), titulo: bloque.pie.trim() || bloque.medio.nombre, portada: portada ? foto({ src: portada, alt: '' }) : undefined, subtitulos },
      }];
    }
  }
}

const dia = (fila: FilaPublicada) => fila.fecha_publicacion.slice(0, 10);
const opcional = (texto: string | undefined) => texto?.trim() || undefined;

export function aPublicacion(fila: FilaPublicada, escuela: Escuela): Publicacion {
  const { titulo, bajada, datos, narracion, bloques } = fila.publicado;
  const principal = bloques.find(bloque => bloque.tipo === 'foto' && bloque.imagen.src);
  const suelta = principal ? undefined : bloques.flatMap(imagenes)[0];
  const texto = bajada.trim() || extracto(bloques);
  const pie = principal?.tipo === 'foto' ? [principal.pie.trim(), principal.credito && `Foto: ${principal.credito.autor} · ${principal.credito.licencia}`] : [];
  return {
    tipo: 'publicaciones',
    id: fila.codigo,
    escuelaId: escuela.id,
    categoria: datos.categoria as CategoriaPublicacion,
    fecha: dia(fila),
    titulo,
    etiqueta: `${escuela.nombreCorto} · ${datos.categoria}`,
    texto,
    // Sin fotografías, la portada de la escuela.
    foto: principal?.tipo === 'foto' ? foto(principal.imagen) : suelta ? foto(suelta) : escuela.portada,
    autoria: opcional(datos.autoria),
    pieFoto: opcional(pie.filter(Boolean).join(' · ')),
    cuerpo: bloques.filter(bloque => bloque !== principal).flatMap(articulo),
    narracion: narracion && medio(narracion),
    hojas: fila.hojas,
  };
}

export function aPoema(fila: FilaPublicada, escuela: Escuela): Poema {
  const { titulo, datos, narracion, bloques } = fila.publicado;
  // «Josefa M. · 6.º básico»: lo que sigue al último punto medio es el curso.
  const partes = datos.autoria.split(' · ').map(parte => parte.trim()).filter(Boolean);
  const curso = partes.length > 1 ? partes.pop() : undefined;
  return {
    tipo: 'poemas',
    id: fila.codigo,
    escuelaId: escuela.id,
    fecha: dia(fila),
    titulo,
    etiqueta: escuela.nombreCorto,
    texto: bloques.flatMap(bloque => (bloque.tipo === 'texto' ? [versosDeHtml(bloque.html)] : [])).filter(Boolean).join('\n\n'),
    autoria: partes.join(' · ') || 'Anónimo',
    curso,
    narracion: narracion && medio(narracion),
    hojas: fila.hojas,
  };
}

export function aAlbum(fila: FilaPublicada, escuela: Escuela): Album {
  const { titulo, bajada, datos, bloques } = fila.publicado;
  const fotos = bloques.flatMap(bloque => imagenes(bloque).map(imagen => {
    const atribucion = imagen.credito ?? ('credito' in bloque ? bloque.credito : undefined);
    return { imagen, atribucion };
  }));
  const elegida = bloques.flatMap(bloque => (bloque.tipo === 'galeria' && bloque.portada ? [bloque.portada] : []))[0];
  const portada = fotos.find(({ imagen }) => imagen.id === elegida) ?? fotos[0];
  return {
    tipo: 'albumes',
    id: fila.codigo,
    escuelaId: escuela.id,
    fecha: dia(fila),
    titulo,
    etiqueta: `${escuela.nombreCorto} · ${fotos.length} ${fotos.length === 1 ? 'fotografía' : 'fotografías'}`,
    texto: bajada.trim(),
    autoria: opcional(datos.autoria),
    foto: portada ? foto(portada.imagen) : escuela.portada,
    fotos: fotos.map(({ imagen, atribucion }, indice) => ({
      titulo: imagen.titulo?.trim() || `Fotografía ${indice + 1}`,
      texto: [imagen.texto?.trim(), atribucion && `Foto: ${atribucion.autor} · ${atribucion.licencia}`].filter(Boolean).join(' '),
      foto: foto(imagen),
    })),
    hojas: fila.hojas,
  };
}

export function aEspecie(fila: FilaPublicada, escuela: Escuela): Especie {
  const { titulo, bajada, datos, narracion, bloques } = fila.publicado;
  const grupo = datos.grupo === 'Fauna' ? 'fauna' : 'flora';
  const principal = bloques.find(bloque => bloque.tipo === 'foto');
  return {
    id: fila.codigo,
    territorioId: escuela.territorioId,
    nombreComun: titulo,
    nombreCientifico: datos.nombreCientifico,
    grupo,
    clase: datos.clase?.trim() || (grupo === 'flora' ? 'Planta' : 'Animal'),
    resumen: bajada.trim() || extracto(bloques, 80),
    descripcion: textos(bloques).join('\n\n'),
    foto: principal?.tipo === 'foto' && principal.imagen.src ? { ...foto(principal.imagen), credito: credito(principal.credito) } : escuela.portada,
    relato: narracion && { ...medio(narracion), titulo: `Relato sobre ${titulo.charAt(0).toLowerCase()}${titulo.slice(1)}` },
    fuente: datos.fuente.replace(/\.$/, ''),
  };
}

export const datosDePerfil = (perfil: PerfilEscuela) => ({
  titulo: perfil.titulo,
  etiqueta: `${perfil.comuna} · ${perfil.territorio}`,
  lugar: `${perfil.comuna} · ${perfil.territorio}`,
  texto: perfil.presentacion,
  presentacion: perfil.presentacion,
  ubicacion: perfil.ubicacion,
  correo: perfil.correo,
  foto: foto(perfil.emblema as { src: string; alt: string }),
  portada: foto(perfil.portada as { src: string; alt: string }),
});
