import type { ComponentChildren } from 'preact';
import { useId, useLayoutEffect, useRef } from 'preact/hooks';
import '@/styles/ventana.css';

interface Props {
  titulo: string;
  compacta?: boolean;
  alCerrar: () => void;
  children: ComponentChildren;
}

/** Ventana de diálogo: se abre al montarse y avisa cuando se cierra. */
export function Ventana({ titulo, compacta, alCerrar, children }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => { dialogo.current?.showModal(); }, []);

  return (
    <dialog
      ref={dialogo}
      class={`ventana${compacta ? ' ventana--s' : ''}`}
      aria-labelledby={id}
      onClose={alCerrar}
      onClick={evento => { if (evento.target === evento.currentTarget) evento.currentTarget.close(); }}
    >
      <div class="ventana__encabezado">
        <h2 id={id}>{titulo}</h2>
        <button type="button" class="boton boton--ghost" onClick={() => dialogo.current?.close()}>Cerrar</button>
      </div>
      {children}
    </dialog>
  );
}
