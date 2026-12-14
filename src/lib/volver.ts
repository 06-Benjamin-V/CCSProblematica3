// «Volver» regresa al listado tal como se dejó (filtros y posición) si se
// llegó desde ahí; si no, el enlace lleva al listado completo.
export function enlazarVolver(enlace: HTMLAnchorElement | null) {
  const anterior = document.referrer ? new URL(document.referrer) : null;
  if (!enlace || anterior?.origin !== location.origin || anterior.pathname !== new URL(enlace.href).pathname) return;
  enlace.href = anterior.href;
  enlace.addEventListener('click', evento => {
    if (history.length > 1) {
      evento.preventDefault();
      history.back();
    }
  });
}
