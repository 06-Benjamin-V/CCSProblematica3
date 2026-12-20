import { useState } from 'preact/hooks';
import { Icono } from '../Icono';
import { Ventana } from '../Ventana';
import { VentanaEstado } from '../VentanaEstado';
import s from './Editor.module.css';

export function RevisarPublicar({ alPublicar, alCerrar }: { alPublicar: () => Promise<void>; alCerrar: () => void }) {
  const [enviando, enviar] = useState(false);
  const [error, fallar] = useState(false);

  const publicar = async () => {
    enviar(true);
    try { await alPublicar(); } catch { fallar(true); enviar(false); }
  };

  if (error) {
    return (
      <VentanaEstado
        icono="alerta"
        tono="alerta"
        titulo="No pudimos publicar"
        texto="El servicio no respondió. Tu contenido sigue en el editor y no perdiste nada."
        alCerrar={alCerrar}
      >
        <button type="button" class="boton boton--secondary" onClick={alCerrar}>Revisar más tarde</button>
        <button type="button" class="boton boton--primary" disabled={enviando} onClick={publicar}>{enviando ? 'Publicando…' : 'Reintentar'}</button>
      </VentanaEstado>
    );
  }

  return (
    <Ventana titulo="Revisar y publicar" compacta alCerrar={alCerrar}>
      <p class="ventana__texto">Confirma la revisión de los datos y recursos antes de publicar.</p>
      <div class={s.revision}>
        <Icono nombre="info" />
        <p><strong>Revisión del contenido</strong>Comprueba el título, la autoría y la accesibilidad de los bloques.</p>
      </div>
      <div class="ventana__acciones">
        <button type="button" class="boton boton--secondary" onClick={alCerrar}>Volver al editor</button>
        <button type="button" class="boton boton--primary" disabled={enviando} onClick={publicar}>{enviando ? 'Publicando…' : 'Publicar'}</button>
      </div>
    </Ventana>
  );
}
