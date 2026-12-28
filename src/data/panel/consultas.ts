import { escuelas, publicaciones } from '@/data/publico/mock';
import type { Escuela, EscuelaId, Publicacion } from '@/data/publico/modelos';
import { borrarGuardado, leerGuardado, guardar } from '@/lib/almacen';
import { aDataUrl, comprimirImagen, duracionDe } from '@/lib/imagenes';
import { ajustarBloques, documentoDeEjemplo, documentoNuevo } from './documentos';
import { contenidos, cuentas, panel, perfiles, videos } from './mock';
import type { Actividad, Ajustes, Aviso, Borrador, ComentarioPanel, ComentarioPendiente, ContenidoPanel, Cuenta, CuentaEncargado, DocumentoEditor, EnvioFotos, EstadoContenido, Indicadores, MedioEditor, NuevoEncargado, PerfilEscuela, TipoContenido, VideoPanel } from './modelos';

// Datos del panel. Hoy salen de mock.ts y los cambios quedan en este navegador;
// con Supabase se reemplaza el contenido de estas funciones, no quien las usa.

/**
 * Ingreso simulado: reconoce los correos de ejemplo con cualquier contraseña.
 * No protege nada; lo reemplaza Supabase Auth.
 */
export async function ingresar(correo: string, contrasena: string): Promise<Cuenta | undefined> {
  const buscado = correo.trim().toLowerCase();
  if (!contrasena) return undefined;
  const encargado = leerEncargados().find(cuenta => cuenta.correo === buscado);
  if (encargado) {
    const { activa, ...cuenta } = encargado;
    return activa ? cuenta : undefined;
  }
  return cuentas.find(cuenta => cuenta.correo === buscado);
}

const CLAVE_ENCARGADOS = 'trafkintu:panel:encargados';
const leerEncargados = () => leerGuardado<CuentaEncargado[]>(CLAVE_ENCARGADOS)
  ?? cuentas.filter(cuenta => cuenta.rol === 'encargado').map(cuenta => ({ ...cuenta, activa: true }));

function exigirAdministrador(cuenta: Cuenta) {
  if (cuenta.rol !== 'administrador') throw new Error('Solo para administradores');
}

/** De todas las escuelas. */
export async function listarEncargados(cuenta: Cuenta): Promise<readonly CuentaEncargado[]> {
  exigirAdministrador(cuenta);
  return leerEncargados();
}

/** Devuelve `false` si el correo ya tiene una cuenta. La contraseña no se guarda: la recibirá Supabase Auth. */
export async function crearEncargado(cuenta: Cuenta, { contrasena: _, ...nuevo }: NuevoEncargado): Promise<boolean> {
  exigirAdministrador(cuenta);
  const correo = nuevo.correo.trim().toLowerCase();
  const actuales = leerEncargados();
  if ([...cuentas, ...actuales].some(otra => otra.correo === correo)) return false;
  guardar(CLAVE_ENCARGADOS, [...actuales, { ...nuevo, correo, rol: 'encargado', activa: true }]);
  return true;
}

export async function cambiarAcceso(cuenta: Cuenta, correo: string, activa: boolean): Promise<void> {
  exigirAdministrador(cuenta);
  guardar(CLAVE_ENCARGADOS, leerEncargados().map(encargado => (encargado.correo === correo ? { ...encargado, activa } : encargado)));
}

export interface EscuelaPanel {
  readonly id: EscuelaId;
  readonly titulo: string;
  readonly nombreCorto: string;
}

export async function listarEscuelas(): Promise<readonly EscuelaPanel[]> {
  return escuelas.map(({ id, titulo, nombreCorto }) => ({ id, titulo, nombreCorto }));
}

export interface Resumen {
  readonly indicadores: Indicadores;
  readonly borradores: readonly Borrador[];
  readonly actividad: readonly Actividad[];
}

export async function obtenerResumen(escuelaId: EscuelaId): Promise<Resumen> {
  return panel[escuelaId];
}

const claveComentarios = (escuelaId: EscuelaId) => `trafkintu:panel:comentarios:${escuelaId}`;
const leerComentarios = (escuelaId: EscuelaId) => leerGuardado<ComentarioPanel[]>(claveComentarios(escuelaId)) ?? [...panel[escuelaId].comentarios];
const cambiarComentarios = (escuelaId: EscuelaId, cambio: (lista: ComentarioPanel[]) => ComentarioPanel[]) =>
  guardar(claveComentarios(escuelaId), cambio(leerComentarios(escuelaId)));

/** Del más reciente al más antiguo. */
export async function listarComentarios(escuelaId: EscuelaId): Promise<readonly ComentarioPanel[]> {
  return leerComentarios(escuelaId).toSorted((a, b) => b.fecha.localeCompare(a.fecha));
}

export async function listarPendientes(escuelaId: EscuelaId): Promise<readonly ComentarioPendiente[]> {
  return leerComentarios(escuelaId)
    .filter(comentario => comentario.estado === 'pendiente')
    .map(({ id, escuelaId: autora, publicacion }) => ({ id, escuelaId: autora, contenido: publicacion }));
}

export async function aprobarComentario(cuenta: Cuenta, id: string): Promise<void> {
  cambiarComentarios(cuenta.escuelaId, lista => lista.map(comentario => (comentario.id === id ? { ...comentario, estado: 'publicado', edicionPedida: undefined } : comentario)));
}

export async function pedirEdicion(cuenta: Cuenta, id: string): Promise<void> {
  cambiarComentarios(cuenta.escuelaId, lista => lista.map(comentario => (comentario.id === id ? { ...comentario, edicionPedida: true } : comentario)));
}

export async function retirarComentario(cuenta: Cuenta, id: string): Promise<void> {
  cambiarComentarios(cuenta.escuelaId, lista => lista.filter(comentario => comentario.id !== id));
}

export async function responderComentario(cuenta: Cuenta, comentario: ComentarioPanel, texto: string): Promise<void> {
  const respuesta: ComentarioPanel = {
    id: crypto.randomUUID(),
    publicacionId: comentario.publicacionId,
    publicacion: comentario.publicacion,
    escuelaId: cuenta.escuelaId,
    autor: (await obtenerAjustes(cuenta)).nombre,
    cargo: cuenta.cargo,
    fecha: new Date().toISOString(),
    texto,
    estado: 'publicado',
    respondeA: comentario.id,
  };
  cambiarComentarios(cuenta.escuelaId, lista => [respuesta, ...lista]);
}

const claveLeidos = ({ correo, escuelaId }: Cuenta) => `trafkintu:panel:avisos-leidos:${correo}:${escuelaId}`;

/** Del más reciente al más antiguo. */
export async function listarAvisos(cuenta: Cuenta): Promise<readonly Aviso[]> {
  const leidos = new Set(leerGuardado<string[]>(claveLeidos(cuenta)) ?? []);
  return panel[cuenta.escuelaId].avisos.map(aviso => (leidos.has(aviso.id) ? { ...aviso, leido: true } : aviso));
}

export async function marcarAvisosLeidos(cuenta: Cuenta): Promise<void> {
  guardar(claveLeidos(cuenta), panel[cuenta.escuelaId].avisos.map(aviso => aviso.id));
}

const claveAjustes = (correo: string) => `trafkintu:panel:ajustes:${correo}`;

export async function obtenerAjustes(cuenta: Cuenta): Promise<Ajustes> {
  return {
    nombre: cuenta.nombre,
    avisarComentarios: true,
    avisarPublicaciones: true,
    ...leerGuardado<Partial<Ajustes>>(claveAjustes(cuenta.correo)),
  };
}

export async function guardarAjustes(cuenta: Cuenta, ajustes: Ajustes): Promise<void> {
  guardar(claveAjustes(cuenta.correo), ajustes);
}

// Cambios hechos desde «Contenidos». Hasta conectar Supabase se guardan en este
// navegador y se aplican sobre los datos de ejemplo.
interface CambiosContenidos {
  readonly retirados: Readonly<Record<string, string>>;
  readonly eliminados: readonly string[];
  readonly copias: readonly ContenidoPanel[];
}

const claveContenidos = (escuelaId: EscuelaId) => `trafkintu:panel:contenidos:${escuelaId}`;
const sinCambios: CambiosContenidos = { retirados: {}, eliminados: [], copias: [] };
const leerCambios = (cuenta: Cuenta) => ({ ...sinCambios, ...leerGuardado<Partial<CambiosContenidos>>(claveContenidos(cuenta.escuelaId)) });
const guardarCambios = (cuenta: Cuenta, cambios: CambiosContenidos) => guardar(claveContenidos(cuenta.escuelaId), cambios);

/** Todos los contenidos de la escuela, del más reciente al más antiguo. */
export async function listarContenidos(cuenta: Cuenta): Promise<readonly ContenidoPanel[]> {
  const { retirados, eliminados, copias } = leerCambios(cuenta);
  const documentos = leerDocumentos(cuenta);
  const base = [...copias, ...contenidos[cuenta.escuelaId]];
  const nuevos = Object.values(documentos).filter(documento => !base.some(contenido => contenido.id === documento.id));
  return [...nuevos.map(documento => filaDe(cuenta, documento)), ...base.map(contenido => {
    const documento = documentos[contenido.id];
    return documento ? filaDe(cuenta, documento, contenido) : contenido;
  })]
    .filter(contenido => !eliminados.includes(contenido.id))
    .map(contenido => {
      const fecha = retirados[contenido.id];
      return fecha ? { ...contenido, estado: 'retirado' as const, actualizado: fecha } : contenido;
    })
    .sort((a, b) => b.actualizado.localeCompare(a.actualizado));
}

/** Deja de mostrarlo en el sitio público; se puede volver a publicar desde el editor. */
export async function retirarContenido(cuenta: Cuenta, id: string): Promise<void> {
  const cambios = leerCambios(cuenta);
  guardarCambios(cuenta, { ...cambios, retirados: { ...cambios.retirados, [id]: new Date().toISOString() } });
}

/** Solo para contenidos que no están publicados. No se puede deshacer. */
export async function eliminarContenido(cuenta: Cuenta, id: string): Promise<void> {
  const cambios = leerCambios(cuenta);
  guardarCambios(cuenta, {
    ...cambios,
    eliminados: [...cambios.eliminados, id],
    copias: cambios.copias.filter(copia => copia.id !== id),
  });
}

/** Crea un borrador con el mismo contenido. */
export async function duplicarContenido(cuenta: Cuenta, original: ContenidoPanel): Promise<ContenidoPanel> {
  const copia: ContenidoPanel = {
    ...original,
    id: `${original.id}-copia-${Date.now().toString(36)}`,
    titulo: `${original.titulo} (copia)`,
    estado: 'borrador',
    autor: cuenta.nombre,
    detalle: `Por ${cuenta.nombre}`,
    actualizado: new Date().toISOString(),
    enlace: undefined,
  };
  const cambios = leerCambios(cuenta);
  guardarCambios(cuenta, { ...cambios, copias: [copia, ...cambios.copias] });
  return copia;
}

const claveDocumentos = (escuelaId: EscuelaId) => `trafkintu:panel:documentos:${escuelaId}`;
const estadosVigentes: readonly string[] = ['publicado', 'borrador', 'retirado'] satisfies EstadoContenido[];
const leerDocumentos = (cuenta: Cuenta): Record<string, DocumentoEditor> =>
  Object.fromEntries(Object.entries(leerGuardado<Record<string, DocumentoEditor>>(claveDocumentos(cuenta.escuelaId)) ?? {})
    .map(([id, documento]) => [id, estadosVigentes.includes(documento.estado) ? documento : { ...documento, estado: 'publicado' }]));

function filaDe(cuenta: Cuenta, documento: DocumentoEditor, anterior?: ContenidoPanel): ContenidoPanel {
  const primera = documento.bloques.flatMap(bloque =>
    bloque.tipo === 'foto' ? [bloque.imagen] : bloque.tipo === 'galeria' ? bloque.imagenes : [])[0];
  return {
    ...anterior,
    id: documento.id,
    tipo: documento.tipo,
    titulo: documento.titulo.trim() || 'Sin título',
    estado: documento.estado,
    autor: anterior?.autor ?? cuenta.nombre,
    detalle: anterior?.detalle ?? `Por ${cuenta.nombre}`,
    actualizado: documento.guardado,
    foto: primera ? { src: primera.src, alt: '' } : anterior?.foto,
  };
}

/** Sin `id`, un contenido nuevo del tipo indicado. `undefined` si el contenido no existe. */
export async function abrirDocumento(cuenta: Cuenta, tipo: TipoContenido, id?: string): Promise<DocumentoEditor | undefined> {
  if (!id) return documentoNuevo(tipo);
  const guardado = leerDocumentos(cuenta)[id];
  if (guardado) return ajustarBloques(guardado);
  const fila = (await listarContenidos(cuenta)).find(contenido => contenido.id === id);
  return fila && ajustarBloques(documentoDeEjemplo(fila));
}

/** Devuelve la fecha del guardado. Falla si el navegador no tiene espacio. */
export async function guardarDocumento(cuenta: Cuenta, documento: DocumentoEditor): Promise<string> {
  const guardado = new Date().toISOString();
  const documentos = { ...leerDocumentos(cuenta), [documento.id]: { ...documento, guardado } };
  localStorage.setItem(claveDocumentos(cuenta.escuelaId), JSON.stringify(documentos));
  return guardado;
}

function exigirConexion() {
  if (!navigator.onLine) throw new Error('Sin conexión');
}

export async function publicarDocumento(cuenta: Cuenta, documento: DocumentoEditor): Promise<void> {
  exigirConexion();
  await guardarDocumento(cuenta, { ...documento, estado: 'publicado' });
  const cambios = leerCambios(cuenta);
  const { [documento.id]: _retirado, ...retirados } = cambios.retirados;
  guardarCambios(cuenta, { ...cambios, retirados });
}

/** Hasta conectar Supabase Storage, la foto comprimida queda dentro del documento. */
export async function subirImagen(_cuenta: Cuenta, archivo: File): Promise<string> {
  return aDataUrl(await comprimirImagen(archivo));
}

/** Hasta conectar Supabase Storage, el archivo solo dura mientras la página está abierta. */
export async function subirMedio(_cuenta: Cuenta, archivo: File, tipo: 'audio' | 'video'): Promise<MedioEditor> {
  const src = URL.createObjectURL(archivo);
  return { src, nombre: archivo.name.replace(/\.[^.]+$/, ''), duracionSegundos: await duracionDe(src, tipo), transcripcion: '' };
}

export async function listarVideos(escuelaId: EscuelaId): Promise<readonly VideoPanel[]> {
  return videos[escuelaId];
}

const clavePerfil = (escuelaId: EscuelaId, version: 'borrador' | 'publicado') => `trafkintu:panel:perfil:${version}:${escuelaId}`;

export interface EstadoPerfil {
  readonly perfil: PerfilEscuela;
  readonly sinPublicar: boolean;
  readonly escuelas: readonly Escuela[];
  readonly publicaciones: readonly Publicacion[];
}

export async function obtenerPerfil(escuelaId: EscuelaId): Promise<EstadoPerfil> {
  const borrador = leerGuardado<PerfilEscuela>(clavePerfil(escuelaId, 'borrador'));
  const publicado = leerGuardado<PerfilEscuela>(clavePerfil(escuelaId, 'publicado')) ?? perfiles[escuelaId];
  return { perfil: borrador ?? publicado, sinPublicar: Boolean(borrador), escuelas, publicaciones };
}

export async function guardarPerfil(cuenta: Cuenta, perfil: PerfilEscuela): Promise<void> {
  guardar(clavePerfil(cuenta.escuelaId, 'borrador'), perfil);
}

/** La página pública es estática: los cambios se ven al terminar el siguiente despliegue. */
export async function publicarPerfil(cuenta: Cuenta, perfil: PerfilEscuela): Promise<void> {
  guardar(clavePerfil(cuenta.escuelaId, 'publicado'), perfil);
  borrarGuardado(clavePerfil(cuenta.escuelaId, 'borrador'));
}

export async function listarAlbumes(cuenta: Cuenta): Promise<readonly ContenidoPanel[]> {
  return (await listarContenidos(cuenta)).filter(contenido => contenido.tipo === 'album' && contenido.estado !== 'retirado');
}

/** Hasta conectar Supabase Storage solo queda el registro: las fotos no caben en el navegador. */
export async function enviarFotos(cuenta: Cuenta, { albumId, fotos, credito }: EnvioFotos): Promise<void> {
  exigirConexion();
  const clave = `trafkintu:panel:fotos-enviadas:${cuenta.escuelaId}`;
  const envio = { albumId, credito, descripciones: fotos.map(foto => foto.alt.trim()), fecha: new Date().toISOString() };
  guardar(clave, [...leerGuardado<unknown[]>(clave) ?? [], envio]);
}
