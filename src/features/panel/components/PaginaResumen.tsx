import { obtenerResumen } from '@/data/panel/consultas';
import { usePanel } from '../contexto';
import { useDatos } from '../ganchos';
import { Marco } from './Marco';
import { ResumenEscritorio } from './ResumenEscritorio';
import { ResumenMovil } from './ResumenMovil';

export function PaginaResumen() {
  return <Marco seccion="resumen" titulo="Resumen"><Resumen /></Marco>;
}

function saludar() {
  const hora = new Date().getHours();
  if (hora >= 5 && hora < 12) return 'Buenos días';
  return hora >= 12 && hora < 20 ? 'Buenas tardes' : 'Buenas noches';
}

function Resumen() {
  const { cuenta, escritorio } = usePanel();
  const { datos, error } = useDatos(() => obtenerResumen(cuenta.escuelaId), [cuenta]);
  if (error) return <p role="alert">No pudimos cargar el resumen. Vuelve a intentarlo en un momento.</p>;
  if (!datos) return null;
  const Vista = escritorio ? ResumenEscritorio : ResumenMovil;
  return <Vista saludo={saludar()} resumen={datos} />;
}
