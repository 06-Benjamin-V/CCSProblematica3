// Preferencias de lectura del visitante. Se guardan solo en este navegador.

export const CLAVE_PREFERENCIAS = 'trafkintu:preferencias';
export const EVENTO_PREFERENCIAS = 'preferencias:cambio';

export const TAMANOS_TEXTO = ['100', '125', '150', '175'] as const;

export interface Preferencias {
  texto: (typeof TAMANOS_TEXTO)[number];
  tema: 'claro' | 'oscuro';
  contraste: 'habitual' | 'alto';
  espaciado: 'habitual' | 'amplio';
  lectura: boolean;
  reducirMovimiento: boolean;
  transcripciones: boolean;
}

export function preferenciasIniciales(): Preferencias {
  return {
    texto: '100',
    tema: 'claro',
    contraste: 'habitual',
    espaciado: 'habitual',
    lectura: false,
    reducirMovimiento: matchMedia('(prefers-reduced-motion: reduce)').matches,
    transcripciones: false,
  };
}

export function leerPreferencias(): Preferencias {
  const base = preferenciasIniciales();
  try {
    const guardadas = JSON.parse(localStorage.getItem(CLAVE_PREFERENCIAS) ?? '{}');
    return { ...base, ...guardadas };
  } catch {
    return base;
  }
}

/** Refleja las preferencias en <html>; el CSS de preferencias.css hace el resto. */
export function aplicarPreferencias(p: Preferencias) {
  const raiz = document.documentElement.dataset;
  raiz.texto = p.texto;
  raiz.tema = p.tema;
  raiz.contraste = p.contraste;
  raiz.espaciado = p.espaciado;
  raiz.lectura = String(p.lectura);
  raiz.movimiento = p.reducirMovimiento ? 'reducido' : 'habitual';
  raiz.transcripciones = String(p.transcripciones);
  document.dispatchEvent(new CustomEvent<Preferencias>(EVENTO_PREFERENCIAS, { detail: p }));
}

export function guardarPreferencias(p: Preferencias) {
  try {
    localStorage.setItem(CLAVE_PREFERENCIAS, JSON.stringify(p));
  } catch {
    // Sin almacenamiento (modo privado estricto): se aplican solo en esta visita.
  }
  aplicarPreferencias(p);
}

/** Avisa si las transcripciones van abiertas, ahora y cada vez que cambia esa preferencia. */
export function alCambiarTranscripciones(avisar: (abiertas: boolean) => void) {
  let abiertas = false;
  const revisar = () => {
    const nuevo = document.documentElement.dataset.transcripciones === 'true';
    if (nuevo !== abiertas) avisar((abiertas = nuevo));
  };
  revisar();
  document.addEventListener(EVENTO_PREFERENCIAS, revisar);
  return () => document.removeEventListener(EVENTO_PREFERENCIAS, revisar);
}

export function movimientoReducido() {
  return document.documentElement.dataset.movimiento === 'reducido';
}
