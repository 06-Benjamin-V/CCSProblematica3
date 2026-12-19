import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { usePanel } from '../contexto';
import { Icono } from './Icono';
import { ListaAvisos } from './ListaAvisos';
import s from './MenuAvisos.module.css';

/** Botón «Avisos» del encabezado, con los avisos recientes en un recuadro desplegable. */
export function MenuAvisos() {
  const { avisos, marcarLeidos } = usePanel();
  const [abierto, cambiar] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const sinLeer = avisos.filter(aviso => !aviso.leido).length;

  const cerrar = () => { cambiar(false); boton.current?.focus(); };

  // Antes de pintar, para no perder una tecla presionada justo al abrir.
  useLayoutEffect(() => {
    if (!abierto) return;
    panel.current?.focus();
    const fuera = (evento: Event) => { if (!raiz.current?.contains(evento.target as Node)) cambiar(false); };
    // En Safari, al pulsar un botón el foco va a <main>, que contiene este menú: no es salir.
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

  return (
    <div ref={raiz}>
      <button ref={boton} type="button" class="boton boton--secondary" aria-expanded={abierto} aria-controls="panel-avisos" onClick={() => cambiar(!abierto)}>
        <Icono nombre="campana" /> Avisos{sinLeer > 0 && ` · ${sinLeer}`}
      </button>
      {abierto && (
        <section id="panel-avisos" ref={panel} class={s.panel} tabIndex={-1} aria-labelledby="panel-avisos-titulo">
          <div class={s.encabezado}>
            <h2 id="panel-avisos-titulo">Notificaciones</h2>
            <button type="button" class="boton boton--ghost" onClick={cerrar}>Cerrar</button>
          </div>
          {avisos.length > 0
            ? <ListaAvisos avisos={avisos.slice(0, Math.max(2, sinLeer))} />
            : <p class={s.vacio}>No tienes avisos por ahora.</p>}
          {sinLeer > 0 && (
            <button type="button" class={`boton boton--ghost ${s.marcar}`} onClick={() => { panel.current?.focus(); marcarLeidos(); }}>
              Marcar todas como leídas
            </button>
          )}
        </section>
      )}
    </div>
  );
}
