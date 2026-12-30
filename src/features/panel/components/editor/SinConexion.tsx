import { horaODia } from '@/lib/fechas';
import { Icono } from '../Icono';
import { VentanaEstado } from '../VentanaEstado';
import type { EstadoGuardado } from './useAutoguardado';
import s from './Editor.module.css';

export function SinConexion({ guardado, alCerrar }: { guardado: EstadoGuardado; alCerrar: () => void }) {
  return (
    <VentanaEstado
      icono="sinConexion"
      tono="oscuro"
      titulo="Estás sin conexión"
      texto="Seguimos guardando tus cambios en este equipo. Cuando vuelva la conexión los enviaremos al servidor."
      detalle={guardado.tipo === 'guardado' && guardado.en === 'equipo' && <p class={s.local}><Icono nombre="listo" medida={18} />Guardado localmente · {horaODia(guardado.fecha)}</p>}
      alCerrar={alCerrar}
    >
      <button type="button" class="boton boton--primary" onClick={alCerrar}>Seguir escribiendo</button>
    </VentanaEstado>
  );
}
