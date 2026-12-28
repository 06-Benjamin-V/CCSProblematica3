import { useEffect, useState } from 'preact/hooks';
import { duplicarContenido, eliminarContenido, listarContenidos, retirarContenido } from '@/data/panel/consultas';
import type { ContenidoPanel } from '@/data/panel/modelos';
import { usePanel } from '../contexto';
import { useDatos } from '../ganchos';
import { AvisoBreve, tomarAviso, type Aviso } from './AvisoBreve';
import { ContenidosEscritorio } from './ContenidosEscritorio';
import { ContenidosMovil } from './ContenidosMovil';
import { Marco } from './Marco';

export interface AccionesContenido {
  readonly retirar: (contenido: ContenidoPanel) => Promise<void>;
  readonly eliminar: (contenido: ContenidoPanel) => Promise<void>;
  readonly duplicar: (contenido: ContenidoPanel) => Promise<void>;
}

export function PaginaContenidos() {
  return <Marco seccion="contenidos" titulo="Contenidos"><Contenidos /></Marco>;
}

function Contenidos() {
  const { cuenta, escritorio } = usePanel();
  const { datos, error, cambiar } = useDatos(() => listarContenidos(cuenta), [cuenta]);
  const [aviso, avisar] = useState<Aviso | null>(null);
  const cargado = Boolean(datos);

  // Después de montar la región del aviso, para que el lector de pantalla lo anuncie.
  useEffect(() => {
    const pendiente = cargado && tomarAviso();
    if (pendiente) avisar(pendiente);
  }, [cargado]);

  const recargar = async () => { const lista = await listarContenidos(cuenta); cambiar(() => lista); };

  const acciones: AccionesContenido = {
    retirar: async contenido => {
      await retirarContenido(cuenta, contenido.id);
      await recargar();
      avisar({ titulo: 'Contenido retirado del sitio', detalle: `«${contenido.titulo}» ya no se ve en el sitio público.` });
    },
    eliminar: async contenido => {
      await eliminarContenido(cuenta, contenido.id);
      await recargar();
      avisar({ titulo: 'Contenido eliminado', detalle: `«${contenido.titulo}» se eliminó de forma permanente.` });
    },
    duplicar: async contenido => {
      const copia = await duplicarContenido(cuenta, contenido);
      await recargar();
      avisar({ titulo: 'Contenido duplicado', detalle: `«${copia.titulo}» quedó como borrador.` });
    },
  };

  if (error) return <p role="alert">No pudimos cargar los contenidos. Vuelve a intentarlo en un momento.</p>;
  if (!datos) return null;
  return (
    <>
      {escritorio
        ? <ContenidosEscritorio contenidos={datos} acciones={acciones} />
        : <ContenidosMovil contenidos={datos} />}
      <AvisoBreve aviso={aviso} alTerminar={() => avisar(null)} />
    </>
  );
}
