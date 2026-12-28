import { useEffect, useRef, useState } from 'preact/hooks';
import { guardarDocumento } from '@/data/panel/consultas';
import type { Cuenta, DocumentoEditor } from '@/data/panel/modelos';

export interface EstadoGuardado {
  readonly tipo: 'guardado' | 'guardando' | 'error';
  readonly fecha: string;
}

export function useAutoguardado(cuenta: Cuenta, documento: DocumentoEditor) {
  const [estado, cambiar] = useState<EstadoGuardado>({ tipo: 'guardado', fecha: documento.guardado });
  const primero = useRef(true);

  useEffect(() => {
    if (primero.current) { primero.current = false; return; }
    cambiar(anterior => ({ ...anterior, tipo: 'guardando' }));
    const espera = setTimeout(() => {
      guardarDocumento(cuenta, documento).then(
        fecha => cambiar({ tipo: 'guardado', fecha }),
        () => cambiar(anterior => ({ ...anterior, tipo: 'error' })),
      );
    }, 800);
    return () => clearTimeout(espera);
  }, [documento]);

  useEffect(() => {
    if (estado.tipo === 'guardado') return;
    const avisar = (evento: BeforeUnloadEvent) => evento.preventDefault();
    addEventListener('beforeunload', avisar);
    return () => removeEventListener('beforeunload', avisar);
  }, [estado.tipo]);

  return estado;
}
