import type { SupabaseClient } from '@supabase/supabase-js';
import { imagenDe } from '@/data/direcciones';
import type { PerfilEscuela, TipoContenido } from '@/data/panel/modelos';
import { pedir, pedirTodo } from '@/lib/supabase/consulta';
import { aAlbum, aEspecie, aPoema, aPublicacion, datosDePerfil, type Documento, type FilaPublicada } from './conversion';
import type { Album, Comentario, Escuela, EscuelaId, Especie, Foto, Poema, Publicacion, Territorio, TerritorioId } from './modelos';

// Lecturas de lo publicado. Las usan el build del sitio y el perfil del panel.

export interface Publicado {
  readonly escuelas: readonly Escuela[];
  readonly publicaciones: readonly Publicacion[];
  readonly poemas: readonly Poema[];
  readonly albumes: readonly Album[];
  readonly especies: readonly Especie[];
}

interface Total { readonly total: number }

export async function leerPublicado(cliente: SupabaseClient): Promise<Publicado> {
  const [filasEscuelas, territorios, encargados, hojas, filas] = await Promise.all([
    pedir<{ id_escuela: number; codigo: EscuelaId; nombre_corto: string; mapa_url: string; perfil: PerfilEscuela }[]>(
      cliente.from('escuela').select('id_escuela, codigo, nombre_corto, mapa_url, perfil').not('codigo', 'is', null).order('codigo')),
    pedir<{ codigo: TerritorioId; escuela_id_escuela: number }[]>(
      cliente.from('territorio').select('codigo, escuela_id_escuela').not('codigo', 'is', null)),
    pedir<(Total & { escuela: string })[]>(cliente.rpc('contar_encargados')),
    pedirTodo<Total & { codigo: string }>((desde, hasta) => cliente.rpc('contar_hojas').order('codigo').range(desde, hasta)),
    pedirTodo<{ codigo: string; tipo: TipoContenido; escuela_id_escuela: number; publicado: Documento; fecha_publicacion: string }>((desde, hasta) =>
      cliente.from('publicacion').select('codigo, tipo, escuela_id_escuela, publicado, fecha_publicacion').eq('estado', 'publicado')
        .order('fecha_publicacion', { ascending: false }).order('id_publicacion', { ascending: false }).range(desde, hasta)),
  ]);

  const totalHojas = new Map(hojas.map(({ codigo, total }) => [codigo, total]));
  const bases = new Map(filasEscuelas.map(fila => [fila.id_escuela, {
    tipo: 'escuelas' as const,
    id: fila.codigo,
    nombreCorto: fila.nombre_corto,
    territorioId: territorios.find(territorio => territorio.escuela_id_escuela === fila.id_escuela)!.codigo,
    mapaUrl: fila.mapa_url,
    encargados: encargados.find(({ escuela }) => escuela === fila.codigo)?.total ?? 0,
    totales: { publicaciones: 0, fotografias: 0, poemas: 0 },
    ...datosDePerfil(fila.perfil),
  } satisfies Escuela]));

  const convertir = <T>(tipo: TipoContenido, conversion: (fila: FilaPublicada, escuela: Escuela) => T) => filas.flatMap(fila => {
    const escuela = bases.get(fila.escuela_id_escuela);
    return fila.tipo === tipo && escuela ? [conversion({ ...fila, hojas: totalHojas.get(fila.codigo) ?? 0 }, escuela)] : [];
  });
  const publicaciones = convertir('publicacion', aPublicacion);
  const poemas = convertir('poema', aPoema);
  const albumes = convertir('album', aAlbum);
  const deEscuela = (id: EscuelaId) => (item: { readonly escuelaId: EscuelaId }) => item.escuelaId === id;

  return {
    publicaciones,
    poemas,
    albumes,
    especies: convertir('ficha', aEspecie),
    escuelas: [...bases.values()].map(escuela => ({
      ...escuela,
      totales: {
        publicaciones: publicaciones.filter(deEscuela(escuela.id)).length,
        fotografias: albumes.filter(deEscuela(escuela.id)).reduce((total, album) => total + album.fotos.length, 0),
        poemas: poemas.filter(deEscuela(escuela.id)).length,
      },
    })),
  };
}

type FichaTerritorio = Omit<Territorio, 'id' | 'escuelaId'>;

export async function leerTerritorios(cliente: SupabaseClient): Promise<readonly Territorio[]> {
  const filas = await pedir<{ codigo: TerritorioId; ficha: FichaTerritorio; escuela: { codigo: EscuelaId } }[]>(
    cliente.from('territorio').select('codigo, ficha, escuela(codigo)').not('codigo', 'is', null).order('codigo')
      .overrideTypes<{ codigo: TerritorioId; ficha: FichaTerritorio; escuela: { codigo: EscuelaId } }[], { merge: false }>());
  const local = <T extends Foto>(foto: T): T => ({ ...foto, src: imagenDe(foto.src as string) });
  return filas.map(({ codigo, ficha, escuela }) => ({
    ...ficha,
    id: codigo,
    escuelaId: escuela.codigo,
    portada: local(ficha.portada),
    paisaje: local(ficha.paisaje),
  }));
}

interface FilaComentario {
  readonly id: number;
  readonly publicacion: string;
  readonly escuela: EscuelaId;
  readonly autor: string | null;
  readonly cargo: string;
  readonly fecha: string;
  readonly texto: string;
  readonly responde_a: number | null;
}

/** Del más antiguo al más reciente. */
export async function leerComentarios(cliente: SupabaseClient): Promise<readonly Comentario[]> {
  const filas = await pedirTodo<FilaComentario>((desde, hasta) => cliente.rpc('comentarios_publicos').range(desde, hasta));
  return filas.map(fila => ({
    id: String(fila.id),
    publicacionId: fila.publicacion,
    escuelaId: fila.escuela,
    autor: fila.autor ?? undefined,
    cargo: fila.cargo,
    fecha: fila.fecha,
    texto: fila.texto,
    respondeA: fila.responde_a === null ? undefined : String(fila.responde_a),
  }));
}
