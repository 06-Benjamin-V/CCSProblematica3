import { alCambiarTranscripciones } from '@/lib/preferencias';

// Botones que muestran u ocultan una transcripción:
// <button aria-controls="id" aria-expanded="false" data-desplegar>, con el texto
// en [data-desplegar-texto] y el texto para «abierto» en su data-abierto.
export function enlazarDesplegables() {
  for (const boton of document.querySelectorAll<HTMLButtonElement>('[data-desplegar]:not([data-desplegar-listo])')) {
    const panel = document.getElementById(boton.getAttribute('aria-controls') ?? '');
    const texto = boton.querySelector<HTMLElement>('[data-desplegar-texto]');
    const cerrado = texto?.textContent ?? '';
    if (!panel) continue;
    boton.toggleAttribute('data-desplegar-listo', true);
    const mostrar = (abrir: boolean) => {
      panel.hidden = !abrir;
      boton.setAttribute('aria-expanded', String(abrir));
      if (texto) texto.textContent = abrir ? (texto.dataset.abierto ?? cerrado) : cerrado;
    };
    boton.addEventListener('click', () => mostrar(Boolean(panel.hidden)));
    alCambiarTranscripciones(mostrar);
  }
}
