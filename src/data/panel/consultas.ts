import { isAuthRetryableFetchError, type FunctionsHttpError } from '@supabase/supabase-js';
import { abrirDirecciones, direccionDe, guardarDirecciones } from '@/data/direcciones';
import type { Documento } from '@/data/publico/conversion';
import { leerPublicado } from '@/data/publico/lecturas';
import type { Escuela, EscuelaId, Publicacion } from '@/data/publico/modelos';
import { comprimirImagen, duracionDe } from '@/lib/imagenes';
import { rutas } from '@/lib/rutas';
import { getSupabaseBrowserClient as supabase } from '@/lib/supabase/client';
import { pedir, pedirTodo } from '@/lib/supabase/consulta';
import { copiasLocales, leerCopia } from './copias';
import { ajustarBloques, documentoNuevo, nuevoId } from './documentos';
import type { Actividad, Ajustes, Aviso, Borrador, ComentarioPanel, ComentarioPendiente, ContenidoPanel, Cuenta, CuentaEncargado, DocumentoEditor, EnvioFotos, EstadoContenido, ImagenEditor, Indicadores, MedioEditor, NuevoEncargado, PerfilEscuela, TipoContenido, VideoPanel } from './modelos';

// Datos del panel. Se ejecutan en el navegador con la sesión del encargado: lo que
// puede ver lo decide la RLS y lo que puede cambiar, las funciones de la base.

/** Código del error de la base, por ejemplo «PT409», o de la red. */
const codigoDe = (error: unknown) => (error as { code?: string } | null)?.code ?? '';

/** Otra persona guardó el mismo contenido desde que se abrió. */
export const esConflicto = (error: unknown) => codigoDe(error) === 'PT409';
/** El contenido se eliminó mientras estaba abierto. */
export const noExiste = (error: unknown) => codigoDe(error) === 'P0002';

// ---------- Cuentas ----------

interface FilaUsuario {
  readonly correo: string;
  readonly nombre_completo: string;
  readonly cargo: Cuenta['cargo'];
  readonly rol: Cuenta['rol'];
  readonly activo: boolean;
  readonly escuela: { readonly codigo: EscuelaId };
}

const COLUMNAS_USUARIO = 'correo, nombre_completo, cargo, rol, activo, escuela(codigo)';

const aCuenta = (fila: FilaUsuario): Cuenta => ({
  correo: fila.correo,
  nombre: fila.nombre_completo,
  cargo: fila.cargo,
  rol: fila.rol,
  escuelaId: fila.escuela.codigo,
});

/** La cuenta de la sesión abierta; `undefined` si no hay sesión o está desactivada. */
export async function obtenerCuenta(): Promise<Cuenta | undefined> {
  const { data, error } = await supabase().auth.getSession();
  // Sin red no se sabe; con cualquier otro error, la sesión ya no sirve.
  if (error && isAuthRetryableFetchError(error)) throw error;
  if (!data.session) return undefined;
  const fila = await pedir<FilaUsuario | null>(
    supabase().from('usuario').select(COLUMNAS_USUARIO).eq('id_auth', data.session.user.id).maybeSingle());
  return fila?.activo && ['encargado', 'administrador'].includes(fila.rol) ? aCuenta(fila) : undefined;
}

/** `undefined` si los datos no coinciden o la cuenta está desactivada. */
export async function ingresar(correo: string, contrasena: string): Promise<Cuenta | undefined> {
  const { error } = await supabase().auth.signInWithPassword({ email: correo.trim().toLowerCase(), password: contrasena });
  if (error) {
    if (error.code === 'invalid_credentials') return undefined;
    throw error;
  }
  const cuenta = await obtenerCuenta();
  if (!cuenta) await supabase().auth.signOut({ scope: 'local' });
  return cuenta;
}

/** Envía el enlace para elegir otra contraseña. No revela si el correo tiene cuenta. */
export async function pedirRecuperacion(correo: string): Promise<void> {
  const { error } = await supabase().auth.resetPasswordForEmail(correo.trim().toLowerCase(), {
    redirectTo: new URL(rutas.nuevaContrasena, location.origin).href,
  });
  if (error) throw error;
}

export async function cambiarContrasena(contrasena: string): Promise<void> {
  const { error } = await supabase().auth.updateUser({ password: contrasena });
  if (error) throw error;
}

/** De todas las escuelas. */
export async function listarEncargados(_cuenta: Cuenta): Promise<readonly CuentaEncargado[]> {
  const filas = await pedirTodo<FilaUsuario>((desde, hasta) =>
    supabase().from('usuario').select(COLUMNAS_USUARIO).eq('rol', 'encargado').order('nombre_completo').order('id_usuario').range(desde, hasta));
  return filas.map(fila => ({ ...aCuenta(fila), activa: fila.activo }));
}

/** Devuelve `false` si el correo ya tiene una cuenta. */
export async function crearEncargado(_cuenta: Cuenta, nuevo: NuevoEncargado): Promise<boolean> {
  const { error } = await supabase().functions.invoke('crear-usuario', { body: nuevo });
  if (!error) return true;
  if ((error as FunctionsHttpError).context?.status === 409) return false;
  throw error;
}

export async function cambiarAcceso(_cuenta: Cuenta, correo: string, activa: boolean): Promise<void> {
  await pedir(supabase().rpc('cambiar_acceso', { p_correo: correo, p_activa: activa }));
}

export interface EscuelaPanel {
  readonly id: EscuelaId;
  readonly titulo: string;
  readonly nombreCorto: string;
}

export async function listarEscuelas(): Promise<readonly EscuelaPanel[]> {
  const filas = await pedir<{ codigo: EscuelaId; nombre: string; nombre_corto: string }[]>(
    supabase().from('escuela').select('codigo, nombre, nombre_corto').not('codigo', 'is', null).order('codigo'));
  return filas.map(fila => ({ id: fila.codigo, titulo: fila.nombre, nombreCorto: fila.nombre_corto }));
}

// ---------- Contenidos ----------

interface FilaContenido {
  readonly codigo: string;
  readonly tipo: TipoContenido;
  readonly estado: EstadoContenido;
  readonly actualizado: string;
  readonly documento: Documento;
  readonly usuario: { readonly nombre_completo: string; readonly cargo: Cuenta['cargo'] } | null;
}

const COLUMNAS_CONTENIDO = 'codigo, tipo, estado, actualizado, documento, usuario!publicacion_usuario_id_usuario_fkey(nombre_completo, cargo)';

const leerContenidos = async (escuelaId: EscuelaId) => {
  const filas = await pedirTodo<FilaContenido>((desde, hasta) =>
    supabase().from('publicacion')
      .select(`${COLUMNAS_CONTENIDO}, escuela!publicacion_escuela_id_escuela_fkey!inner(codigo)`)
      .eq('escuela.codigo', escuelaId)
      .order('actualizado', { ascending: false }).order('id_publicacion', { ascending: false }).range(desde, hasta));
  return filas.map(fila => ({ ...fila, documento: abrirDirecciones(fila.documento) }));
};

const imagenesDe = ({ bloques }: Pick<Documento, 'bloques'>): readonly ImagenEditor[] =>
  bloques.flatMap(bloque => (bloque.tipo === 'foto' ? [bloque.imagen] : bloque.tipo === 'galeria' ? bloque.imagenes : [])).filter(imagen => imagen.src);

function portadaDe(documento: Documento) {
  const elegidas = documento.bloques.flatMap(bloque => (bloque.tipo === 'galeria' && bloque.portada ? [bloque.portada] : []));
  const imagenes = imagenesDe(documento);
  return imagenes.find(imagen => imagen.id === elegidas[0]) ?? imagenes[0];
}

const enlaceDe = (tipo: TipoContenido, id: string, escuelaId: EscuelaId) => ({
  publicacion: rutas.publicacion(id),
  album: rutas.album(id),
  poema: rutas.poema(id),
  ficha: rutas.especie(escuelaId === 'monte-verde' ? 'vegas-chivilcan' : 'lago-budi', id),
}[tipo]);

function aContenido(fila: FilaContenido, escuelaId: EscuelaId): ContenidoPanel {
  const { codigo: id, tipo, estado, actualizado, documento, usuario } = fila;
  const autor = usuario?.nombre_completo ?? 'Administración';
  const portada = portadaDe(documento);
  return {
    id,
    tipo,
    titulo: documento.titulo.trim() || 'Sin título',
    estado,
    autor,
    detalle: tipo === 'ficha' ? `Ficha de ${documento.datos.grupo.toLowerCase()}`
      : tipo === 'poema' && documento.datos.autoria ? `${documento.datos.autoria} · por ${autor}` : `Por ${autor}`,
    actualizado,
    foto: portada && { src: portada.src, alt: '' },
    fotos: tipo === 'album' ? imagenesDe(documento).map(({ src, alt }) => ({ src, alt })) : undefined,
    enlace: estado === 'publicado' ? enlaceDe(tipo, id, escuelaId) : undefined,
  };
}

/** Todos los contenidos de la escuela, del modificado más recientemente al más antiguo. */
export async function listarContenidos(cuenta: Cuenta): Promise<readonly ContenidoPanel[]> {
  return (await leerContenidos(cuenta.escuelaId)).map(fila => aContenido(fila, cuenta.escuelaId));
}

/**
 * Pide regenerar el sitio. Si falla no se pierde nada: el cambio ya está en la base
 * y aparece con la siguiente regeneración.
 */
async function regenerarSitio() {
  const { error } = await supabase().functions.invoke('rebuild-sitio');
  if (error) console.warn('No se pudo pedir la regeneración del sitio', error);
}

/** Deja de mostrarlo en el sitio público; se puede volver a publicar desde el editor. */
export async function retirarContenido(_cuenta: Cuenta, id: string): Promise<void> {
  await pedir(supabase().rpc('retirar_contenido', { p_codigo: id }));
  await regenerarSitio();
}

/** Solo para contenidos que no están publicados. No se puede deshacer. */
export async function eliminarContenido(_cuenta: Cuenta, id: string): Promise<void> {
  await pedir(supabase().rpc('eliminar_contenido', { p_codigo: id }));
}

/** Crea un borrador con el mismo contenido. */
export async function duplicarContenido(cuenta: Cuenta, original: ContenidoPanel): Promise<ContenidoPanel> {
  const documento = await abrirDocumento(cuenta, original.tipo, original.id);
  if (!documento) throw new Error('No existe el contenido');
  const copia: DocumentoEditor = { ...documento, id: nuevoId(), estado: 'borrador', titulo: `${original.titulo} (copia)`, version: undefined };
  const actualizado = await guardarDocumento(cuenta, copia);
  return { ...original, id: copia.id, titulo: copia.titulo, estado: 'borrador', autor: cuenta.nombre, detalle: `Por ${cuenta.nombre}`, actualizado, enlace: undefined };
}

/**
 * Sin `id`, un contenido nuevo del tipo indicado. `undefined` si no existe.
 * Si quedaron cambios sin enviar en este equipo, abre esos.
 */
export async function abrirDocumento(cuenta: Cuenta, tipo: TipoContenido, id?: string): Promise<DocumentoEditor | undefined> {
  if (!id) return documentoNuevo(tipo);
  const copia = leerCopia(cuenta, id);
  if (copia) return copia;
  const fila = await pedir<Omit<FilaContenido, 'usuario'> | null>(
    supabase().from('publicacion').select('codigo, tipo, estado, actualizado, documento, escuela!publicacion_escuela_id_escuela_fkey!inner(codigo)')
      .eq('codigo', id).eq('tipo', tipo).eq('escuela.codigo', cuenta.escuelaId).maybeSingle());
  return fila ? ajustarBloques({
    ...abrirDirecciones(fila.documento),
    id: fila.codigo,
    tipo: fila.tipo,
    estado: fila.estado,
    guardado: fila.actualizado,
    version: fila.actualizado,
  }) : undefined;
}

const argumentos = (cuenta: Cuenta, { id, tipo, version, titulo, bajada, datos, narracion, bloques }: DocumentoEditor) => ({
  p_codigo: id,
  p_escuela: cuenta.escuelaId,
  p_tipo: tipo,
  p_documento: guardarDirecciones({ titulo, bajada, datos, narracion, bloques } satisfies Documento),
  p_version: version ?? null,
});

/** Guarda sin cambiar lo que muestra el sitio. Devuelve la nueva versión. */
export async function guardarDocumento(cuenta: Cuenta, documento: DocumentoEditor): Promise<string> {
  return pedir<string>(supabase().rpc('guardar_contenido', argumentos(cuenta, documento)));
}

export async function publicarDocumento(cuenta: Cuenta, documento: DocumentoEditor): Promise<void> {
  await pedir(supabase().rpc('publicar_contenido', argumentos(cuenta, documento)));
  await regenerarSitio();
}

// ---------- Archivos ----------

const BUCKET = 'multimedia';

async function subir(cuenta: Cuenta, archivo: Blob, extension: string, tipo: string): Promise<string> {
  const ruta = `escuelas/${cuenta.escuelaId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase().storage.from(BUCKET).upload(ruta, archivo, { contentType: tipo, cacheControl: '31536000' });
  if (error) throw error;
  return supabase().storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
}

/** Comprime la foto y devuelve su dirección. */
export async function subirImagen(cuenta: Cuenta, archivo: File): Promise<string> {
  const imagen = await comprimirImagen(archivo);
  // Safari no sabe crear WebP y entrega PNG.
  return subir(cuenta, imagen, imagen.type === 'image/webp' ? 'webp' : 'png', imagen.type);
}

export async function subirMedio(cuenta: Cuenta, archivo: File, tipo: 'audio' | 'video'): Promise<MedioEditor> {
  const local = URL.createObjectURL(archivo);
  try {
    const duracionSegundos = await duracionDe(local, tipo);
    const extension = /\.([a-z0-9]{2,5})$/i.exec(archivo.name)?.[1]?.toLowerCase() ?? (tipo === 'audio' ? 'm4a' : 'mp4');
    const src = await subir(cuenta, archivo, extension, archivo.type);
    return { src, nombre: archivo.name.replace(/\.[^.]+$/, ''), duracionSegundos, transcripcion: '' };
  } finally {
    URL.revokeObjectURL(local);
  }
}

export async function listarAlbumes(cuenta: Cuenta): Promise<readonly ContenidoPanel[]> {
  return (await listarContenidos(cuenta)).filter(contenido => contenido.tipo === 'album' && contenido.estado !== 'retirado');
}

/** Suma las fotos al álbum; si está publicado, también al sitio. */
export async function enviarFotos(_cuenta: Cuenta, { albumId, fotos, credito }: EnvioFotos): Promise<void> {
  const nuevas = fotos.map(foto => ({ ...foto, alt: foto.alt.trim(), credito }));
  await pedir(supabase().rpc('agregar_fotos', { p_codigo: albumId, p_fotos: guardarDirecciones(nuevas) }));
  await regenerarSitio();
}

/** Los videos subidos en los contenidos de la escuela. */
export async function listarVideos(escuelaId: EscuelaId): Promise<readonly VideoPanel[]> {
  return (await leerContenidos(escuelaId)).flatMap(({ codigo, estado, actualizado, documento }) =>
    documento.bloques.flatMap((bloque): VideoPanel[] => (bloque.tipo === 'video' ? [{
      id: `${codigo}-${bloque.id}`,
      titulo: bloque.pie.trim() || bloque.medio.nombre,
      duracionSegundos: bloque.medio.duracionSegundos,
      visibilidad: 'no-listado',
      estado,
      portada: { src: bloque.medio.portada ?? portadaDe(documento)?.src ?? direccionDe('asset:estero-humedal.webp'), alt: '' },
      subido: actualizado,
      publicacion: estado === 'publicado' ? { id: codigo, titulo: documento.titulo } : undefined,
    }] : [])));
}

// ---------- Resumen ----------

export interface Resumen {
  readonly indicadores: Indicadores;
  readonly borradores: readonly Borrador[];
  readonly actividad: readonly Actividad[];
}

export async function obtenerResumen(cuenta: Cuenta): Promise<Resumen> {
  const [{ actividad, ...indicadores }, filas] = await Promise.all([
    pedir<Indicadores & { actividad: readonly Actividad[] }>(supabase().rpc('resumen_escuela', { p_escuela: cuenta.escuelaId })),
    pedir<FilaContenido[]>(
      supabase().from('publicacion').select('codigo, tipo, estado, actualizado, documento, escuela!publicacion_escuela_id_escuela_fkey!inner(codigo)')
        .eq('escuela.codigo', cuenta.escuelaId).eq('estado', 'borrador').order('actualizado', { ascending: false }).limit(3)),
  ]);
  const copias = copiasLocales(cuenta);
  const aBorrador = (documento: Documento & { readonly id: string; readonly tipo: TipoContenido }, guardado: Borrador['guardado']): Borrador => {
    const portada = portadaDe(documento);
    return {
      id: documento.id,
      tipo: documento.tipo,
      titulo: documento.titulo.trim() || 'Sin título',
      fotografias: documento.tipo === 'album' ? imagenesDe(documento).length : undefined,
      foto: portada && { src: portada.src, alt: '' },
      guardado,
    };
  };
  return {
    indicadores,
    actividad,
    borradores: [
      ...copias.map(copia => aBorrador(copia, { en: 'equipo', fecha: copia.guardado })),
      ...filas.filter(fila => !copias.some(copia => copia.id === fila.codigo)).map(fila =>
        aBorrador({ ...abrirDirecciones(fila.documento), id: fila.codigo, tipo: fila.tipo }, { en: 'servidor', fecha: fila.actualizado })),
    ].slice(0, 3),
  };
}

// ---------- Comentarios ----------

interface FilaComentario {
  readonly id: number;
  readonly publicacion_id: string;
  readonly publicacion: string;
  readonly escuela: EscuelaId;
  readonly autor: string | null;
  readonly cargo: string;
  readonly fecha: string;
  readonly texto: string;
  readonly estado: ComentarioPanel['estado'];
  readonly responde_a: number | null;
  readonly edicion_pedida: boolean;
}

/** Del más reciente al más antiguo. */
export async function listarComentarios(escuelaId: EscuelaId): Promise<readonly ComentarioPanel[]> {
  const filas = await pedirTodo<FilaComentario>((desde, hasta) =>
    supabase().rpc('comentarios_de_escuela', { p_escuela: escuelaId }).range(desde, hasta));
  return filas.map(fila => ({
    id: String(fila.id),
    publicacionId: fila.publicacion_id,
    publicacion: fila.publicacion,
    escuelaId: fila.escuela,
    autor: fila.autor ?? undefined,
    cargo: fila.cargo,
    fecha: fila.fecha,
    texto: fila.texto,
    estado: fila.estado,
    respondeA: fila.responde_a === null ? undefined : String(fila.responde_a),
    edicionPedida: fila.edicion_pedida,
  }));
}

export async function listarPendientes(escuelaId: EscuelaId): Promise<readonly ComentarioPendiente[]> {
  return (await listarComentarios(escuelaId))
    .filter(comentario => comentario.estado === 'pendiente')
    .map(({ id, escuelaId: autora, publicacion }) => ({ id, escuelaId: autora, contenido: publicacion }));
}

const moderar = (id: string, accion: 'aprobar' | 'pedir_edicion' | 'retirar') =>
  pedir<null>(supabase().rpc('moderar_comentario', { p_id: Number(id), p_accion: accion }));

export async function aprobarComentario(_cuenta: Cuenta, id: string): Promise<void> {
  await moderar(id, 'aprobar');
  await regenerarSitio();
}

export async function pedirEdicion(_cuenta: Cuenta, id: string): Promise<void> {
  await moderar(id, 'pedir_edicion');
}

export async function retirarComentario(_cuenta: Cuenta, id: string): Promise<void> {
  await moderar(id, 'retirar');
  await regenerarSitio();
}

/** Devuelve `pendiente` si lo retuvo el filtro de lenguaje. */
export async function comentar(cuenta: Cuenta, publicacionId: string, texto: string, respondeA?: string): Promise<ComentarioPanel['estado']> {
  const estado = await pedir<ComentarioPanel['estado']>(supabase().rpc('comentar', {
    p_codigo: publicacionId,
    p_escuela: cuenta.escuelaId,
    p_texto: texto,
    p_responde_a: respondeA ? Number(respondeA) : null,
  }));
  if (estado === 'publicado') await regenerarSitio();
  return estado;
}

export const responderComentario = (cuenta: Cuenta, comentario: ComentarioPanel, texto: string) =>
  comentar(cuenta, comentario.publicacionId, texto, comentario.id);

// ---------- Avisos y ajustes ----------

/** Del más reciente al más antiguo. */
export async function listarAvisos(cuenta: Cuenta): Promise<readonly Aviso[]> {
  const filas = await pedir<{ id_aviso: number; titulo: string; contenido: string; leido: boolean; fecha_creacion: string }[]>(
    supabase().from('aviso').select('id_aviso, titulo, contenido, leido, fecha_creacion, escuela!inner(codigo)')
      .eq('escuela.codigo', cuenta.escuelaId).order('fecha_creacion', { ascending: false }).limit(50));
  return filas.map(fila => ({ id: String(fila.id_aviso), titulo: fila.titulo, contenido: fila.contenido, fecha: fila.fecha_creacion, leido: fila.leido }));
}

export async function marcarAvisosLeidos(_cuenta: Cuenta, avisos: readonly Aviso[]): Promise<void> {
  const nuevos = avisos.filter(aviso => !aviso.leido).map(aviso => Number(aviso.id));
  if (nuevos.length) await pedir(supabase().from('aviso').update({ leido: true }).in('id_aviso', nuevos));
}

export async function obtenerAjustes(cuenta: Cuenta): Promise<Ajustes> {
  const fila = await pedir<{ nombre_completo: string; avisar_comentarios: boolean; avisar_publicaciones: boolean }>(
    supabase().from('usuario').select('nombre_completo, avisar_comentarios, avisar_publicaciones').eq('correo', cuenta.correo).single());
  return { nombre: fila.nombre_completo, avisarComentarios: fila.avisar_comentarios, avisarPublicaciones: fila.avisar_publicaciones };
}

export async function guardarAjustes(cuenta: Cuenta, ajustes: Ajustes): Promise<void> {
  await pedir(supabase().from('usuario').update({
    nombre_completo: ajustes.nombre,
    avisar_comentarios: ajustes.avisarComentarios,
    avisar_publicaciones: ajustes.avisarPublicaciones,
  }).eq('correo', cuenta.correo).select('correo').single());
}

// ---------- Perfil de la escuela ----------

export interface EstadoPerfil {
  readonly perfil: PerfilEscuela;
  readonly sinPublicar: boolean;
  readonly escuelas: readonly Escuela[];
  readonly publicaciones: readonly Publicacion[];
}

export async function obtenerPerfil(escuelaId: EscuelaId): Promise<EstadoPerfil> {
  const [fila, { escuelas, publicaciones }] = await Promise.all([
    pedir<{ perfil: PerfilEscuela; escuela_borrador: { perfil: PerfilEscuela } | null }>(
      supabase().from('escuela').select('perfil, escuela_borrador(perfil)').eq('codigo', escuelaId).single()),
    leerPublicado(supabase()),
  ]);
  const borrador = fila.escuela_borrador?.perfil;
  return { perfil: abrirDirecciones(borrador ?? fila.perfil), sinPublicar: Boolean(borrador), escuelas, publicaciones };
}

export async function guardarPerfil(cuenta: Cuenta, perfil: PerfilEscuela): Promise<void> {
  await pedir(supabase().rpc('guardar_perfil', { p_escuela: cuenta.escuelaId, p_perfil: guardarDirecciones(perfil) }));
}

/** La página pública es estática: los cambios se ven al terminar el siguiente despliegue. */
export async function publicarPerfil(cuenta: Cuenta, perfil: PerfilEscuela): Promise<void> {
  await pedir(supabase().rpc('publicar_perfil', { p_escuela: cuenta.escuelaId, p_perfil: guardarDirecciones(perfil) }));
  await regenerarSitio();
}
