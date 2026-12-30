import { createClient } from '@supabase/supabase-js';
import { configuracion } from '@/lib/supabase/configuracion';
import { leerComentarios, leerPublicado, leerTerritorios } from './lecturas';
import type { Album, Comentario, Escuela, EscuelaId, Especie, Poema, Portada, Publicacion, Territorio, TerritorioId } from './modelos';
import { portada } from './portada';

// Lecturas del sitio público. Se ejecutan durante el build, con la clave pública:
// la RLS solo entrega lo publicado.

/** Solo para compilar sin Supabase, como en la CI. Se pide de forma explícita para no publicar ejemplos por error. */
const conEjemplos = import.meta.env.DATOS_EJEMPLO === 'true';

const cliente = () => {
  const { url, clave } = configuracion();
  return createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
};

/** En el build se lee una sola vez: todas las páginas salen de los mismos datos. */
function unaVez<T>(leer: () => Promise<T>) {
  let lectura: Promise<T> | undefined;
  return () => (import.meta.env.PROD ? (lectura ??= leer()) : leer());
}

const publicado = unaVez(async () => (conEjemplos ? (await import('./ejemplo')).publicado : leerPublicado(cliente())));
const territorios = unaVez(async () => (conEjemplos ? (await import('./ejemplo')).territorios : leerTerritorios(cliente())));
const comentarios = unaVez(async () => (conEjemplos ? (await import('./ejemplo')).comentariosPublicos : leerComentarios(cliente())));

const deEscuela = (escuelaId?: EscuelaId) => (item: { readonly escuelaId: EscuelaId }) => !escuelaId || item.escuelaId === escuelaId;

export async function obtenerPortada(): Promise<Portada> {
  return portada;
}

export async function listarEscuelas(): Promise<readonly Escuela[]> {
  return (await publicado()).escuelas;
}

export async function obtenerEscuela(id: EscuelaId): Promise<Escuela | undefined> {
  return (await listarEscuelas()).find(item => item.id === id);
}

/** Publicaciones más recientes primero; opcionalmente de una sola escuela. */
export async function listarPublicaciones(
  { escuelaId, limite }: { escuelaId?: EscuelaId; limite?: number } = {},
): Promise<readonly Publicacion[]> {
  return (await publicado()).publicaciones.filter(deEscuela(escuelaId)).slice(0, limite);
}

/** Comentarios de una publicación, del más antiguo al más reciente. */
export async function listarComentarios(publicacionId: string): Promise<readonly Comentario[]> {
  return (await comentarios()).filter(item => item.publicacionId === publicacionId);
}

/** Poemas del más reciente al más antiguo; opcionalmente de una sola escuela. */
export async function listarPoemas({ escuelaId }: { escuelaId?: EscuelaId } = {}): Promise<readonly Poema[]> {
  return (await publicado()).poemas.filter(deEscuela(escuelaId));
}

/** Álbumes del más reciente al más antiguo; opcionalmente de una sola escuela. */
export async function listarAlbumes({ escuelaId }: { escuelaId?: EscuelaId } = {}): Promise<readonly Album[]> {
  return (await publicado()).albumes.filter(deEscuela(escuelaId));
}

export async function obtenerAlbum(id: string): Promise<Album | undefined> {
  return (await listarAlbumes()).find(item => item.id === id);
}

export async function listarTerritorios(): Promise<readonly Territorio[]> {
  return territorios();
}

export async function listarEspecies(territorioId: TerritorioId): Promise<readonly Especie[]> {
  return (await publicado()).especies.filter(item => item.territorioId === territorioId);
}

export async function obtenerTerritorio(id: TerritorioId): Promise<Territorio | undefined> {
  return (await listarTerritorios()).find(item => item.id === id);
}
