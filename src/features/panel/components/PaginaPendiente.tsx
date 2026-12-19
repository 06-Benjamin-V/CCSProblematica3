import { rutas } from '@/lib/rutas';
import { Encabezado } from './Encabezado';
import { Marco } from './Marco';
import type { SeccionPanel } from './MenuLateral';

/** Página provisional de una sección que todavía no se construye. */
export function PaginaPendiente({ seccion, titulo }: { seccion: SeccionPanel; titulo: string }) {
  return (
    <Marco seccion={seccion} titulo={titulo}>
      <Encabezado titulo={titulo} texto="Esta sección todavía está en construcción." />
      <div><a class="boton boton--secondary" href={rutas.panel.resumen}>Volver al resumen</a></div>
    </Marco>
  );
}
