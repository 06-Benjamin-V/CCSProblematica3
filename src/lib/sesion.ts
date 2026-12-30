import type { Cuenta } from '@/data/panel/modelos';
import type { EscuelaId } from '@/data/publico/modelos';
import { borrarGuardado, guardar, leerGuardado } from './almacen';
import { rutas } from './rutas';
import { CLAVE_AUTH } from './supabase/configuracion';

// La sesión la lleva Supabase Auth. Aquí se guarda una copia de la cuenta para que
// las páginas sepan al instante si hay una sesión, y se decide cuándo se cierra.
// No da permisos: esos los aplica la base. `supabase-js` se importa solo cuando
// hace falta, porque las páginas públicas también usan este archivo.
const CLAVE = 'trafkintu:sesion';
const CLAVE_ACTIVIDAD = 'trafkintu:actividad';
const CLAVE_RECORDAR = 'trafkintu:recordar';
const COOKIE_ABIERTA = 'trafkintu_abierta=1';
const INACTIVIDAD = 60 * 60_000;
const PAUSA_ACTIVIDAD = 30_000;

/** Con `recordar`, la sesión sigue abierta al cerrar el navegador. */
export function abrirSesion(cuenta: Cuenta, recordar: boolean) {
  guardar(CLAVE_RECORDAR, recordar);
  guardar(CLAVE_ACTIVIDAD, Date.now());
  document.cookie = `${COOKIE_ABIERTA}; path=/; SameSite=Strict${location.protocol === 'https:' ? '; Secure' : ''}`;
  guardar(CLAVE, cuenta);
}

export function leerSesion(): Cuenta | undefined {
  const cuenta = leerGuardado<Cuenta>(CLAVE);
  if (!cuenta?.correo || !cuenta.escuelaId) return undefined;
  const navegadorCerrado = !leerGuardado(CLAVE_RECORDAR) && !document.cookie.includes(COOKIE_ABIERTA);
  if (!navegadorCerrado && !sesionVencida()) return cuenta;
  vencerSesion();
  return undefined;
}

/** El administrador elige qué escuela ver; la elección dura lo mismo que su sesión. */
export function verEscuela(cuenta: Cuenta, escuelaId: EscuelaId): Cuenta {
  const nueva = { ...cuenta, escuelaId };
  guardar(CLAVE, nueva);
  return nueva;
}

const actividadGuardada = () => leerGuardado<number>(CLAVE_ACTIVIDAD) ?? 0;

export function marcarActividad() {
  if (Date.now() - actividadGuardada() >= PAUSA_ACTIVIDAD) guardar(CLAVE_ACTIVIDAD, Date.now());
}

/** Tras una hora sin actividad, salvo que se haya elegido mantener la sesión en el equipo. */
export const sesionVencida = (ultimaActividad = 0) =>
  !leerGuardado(CLAVE_RECORDAR) && Date.now() - Math.max(ultimaActividad, actividadGuardada()) >= INACTIVIDAD;

/** Olvida la sesión en este equipo, también los tokens de Supabase. */
export function vencerSesion() {
  borrarGuardado(CLAVE_AUTH);
  borrarGuardado(CLAVE);
}

export async function cerrarSesion() {
  try {
    const { getSupabaseBrowserClient } = await import('./supabase/client');
    await getSupabaseBrowserClient().auth.signOut({ scope: 'local' });
  } catch {}
  vencerSesion();
  location.assign(rutas.acceso);
}

/**
 * Confirma con el servidor que la sesión sigue abierta y la cuenta activa. Si no,
 * vuelve al ingreso; si cambió su escuela o su rol, recarga con los datos nuevos.
 */
export async function comprobarSesion(cuenta: Cuenta): Promise<boolean> {
  const { obtenerCuenta } = await import('@/data/panel/consultas');
  const actual = await obtenerCuenta();
  if (!actual) {
    vencerSesion();
    location.replace(rutas.accesoDesde(location.pathname + location.search));
    return false;
  }
  if (actual.rol !== cuenta.rol || (actual.rol === 'encargado' && actual.escuelaId !== cuenta.escuelaId)) {
    guardar(CLAVE, actual);
    location.reload();
    return false;
  }
  return true;
}

export function alCerrarseEnOtraPestana(avisar: () => void) {
  const revisar = ({ key, newValue }: StorageEvent) => { if (key === CLAVE && newValue === null) avisar(); };
  addEventListener('storage', revisar);
  return () => removeEventListener('storage', revisar);
}

export function destinoTrasIngresar() {
  const volver = new URLSearchParams(location.search).get('volver');
  if (!volver) return rutas.panel.resumen;
  try {
    const url = new URL(volver, location.origin);
    const propia = url.origin === location.origin && !`${url.pathname}/`.startsWith(rutas.acceso);
    return propia ? url.href : rutas.panel.resumen;
  } catch {
    return rutas.panel.resumen;
  }
}
