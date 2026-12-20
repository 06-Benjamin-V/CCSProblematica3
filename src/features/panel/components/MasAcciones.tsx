import type { ContenidoPanel } from '@/data/panel/modelos';
import { useDesplegable } from '../ganchos';
import { Icono } from './Icono';
import s from './MasAcciones.module.css';

interface Props {
  contenido: ContenidoPanel;
  alDuplicar: () => void;
  alRetirar: () => void;
  alEliminar: () => void;
}

export function MasAcciones({ contenido, alDuplicar, alRetirar, alEliminar }: Props) {
  const { abierto, alternar, soltar, raiz, boton } = useDesplegable();
  const publicado = contenido.estado === 'publicado';
  const id = `acciones-${contenido.id}`;
  const elegir = (accion: () => void) => () => { soltar(); accion(); };

  return (
    <div ref={raiz} class={s.acciones}>
      <button
        ref={boton}
        type="button"
        class={s.boton}
        aria-label={`Más acciones: ${contenido.titulo}`}
        title="Más acciones"
        aria-expanded={abierto}
        aria-controls={id}
        onClick={alternar}
      >
        <Icono nombre="masAcciones" medida={24} />
      </button>
      <ul id={id} class={s.menu} hidden={!abierto}>
        {publicado && contenido.enlace && (
          <li><a href={contenido.enlace} target="_blank" rel="noopener"><Icono nombre="ver" />Ver en el sitio</a></li>
        )}
        <li><button type="button" onClick={elegir(alDuplicar)}><Icono nombre="duplicar" />Duplicar</button></li>
        <li class={s.separador} role="separator" />
        <li>
          {publicado
            ? <button type="button" class={s.peligro} aria-haspopup="dialog" onClick={elegir(alRetirar)}><Icono nombre="eliminar" />Retirar del sitio</button>
            : <button type="button" class={s.peligro} aria-haspopup="dialog" onClick={elegir(alEliminar)}><Icono nombre="eliminar" />Eliminar</button>}
        </li>
      </ul>
    </div>
  );
}
