import type { Opcion } from './Selector';
import { Icono } from './Icono';
import s from './Filtros.module.css';

interface Props<T extends string> {
  etiqueta: string;
  opciones: readonly Opcion<T>[];
  valor: T;
  alCambiar: (valor: T) => void;
}

export function Filtros<T extends string>({ etiqueta, opciones, valor, alCambiar }: Props<T>) {
  return (
    <div class={s.filtros} role="group" aria-label={etiqueta}>
      {opciones.map(opcion => {
        const activo = opcion.valor === valor;
        return (
          <button key={opcion.valor} type="button" class={s.filtro} aria-pressed={activo} onClick={() => alCambiar(opcion.valor)}>
            {activo && <Icono nombre="listo" medida={18} />}
            {opcion.etiqueta}
          </button>
        );
      })}
    </div>
  );
}
