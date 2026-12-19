import { useDesplegable } from '../ganchos';
import { Icono } from './Icono';
import s from './Selector.module.css';

export interface Opcion<T extends string> {
  readonly valor: T;
  readonly etiqueta: string;
  readonly resumen?: string;
}

interface Props<T extends string> {
  id: string;
  etiqueta: string;
  opciones: readonly Opcion<T>[];
  valor: T;
  alCambiar: (valor: T) => void;
}

export function Selector<T extends string>({ id, etiqueta, opciones, valor, alCambiar }: Props<T>) {
  const { abierto, alternar, cerrar, raiz, boton } = useDesplegable();
  const elegida = opciones.find(opcion => opcion.valor === valor) ?? opciones[0];

  return (
    <div ref={raiz} class={s.selector}>
      <button ref={boton} id={id} type="button" class={s.boton} aria-expanded={abierto} aria-controls={`${id}-opciones`} onClick={alternar}>
        {etiqueta}: {elegida.resumen ?? elegida.etiqueta}
        <Icono nombre="flecha" medida={18} />
      </button>
      <ul id={`${id}-opciones`} class={s.opciones} aria-label={etiqueta} hidden={!abierto}>
        {opciones.map(opcion => (
          <li key={opcion.valor}>
            <button
              type="button"
              aria-pressed={opcion.valor === elegida.valor}
              onClick={() => { cerrar(); if (opcion.valor !== valor) alCambiar(opcion.valor); }}
            >
              {opcion.etiqueta}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
