import type { Aviso } from '@/data/panel/modelos';
import { diasDesde } from '@/lib/fechas';
import { usePanel } from '../contexto';
import { Encabezado } from './Encabezado';
import { ListaAvisos } from './ListaAvisos';
import { Marco } from './Marco';
import s from './PaginaAvisos.module.css';

export function PaginaAvisos() {
  return <Marco seccion="avisos" titulo="Avisos"><Avisos /></Marco>;
}

function Avisos() {
  const { avisos, marcarLeidos, escritorio } = usePanel();
  const sinLeer = avisos.filter(aviso => !aviso.leido).length;
  const entre = (desde: number, hasta: number) => (aviso: Aviso) => {
    const dias = diasDesde(aviso.fecha);
    return dias >= desde && dias < hasta;
  };
  const grupos = [
    { titulo: 'Hoy', avisos: avisos.filter(entre(-Infinity, 1)) },
    { titulo: 'Esta semana', avisos: avisos.filter(entre(1, 7)) },
    { titulo: 'Anteriores', avisos: avisos.filter(entre(7, Infinity)) },
  ].filter(grupo => grupo.avisos.length > 0);

  return (
    <>
      {escritorio ? <Encabezado titulo="Avisos" /> : <h1 class={s.oculto}>Avisos</h1>}
      <div class={s.estado}>
        <p role="status">{sinLeer > 0 ? `${sinLeer} sin leer` : 'No tienes avisos sin leer.'}</p>
        {sinLeer > 0 && <button type="button" class="boton boton--ghost" onClick={marcarLeidos}>Marcar todo como leído</button>}
      </div>
      {grupos.map(grupo => (
        <section key={grupo.titulo} class={s.grupo}>
          <h2>{grupo.titulo}</h2>
          <div class={s.lista}><ListaAvisos avisos={grupo.avisos} /></div>
        </section>
      ))}
    </>
  );
}
