import type { EscuelaId } from '@/data/publico/modelos';
import { leerGuardado, guardar } from '@/lib/almacen';
import { aDataUrl, comprimirImagen, duracionDe } from '@/lib/imagenes';
import { ajustarBloques, documentoDeEjemplo, documentoNuevo } from './documentos';
import { contenidos, cuentas, panel } from './mock';
import type { Actividad, Ajustes, Aviso, Borrador, ComentarioPendiente, ContenidoPanel, Cuenta, DocumentoEditor, Indicadores, MedioEditor, TipoContenido } from './modelos';

// Datos del panel. Hoy salen de mock.ts y los cambios quedan en este navegador;
// con Supabase se reemplaza el contenido de estas funciones, no quien las usa.

/**
 * Ingreso simulado: reconoce los correos de ejemplo con cualquier contraseña.
 * No protege nada; lo reemplaza Supabase Auth.
 */
export async function ingresar(correo: string, contrasena: string): Promise<Cuenta | undefined> {
  const buscado = correo.trim().toLowerCase();
  return contrasena ? cuentas.find(cuenta => cuenta.correo === buscado) : undefined;
}

export interface Resumen {
  readonly indicadores: Indicadores;
  readonly borradores: readonly Borrador[];
  readonly actividad: readonly Actividad[];
}

export async function obtenerResumen(escuelaId: EscuelaId): Promise<Resumen> {
  return panel[escuelaId];
}

export async function listarPendientes(escuelaId: EscuelaId): Promise<readonly ComentarioPendiente[]> {
  return panel[escuelaId].pendientes;
}

const claveLeidos = (correo: string) => `trafkintu:panel:avisos-leidos:${correo}`;

/** Del más reciente al más antiguo. */
export async function listarAvisos(cuenta: Cuenta): Promise<readonly Aviso[]> {
  const leidos = new Set(leerGuardado<string[]>(claveLeidos(cuenta.correo)) ?? []);
  return panel[cuenta.escuelaId].avisos.map(aviso => (leidos.has(aviso.id) ? { ...aviso, leido: true } : aviso));
}

export async function marcarAvisosLeidos(cuenta: Cuenta): Promise<void> {
  guardar(claveLeidos(cuenta.correo), panel[cuenta.escuelaId].avisos.map(aviso => aviso.id));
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

const claveContenidos = (correo: string) => `trafkintu:panel:contenidos:${correo}`;
const sinCambios: CambiosContenidos = { retirados: {}, eliminados: [], copias: [] };
const leerCambios = (cuenta: Cuenta) => ({ ...sinCambios, ...leerGuardado<Partial<CambiosContenidos>>(claveContenidos(cuenta.correo)) });
const guardarCambios = (cuenta: Cuenta, cambios: CambiosContenidos) => guardar(claveContenidos(cuenta.correo), cambios);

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

const claveDocumentos = (correo: string) => `trafkintu:panel:documentos:${correo}`;
const leerDocumentos = (cuenta: Cuenta) => leerGuardado<Record<string, DocumentoEditor>>(claveDocumentos(cuenta.correo)) ?? {};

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
  localStorage.setItem(claveDocumentos(cuenta.correo), JSON.stringify(documentos));
  return guardado;
}

/** La persona responsable lo revisa antes de que aparezca en el sitio. */
export async function enviarARevision(cuenta: Cuenta, documento: DocumentoEditor): Promise<void> {
  await guardarDocumento(cuenta, { ...documento, estado: 'revision' });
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
