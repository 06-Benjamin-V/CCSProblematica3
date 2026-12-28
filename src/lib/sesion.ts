import type { Cuenta } from '@/data/panel/modelos';
import type { EscuelaId } from '@/data/publico/modelos';
import { borrarGuardado, guardar, leerGuardado } from './almacen';
import { rutas } from './rutas';

// Sesión simulada del panel: guarda la cuenta en el navegador. Supabase Auth
// reemplaza este archivo; los permisos reales los aplican las políticas RLS.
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

export const vencerSesion = () => borrarGuardado(CLAVE);

export function cerrarSesion() {
  vencerSesion();
  location.assign(rutas.acceso);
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
