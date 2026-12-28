import { useEffect, useRef, useState } from 'preact/hooks';
import { esConflicto, guardarDocumento, noExiste, publicarDocumento } from '@/data/panel/consultas';
import { borrarCopia, guardarCopia, leerCopia } from '@/data/panel/copias';
import type { Cuenta, DocumentoEditor } from '@/data/panel/modelos';

export interface EstadoGuardado {
  /** `conflicto`: otra persona guardó antes. `eliminado`: el contenido ya no existe. */
  readonly tipo: 'guardado' | 'guardando' | 'error' | 'conflicto' | 'eliminado';
  /** Con `equipo`, falta enviarlo al servidor. */
  readonly en: 'servidor' | 'equipo';
  readonly fecha: string;
}

const PAUSA = 800;
const REINTENTO = 30_000;

export function useAutoguardado(cuenta: Cuenta, documento: DocumentoEditor) {
  const [estado, cambiar] = useState<EstadoGuardado>(() => ({
    tipo: 'guardado', en: leerCopia(cuenta, documento.id) ? 'equipo' : 'servidor', fecha: documento.guardado,
  }));
  const primero = useRef(true);
  const actual = useRef(documento);
  actual.current = documento;
  const version = useRef(documento.version);
  // De a uno: dos guardados a la vez chocarían entre sí.
  const cola = useRef<Promise<unknown>>(Promise.resolve());
  const detenido = useRef(false);

  const enCola = <T>(accion: () => Promise<T>) => {
    const turno = cola.current.then(accion);
    cola.current = turno.catch(() => {});
    return turno;
  };

  /** Si el servidor tiene otra versión, se deja de guardar hasta que la persona decida. */
  const detenerSiCambio = (error: unknown) => {
    const tipo = esConflicto(error) ? 'conflicto' : noExiste(error) ? 'eliminado' : undefined;
    if (!tipo) return false;
    detenido.current = true;
    cambiar(anterior => ({ ...anterior, tipo }));
    return true;
  };

  const guardar = () => enCola(async () => {
    if (detenido.current) return;
    const enviado = actual.current;
    try {
      const fecha = await guardarDocumento(cuenta, { ...enviado, version: version.current });
      version.current = fecha;
      borrarCopia(cuenta, enviado.id);
      if (actual.current === enviado) cambiar({ tipo: 'guardado', en: 'servidor', fecha });
    } catch (error) {
      if (detenerSiCambio(error)) return;
      const fecha = new Date().toISOString();
      try {
        guardarCopia(cuenta, { ...enviado, guardado: fecha, version: version.current });
        if (actual.current === enviado) cambiar({ tipo: 'guardado', en: 'equipo', fecha });
      } catch {
        cambiar(anterior => ({ ...anterior, tipo: 'error' }));
      }
    }
  });

  const publicar = () => enCola(async () => {
    try {
      await publicarDocumento(cuenta, { ...actual.current, version: version.current });
      detenido.current = true;
      borrarCopia(cuenta, actual.current.id);
      cambiar(anterior => ({ ...anterior, tipo: 'guardado', en: 'servidor' }));
    } catch (error) {
      detenerSiCambio(error);
      throw error;
    }
  });

  useEffect(() => {
    if (primero.current) { primero.current = false; return; }
    if (detenido.current) return;
    cambiar(anterior => ({ ...anterior, tipo: 'guardando' }));
    const espera = setTimeout(guardar, PAUSA);
    return () => clearTimeout(espera);
  }, [documento]);

  // Lo que quedó en este equipo se envía apenas se pueda.
  const porEnviar = estado.tipo === 'error' || (estado.tipo === 'guardado' && estado.en === 'equipo');
  useEffect(() => {
    if (!porEnviar) return;
    const reintentar = () => { if (navigator.onLine) guardar(); };
    reintentar();
    const intervalo = setInterval(reintentar, REINTENTO);
    addEventListener('online', reintentar);
    return () => { clearInterval(intervalo); removeEventListener('online', reintentar); };
  }, [porEnviar]);

  useEffect(() => {
    if (estado.tipo === 'guardado' || detenido.current) return;
    const avisar = (evento: BeforeUnloadEvent) => evento.preventDefault();
    addEventListener('beforeunload', avisar);
    return () => removeEventListener('beforeunload', avisar);
  }, [estado.tipo]);

  return { estado, publicar };
}
