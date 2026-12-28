import { usePanel } from '../contexto';
import { Icono } from './Icono';
import { MenuAvisos } from './MenuAvisos';
import s from './Encabezado.module.css';

/** Título de la página y, en computador, los botones Avisos y Ajustes. */
export function Encabezado({ titulo, texto }: { titulo: string; texto?: string }) {
  const { escritorio, abrir } = usePanel();
  return (
    <div class={`${s.encabezado} ${escritorio ? '' : s.movil}`}>
      <div>
        <h1 class={s.titulo}>{titulo}</h1>
        {texto && <p class={s.texto}>{texto}</p>}
      </div>
      {escritorio && (
        <div class={s.acciones}>
          <MenuAvisos />
          <button type="button" class="boton boton--secondary" aria-haspopup="dialog" onClick={() => abrir('ajustes')}>
            <Icono nombre="ajustes" /> Ajustes
          </button>
        </div>
      )}
    </div>
  );
}
