import type { EscuelaId } from '@/data/publico/modelos';
import { leerGuardado, guardar } from '@/lib/almacen';
import { cuentas, panel } from './mock';
import type { Actividad, Ajustes, Aviso, Borrador, ComentarioPendiente, Cuenta, Indicadores } from './modelos';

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
