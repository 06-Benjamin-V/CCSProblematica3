import { useState } from 'preact/hooks';
import { Icono } from '../Icono';
import { Ventana } from '../Ventana';
import s from './Editor.module.css';

export function RevisarPublicar({ alPublicar, alCerrar }: { alPublicar: () => Promise<void>; alCerrar: () => void }) {
  const [enviando, enviar] = useState(false);
  const [error, fallar] = useState(false);

  return (
    <Ventana titulo="Revisar y publicar" compacta alCerrar={alCerrar}>
      <p class="ventana__texto">Confirma la revisión de los datos y recursos antes de publicar.</p>
      <div class={s.revision}>
        <Icono nombre="info" />
        <p><strong>Revisión del contenido</strong>Comprueba el título, la autoría y la accesibilidad de los bloques.</p>
      </div>
      {error && <p class={s.fallo} role="alert">No pudimos publicar. Revisa tu conexión y vuelve a intentarlo.</p>}
      <div class="ventana__acciones">
        <button type="button" class="boton boton--secondary" onClick={alCerrar}>Volver al editor</button>
        <button
          type="button"
          class="boton boton--primary"
          disabled={enviando}
          onClick={async () => {
            enviar(true);
            fallar(false);
            try { await alPublicar(); } catch { fallar(true); enviar(false); }
          }}
        >
          {enviando ? 'Publicando…' : 'Publicar'}
        </button>
      </div>
    </Ventana>
  );
}
