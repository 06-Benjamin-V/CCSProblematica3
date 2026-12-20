import { abrirDocumento } from '@/data/panel/consultas';
import type { TipoContenido } from '@/data/panel/modelos';
import { rutas } from '@/lib/rutas';
import { usePanel } from '../../contexto';
import { tipos } from '../../etiquetas';
import { useDatos } from '../../ganchos';
import { Marco } from '../Marco';
import { MensajePagina } from '../MensajePagina';
import { Editor } from './Editor';

export function PaginaEditor() {
  return <Marco seccion="contenidos" titulo="Editor" pantallaCompleta avisaConexion><Contenido /></Marco>;
}

const esTipo = (valor: string | null): valor is TipoContenido => Boolean(valor && valor in tipos);

const Aviso = ({ titulo, texto }: { titulo: string; texto: string }) => (
  <MensajePagina titulo={titulo} texto={texto} volver={{ href: rutas.panel.contenidos, etiqueta: 'Volver a contenidos' }} />
);

function Contenido() {
  const { cuenta, escritorio } = usePanel();
  const parametros = new URLSearchParams(location.search);
  const tipo = parametros.get('tipo');
  const id = parametros.get('id') ?? undefined;
  const { datos, error } = useDatos(async () => (esTipo(tipo) ? (await abrirDocumento(cuenta, tipo, id)) ?? null : null), [cuenta]);

  if (!escritorio) {
    return <Aviso titulo="Para editar, usa un computador" texto="El editor necesita una pantalla más grande. Lo que ya escribiste está guardado y te espera en el panel del computador." />;
  }
  if (error) return <Aviso titulo="No pudimos abrir el contenido" texto="Revisa tu conexión y vuelve a intentarlo." />;
  if (datos === undefined) return null;
  if (!datos) return <Aviso titulo="No encontramos este contenido" texto="Puede que se haya eliminado. Vuelve a la lista para elegir otro." />;
  return <Editor inicial={datos} />;
}
