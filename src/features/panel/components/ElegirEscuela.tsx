import type { EscuelaId } from '@/data/publico/modelos';
import { usePanel } from '../contexto';
import { escuelas } from '../etiquetas';
import { Selector } from './Selector';

const opciones = (Object.keys(escuelas) as EscuelaId[]).map(valor => ({ valor, etiqueta: escuelas[valor].nombre }));

/** El administrador cambia aquí la escuela que muestra todo el panel. */
export function ElegirEscuela() {
  const { cuenta, verEscuela } = usePanel();
  return <Selector id="panel-escuela" etiqueta="Viendo" opciones={opciones} valor={cuenta.escuelaId} alCambiar={verEscuela} />;
}
