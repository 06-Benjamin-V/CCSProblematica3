import { useState } from 'preact/hooks';
import { guardarDocumento } from '@/data/panel/consultas';
import { borrarCopia } from '@/data/panel/copias';
import { nuevoId } from '@/data/panel/documentos';
import type { DocumentoEditor } from '@/data/panel/modelos';
import { rutas } from '@/lib/rutas';
import { usePanel } from '../../contexto';
import { VentanaEstado } from '../VentanaEstado';

/** El contenido cambió o se eliminó en el servidor mientras estaba abierto: no se sobrescribe nada. */
export function OtraVersion({ documento, eliminado }: { documento: DocumentoEditor; eliminado: boolean }) {
  const { cuenta } = usePanel();
  const [vuelta, reabrir] = useState(0);
  const [ocupado, ocupar] = useState(false);
  const [fallo, fallar] = useState(false);

  const guardarCopiaNueva = async () => {
    ocupar(true);
    fallar(false);
    const copia: DocumentoEditor = { ...documento, id: nuevoId(), estado: 'borrador', titulo: `${documento.titulo.trim() || 'Sin título'} (copia)`, version: undefined };
    try {
      await guardarDocumento(cuenta, copia);
      borrarCopia(cuenta, documento.id);
      location.assign(rutas.panel.editar(copia.tipo, copia.id));
    } catch {
      fallar(true);
      ocupar(false);
    }
  };
  const descartar = () => {
    borrarCopia(cuenta, documento.id);
    location.assign(eliminado ? rutas.panel.contenidos : rutas.panel.editar(documento.tipo, documento.id));
  };

  return (
    // Con Escape vuelve a abrirse: hay que elegir, porque ya no se está guardando.
    <VentanaEstado
      key={vuelta}
      icono="alerta"
      tono="alerta"
      titulo={eliminado ? 'Este contenido se eliminó' : 'Hay una versión más reciente'}
      texto={eliminado
        ? 'Otra persona lo eliminó mientras lo editabas. Puedes guardar lo que escribiste como un borrador nuevo.'
        : 'Otra persona guardó cambios mientras editabas. Puedes abrir esa versión o guardar la tuya como un borrador nuevo.'}
      detalle={fallo && <p class="campo__error" role="alert">No pudimos guardar la copia. Inténtalo otra vez.</p>}
      alCerrar={() => reabrir(vuelta + 1)}
    >
      <button type="button" class="boton boton--secondary" disabled={ocupado} onClick={descartar}>{eliminado ? 'Descartar lo mío' : 'Abrir la más reciente'}</button>
      <button type="button" class="boton boton--primary" disabled={ocupado} onClick={guardarCopiaNueva}>{ocupado ? 'Guardando…' : 'Guardar la mía como copia'}</button>
    </VentanaEstado>
  );
}
