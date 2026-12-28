import { rutas } from '@/lib/rutas';
import { alCerrarseEnOtraPestana, marcarActividad, sesionVencida, vencerSesion } from '@/lib/sesion';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';

/** Carga datos al montar; `undefined` mientras llegan y `error` si la carga falla. */
export function useDatos<T>(cargar: () => Promise<T>, dependencias: readonly unknown[]) {
  const [datos, cambiar] = useState<T>();
  const [error, cambiarError] = useState(false);
  useEffect(() => {
    let vigente = true;
    cambiarError(false);
    cargar().then(
      resultado => { if (vigente) cambiar(() => resultado); },
      () => { if (vigente) cambiarError(true); },
    );
    return () => { vigente = false; };
  }, dependencias);
  return { datos, error, cambiar };
}

// Se mide en rem de la raíz: con el texto ampliado, el menú lateral ya no cabe
// y el panel pasa a la versión móvil.
const esEscritorio = () => innerWidth / parseFloat(getComputedStyle(document.documentElement).fontSize) >= 64;

export function useEscritorio() {
  const [escritorio, cambiar] = useState(esEscritorio);
  useEffect(() => {
    const medir = () => cambiar(esEscritorio());
    const preferencias = new MutationObserver(medir);
    preferencias.observe(document.documentElement, { attributeFilter: ['data-texto'] });
    addEventListener('resize', medir);
    return () => { preferencias.disconnect(); removeEventListener('resize', medir); };
  }, []);
  return escritorio;
}

export function useConexion() {
  const [conectado, cambiar] = useState(navigator.onLine);
  useEffect(() => {
    const medir = () => cambiar(navigator.onLine);
    addEventListener('online', medir);
    addEventListener('offline', medir);
    return () => { removeEventListener('online', medir); removeEventListener('offline', medir); };
  }, []);
  return conectado;
}

/** `true` cuando la sesión se cerró por falta de actividad. */
export function useSesionVencida() {
  const [vencida, cambiar] = useState(false);
  useEffect(() => {
    if (vencida) return;
    let ultima = Date.now();
    marcarActividad();
    // Se compara la hora porque, con el equipo suspendido, los temporizadores no corren.
    const revisar = () => {
      if (!sesionVencida(ultima)) return false;
      vencerSesion();
      cambiar(true);
      return true;
    };
    const actividad = () => {
      if (revisar()) return;
      ultima = Date.now();
      marcarActividad();
    };
    const dejarDeEscuchar = alCerrarseEnOtraPestana(() => {
      if (sesionVencida()) cambiar(true);
      else location.replace(rutas.accesoDesde(location.pathname + location.search));
    });
    const eventos = ['pointerdown', 'pointermove', 'keydown', 'scroll'] as const;
    const intervalo = setInterval(revisar, 30_000);
    document.addEventListener('visibilitychange', revisar);
    for (const evento of eventos) addEventListener(evento, actividad, { passive: true, capture: true });
    return () => {
      clearInterval(intervalo);
      dejarDeEscuchar();
      document.removeEventListener('visibilitychange', revisar);
      for (const evento of eventos) removeEventListener(evento, actividad, { capture: true });
    };
  }, [vencida]);
  return vencida;
}

export function useDesplegable() {
  const [abierto, cambiar] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const cerrar = () => { cambiar(false); boton.current?.focus(); };

  useLayoutEffect(() => {
    if (!abierto) return;
    const fuera = (evento: Event) => { if (!raiz.current?.contains(evento.target as Node)) cambiar(false); };
    // En Safari, al pulsar un botón el foco va a <main>, que contiene el menú: no es salir.
    const focoFuera = (evento: FocusEvent) => { if (!(evento.target as Node).contains(raiz.current)) fuera(evento); };
    const tecla = (evento: KeyboardEvent) => { if (evento.key === 'Escape') cerrar(); };
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('focusin', focoFuera);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('pointerdown', fuera);
      document.removeEventListener('focusin', focoFuera);
      document.removeEventListener('keydown', tecla);
    };
  }, [abierto]);

  return { abierto, alternar: () => cambiar(!abierto), cerrar, soltar: () => cambiar(false), raiz, boton };
}
