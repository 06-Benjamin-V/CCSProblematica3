import type { Aviso } from '@/data/panel/modelos';
import { horaODia } from '@/lib/fechas';
import s from './ListaAvisos.module.css';

export function ListaAvisos({ avisos }: { avisos: readonly Aviso[] }) {
  return (
    <ul class={s.lista}>
      {avisos.map(aviso => (
        <li key={aviso.id} class={aviso.leido ? undefined : s.nuevo}>
          <p class={s.titulo}>{!aviso.leido && <span class={s.oculto}>Sin leer: </span>}{aviso.titulo}</p>
          <p class={s.detalle}>{aviso.contenido} · <time dateTime={aviso.fecha}>{horaODia(aviso.fecha)}</time></p>
        </li>
      ))}
    </ul>
  );
}
