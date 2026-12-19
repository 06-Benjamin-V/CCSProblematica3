import { useEffect } from 'preact/hooks';
import { Icono } from './Icono';
import s from './AvisoBreve.module.css';

export interface Aviso {
  readonly titulo: string;
  readonly detalle: string;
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
        <div class={s.aviso}>
          <Icono nombre="listo" medida={24} />
          <p><strong>{aviso.titulo}</strong>{aviso.detalle}</p>
        </div>
      )}
    </div>
  );
}
