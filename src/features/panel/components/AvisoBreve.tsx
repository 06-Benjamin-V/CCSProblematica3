import { useEffect } from 'preact/hooks';
import { guardar, leerGuardado, borrarGuardado } from '@/lib/almacen';
import { Icono } from './Icono';
import s from './AvisoBreve.module.css';

export interface Aviso {
  readonly titulo: string;
  readonly detalle: string;
  readonly sinConexion?: boolean;
}

const claveAviso = 'trafkintu:panel:aviso';

export const dejarAviso = (aviso: Aviso) => guardar(claveAviso, aviso, 'sesion');

export function tomarAviso() {
  const aviso = leerGuardado<Aviso>(claveAviso, 'sesion');
  borrarGuardado(claveAviso);
  return aviso ?? null;
}

export function AvisoBreve({ aviso, alTerminar }: { aviso: Aviso | null; alTerminar: () => void }) {
  useEffect(() => {
    if (!aviso) return;
    const espera = setTimeout(alTerminar, 6000);
    return () => clearTimeout(espera);
  }, [aviso]);

  return (
    <div class={s.region} role="status">
      {aviso && (
        <div class={`${s.aviso} ${aviso.sinConexion ? s.oscuro : ''}`}>
          <Icono nombre={aviso.sinConexion ? 'sinConexion' : 'listo'} medida={24} />
          <p><strong>{aviso.titulo}</strong>{aviso.detalle}</p>
        </div>
      )}
    </div>
  );
}
