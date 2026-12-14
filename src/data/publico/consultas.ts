import { albumes, comentarios, escuelas, especies, poemas, portada, publicaciones, territorios } from './mock';
import type { Album, Comentario, Contenido, Poema, Escuela, EscuelaId, Especie, Portada, Publicacion, Territorio, TerritorioId } from './modelos';

// Las consultas son asíncronas para que reemplazar los datos de ejemplo por
// Supabase no obligue a cambiar las páginas que las usan.

const contenidos: readonly Contenido[] = [...escuelas, ...publicaciones, ...poemas, ...albumes];

const porFechaDescendente = (a: Publicacion, b: Publicacion) => b.fecha.localeCompare(a.fecha);

export async function obtenerPortada(): Promise<Portada> {
  return portada;
}

export async function listarContenidos(): Promise<readonly Contenido[]> {
  return contenidos;
}

export async function listarEscuelas(): Promise<readonly Escuela[]> {
  return escuelas;
}

export async function obtenerEscuela(id: EscuelaId): Promise<Escuela | undefined> {
  return escuelas.find(item => item.id === id);
}

/** Publicaciones más recientes primero; opcionalmente de una sola escuela. */
export async function listarPublicaciones(
  { escuelaId, limite }: { escuelaId?: EscuelaId; limite?: number } = {},
): Promise<readonly Publicacion[]> {
  const lista = publicaciones
    .filter(item => !escuelaId || item.escuelaId === escuelaId)
    .toSorted(porFechaDescendente);
  return limite === undefined ? lista : lista.slice(0, limite);
}

/** Comentarios de una publicación, del más antiguo al más reciente. */
export async function listarComentarios(publicacionId: string): Promise<readonly Comentario[]> {
  return comentarios
    .filter(item => item.publicacionId === publicacionId)
    .toSorted((a, b) => a.fecha.localeCompare(b.fecha));
}

/** Poemas del más reciente al más antiguo; opcionalmente de una sola escuela. */
export async function listarPoemas({ escuelaId }: { escuelaId?: EscuelaId } = {}): Promise<readonly Poema[]> {
  return poemas
    .filter(item => !escuelaId || item.escuelaId === escuelaId)
    .toSorted((a, b) => b.fecha.localeCompare(a.fecha));
}

/** Álbumes del más reciente al más antiguo; opcionalmente de una sola escuela. */
export async function listarAlbumes({ escuelaId }: { escuelaId?: EscuelaId } = {}): Promise<readonly Album[]> {
  return albumes
    .filter(item => !escuelaId || item.escuelaId === escuelaId)
    .toSorted((a, b) => b.fecha.localeCompare(a.fecha));
}

export async function obtenerAlbum(id: string): Promise<Album | undefined> {
  return albumes.find(item => item.id === id);
}

export async function listarTerritorios(): Promise<readonly Territorio[]> {
  return territorios;
}

export async function listarEspecies(territorioId: TerritorioId): Promise<readonly Especie[]> {
  return especies.filter(item => item.territorioId === territorioId);
}

export async function obtenerTerritorio(id: TerritorioId): Promise<Territorio | undefined> {
  return territorios.find(item => item.id === id);
}
