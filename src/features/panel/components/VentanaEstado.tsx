import type { ComponentChildren } from 'preact';
import { useId, useLayoutEffect, useRef } from 'preact/hooks';
import '@/styles/ventana.css';
import { Icono, type NombreIcono } from './Icono';
import s from './VentanaEstado.module.css';

interface Props {
  icono: NombreIcono;
  tono?: 'neutro' | 'oscuro' | 'alerta';
  titulo: string;
  texto: string;
  /** Detalle entre el texto y los botones. */
  detalle?: ComponentChildren;
  alCerrar: () => void;
  /** Botones de la ventana. */
  children: ComponentChildren;
}

/** Aviso importante que interrumpe la tarea, como «Tu sesión terminó». */
export function VentanaEstado({ icono, tono = 'neutro', titulo, texto, detalle, alCerrar, children }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => { dialogo.current?.showModal(); }, []);

  return (
    <dialog ref={dialogo} class={`ventana ${s.estado}`} role="alertdialog" aria-labelledby={`${id}-titulo`} aria-describedby={`${id}-texto`} onClose={alCerrar}>
      <span class={s.icono} data-tono={tono}><Icono nombre={icono} medida={26} /></span>
      <h2 id={`${id}-titulo`}>{titulo}</h2>
      <p id={`${id}-texto`} class={s.texto}>{texto}</p>
      {detalle}
      <div class={`ventana__acciones ${s.acciones}`}>{children}</div>
    </dialog>
  );
}
