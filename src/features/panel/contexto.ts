import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { EscuelaPanel } from '@/data/panel/consultas';
import type { Ajustes, Aviso, ComentarioPendiente, Cuenta } from '@/data/panel/modelos';
import type { EscuelaId } from '@/data/publico/modelos';

/** Lo que comparten todas las páginas del panel. */
export interface Panel {
  readonly cuenta: Cuenta;
  readonly ajustes: Ajustes;
  readonly avisos: readonly Aviso[];
  readonly pendientes: readonly ComentarioPendiente[];
  readonly escuelas: readonly EscuelaPanel[];
  readonly escritorio: boolean;
  marcarLeidos(): void;
  actualizarPendientes(): Promise<void>;
  /** Solo para el administrador. */
  verEscuela(escuelaId: EscuelaId): void;
  abrir(ventana: 'crear' | 'ajustes' | 'computador'): void;
}

export const ContextoPanel = createContext<Panel | null>(null);

export function usePanel() {
  const panel = useContext(ContextoPanel);
  if (!panel) throw new Error('usePanel solo funciona dentro de <Marco>.');
  return panel;
}
