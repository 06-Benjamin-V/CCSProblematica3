// Duraciones de audio y video en el formato del diseño.

/** Minutos redondeados, nunca menos de 1: «4». */
export const minutos = (segundos: number) => Math.max(1, Math.round(segundos / 60));

/** Reloj de reproductor: «4:10». */
export const reloj = (segundos: number) => {
  const total = Math.max(0, Math.floor(segundos));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};
