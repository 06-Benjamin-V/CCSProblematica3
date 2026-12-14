// Botones que muestran u ocultan un panel (por ejemplo, transcripciones):
// <button aria-controls="id" aria-expanded="false" data-desplegar>, con el texto
// en [data-desplegar-texto] y el texto para «abierto» en su data-abierto.
export function enlazarDesplegables() {
  for (const boton of document.querySelectorAll<HTMLButtonElement>('[data-desplegar]:not([data-desplegar-listo])')) {
    const panel = document.getElementById(boton.getAttribute('aria-controls') ?? '');
    const texto = boton.querySelector<HTMLElement>('[data-desplegar-texto]');
    const cerrado = texto?.textContent ?? '';
    if (!panel) continue;
    boton.toggleAttribute('data-desplegar-listo', true);
    boton.addEventListener('click', () => {
      const abrir = panel.hidden;
      panel.hidden = !abrir;
      boton.setAttribute('aria-expanded', String(abrir));
      if (texto) texto.textContent = abrir ? (texto.dataset.abierto ?? cerrado) : cerrado;
    });
  }
}
