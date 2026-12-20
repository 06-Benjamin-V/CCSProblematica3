import { useId } from 'preact/hooks';
import type { CreditoImagen } from '@/data/panel/modelos';
import s from './Bloques.module.css';

const licencias = ['CC BY 4.0', 'CC BY-SA 4.0', 'CC BY-NC 4.0', 'CC0 (dominio público)', 'Con permiso de la persona autora'];

export const textoCredito = (credito: CreditoImagen) => `Foto: ${credito.autor.trim() || '…'} · ${credito.licencia}`;

export function Credito({ credito, alCambiar }: { credito?: CreditoImagen; alCambiar: (credito?: CreditoImagen) => void }) {
  const id = useId();
  const cambiar = (campo: keyof CreditoImagen, valor: string) => credito && alCambiar({ ...credito, [campo]: valor });

  return (
    <div class={s.credito}>
      <div class={s.creditoEncabezado}>
        <p id={`${id}-titulo`}>
          <strong>Imagen con otra autoría o licencia</strong>
          Actívalo solo si la imagen no es de elaboración propia.
        </p>
        <button
          type="button"
          role="switch"
          class={s.interruptor}
          aria-checked={Boolean(credito)}
          aria-labelledby={`${id}-titulo`}
          onClick={() => alCambiar(credito ? undefined : { autor: '', licencia: licencias[0]!, enlace: '' })}
        >
          <span aria-hidden="true" />{credito ? 'Sí' : 'No'}
        </button>
      </div>
      {credito && (
        <div class={s.creditoCampos}>
          <div class="campo">
            <label for={`${id}-autor`}>Autor o fuente</label>
            <input id={`${id}-autor`} value={credito.autor} aria-describedby={`${id}-autor-ayuda`} onInput={evento => cambiar('autor', evento.currentTarget.value)} />
            <p id={`${id}-autor-ayuda`} class={s.ayuda}>Nombre de la persona o institución.</p>
          </div>
          <div class="campo">
            <label for={`${id}-licencia`}>Licencia</label>
            <select id={`${id}-licencia`} value={credito.licencia} onChange={evento => cambiar('licencia', evento.currentTarget.value)}>
              {licencias.map(licencia => <option key={licencia}>{licencia}</option>)}
            </select>
          </div>
          <div class="campo">
            <label for={`${id}-enlace`}>Enlace a la original (opcional)</label>
            <input id={`${id}-enlace`} type="url" inputMode="url" value={credito.enlace} placeholder="https://" onInput={evento => cambiar('enlace', evento.currentTarget.value)} />
          </div>
          <p class={s.ayuda}>Así se verá sobre la imagen</p>
          <span class={s.etiquetaCredito}>{textoCredito(credito)}</span>
        </div>
      )}
    </div>
  );
}
