import { useEffect, useState } from 'preact/hooks';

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
