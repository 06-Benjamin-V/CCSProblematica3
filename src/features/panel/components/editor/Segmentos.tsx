import type { ComponentChildren } from 'preact';
import s from './Segmentos.module.css';

interface Opcion<T> {
  readonly valor: T;
  readonly etiqueta: ComponentChildren;
}

interface Props<T> {
  etiqueta: string;
  visible?: boolean;
  opciones: readonly Opcion<T>[];
  valor: T;
  alCambiar: (valor: T) => void;
  grande?: boolean;
}

export function Segmentos<T extends string | number>({ etiqueta, visible, opciones, valor, alCambiar, grande }: Props<T>) {
  return (
    <div class={`${s.segmentos} ${grande ? s.grande : ''}`} role="group" aria-label={etiqueta}>
      {visible && <span class={s.etiqueta} aria-hidden="true">{etiqueta}</span>}
      {opciones.map(opcion => (
        <button
          key={opcion.valor}
          type="button"
          aria-pressed={opcion.valor === valor}
          onMouseDown={evento => evento.preventDefault()}
          onClick={() => alCambiar(opcion.valor)}
        >
          {opcion.etiqueta}
        </button>
      ))}
    </div>
  );
}
