import type { EstadoContenido } from '@/data/panel/modelos';
import { Icono, type NombreIcono } from './Icono';
import s from './Estado.module.css';

const estados: Record<EstadoContenido, { nombre: string; icono: NombreIcono }> = {
  publicado: { nombre: 'Publicado', icono: 'listo' },
  borrador: { nombre: 'Borrador', icono: 'editar' },
  revision: { nombre: 'En revisión', icono: 'reloj' },
  retirado: { nombre: 'Retirado', icono: 'alerta' },
};

export const nombreEstado = (estado: EstadoContenido) => estados[estado].nombre;

/** Estado editorial (RF-11): icono y palabra, nunca solo color. */
export function Estado({ estado }: { estado: EstadoContenido }) {
  return (
    <span class={s.estado} data-estado={estado}>
      <Icono nombre={estados[estado].icono} medida={16} />
      {estados[estado].nombre}
    </span>
  );
}
