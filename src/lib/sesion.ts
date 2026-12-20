import type { Cuenta } from '@/data/panel/modelos';
import type { EscuelaId } from '@/data/publico/modelos';
import { borrarGuardado, guardar, leerGuardado } from './almacen';
import { rutas } from './rutas';

// Sesión simulada del panel: guarda la cuenta en el navegador. Supabase Auth
// reemplaza este archivo; los permisos reales los aplican las políticas RLS.
const CLAVE = 'trafkintu:sesion';

/** Con `recordar`, la sesión sigue abierta al cerrar el navegador. */
export function abrirSesion(cuenta: Cuenta, recordar: boolean) {
  borrarGuardado(CLAVE);
  guardar(CLAVE, cuenta, recordar ? 'local' : 'sesion');
}

export function leerSesion(): Cuenta | undefined {
  const cuenta = leerGuardado<Cuenta>(CLAVE, 'sesion') ?? leerGuardado<Cuenta>(CLAVE);
  return cuenta?.correo && cuenta.escuelaId ? cuenta : undefined;
}

/** El administrador elige qué escuela ver; la elección dura lo mismo que su sesión. */
export function verEscuela(cuenta: Cuenta, escuelaId: EscuelaId): Cuenta {
  const nueva = { ...cuenta, escuelaId };
  guardar(CLAVE, nueva, leerGuardado(CLAVE, 'sesion') ? 'sesion' : 'local');
  return nueva;
}

const INACTIVIDAD = 60 * 60_000;

/** Tras una hora sin actividad, salvo que se haya elegido mantener la sesión en el equipo. */
export const sesionVencida = (ultimaActividad: number) =>
  Date.now() - ultimaActividad >= INACTIVIDAD && leerGuardado(CLAVE) === undefined;

export const vencerSesion = () => borrarGuardado(CLAVE);

export function cerrarSesion() {
  borrarGuardado(CLAVE);
  location.assign(rutas.acceso);
}

/** Página del panel a la que volver tras ingresar; solo acepta rutas del propio panel. */
export function destinoTrasIngresar() {
  const volver = new URLSearchParams(location.search).get('volver');
  const url = volver ? new URL(volver, location.origin) : null;
  return url?.origin === location.origin && url.pathname.startsWith(rutas.panel.resumen)
    ? url.pathname + url.search
    : rutas.panel.resumen;
}
