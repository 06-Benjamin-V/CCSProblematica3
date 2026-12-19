import { abrirDocumento } from '@/data/panel/consultas';
import type { TipoContenido } from '@/data/panel/modelos';
import { rutas } from '@/lib/rutas';
import { usePanel } from '../../contexto';
import { tipos } from '../../etiquetas';
import { useDatos } from '../../ganchos';
import { Icono } from '../Icono';
import { Marco } from '../Marco';
import { Editor } from './Editor';
import s from './Editor.module.css';

export function PaginaEditor() {
  return <Marco seccion="contenidos" titulo="Editor" pantallaCompleta><Contenido /></Marco>;
}

const esTipo = (valor: string | null): valor is TipoContenido => Boolean(valor && valor in tipos);

interface PropsAviso {
  titulo: string;
  texto: string;
  volver?: { href: string; etiqueta: string };
}

export function Aviso({ titulo, texto, volver = { href: rutas.panel.contenidos, etiqueta: 'Volver a contenidos' } }: PropsAviso) {
  return (
    <div class={s.aviso}>
      <span class={s.circulo}><Icono nombre="editar" medida={24} /></span>
      <h1>{titulo}</h1>
      <p>{texto}</p>
      <a class="boton boton--primary" href={volver.href}>{volver.etiqueta}</a>
    </div>
  );
}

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
