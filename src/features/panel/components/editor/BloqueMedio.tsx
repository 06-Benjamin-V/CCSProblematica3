import type { VNode } from 'preact';
import { useId } from 'preact/hooks';
import type { BloqueEditor } from '@/data/panel/modelos';
import { reloj } from '@/lib/duracion';
import { Reproductor } from './Reproductor';
import s from './Bloques.module.css';

type Medio = Extract<BloqueEditor, { tipo: 'video' | 'audio' }>;

interface Props {
  bloque: Medio;
  seleccionado: boolean;
  herramientas: VNode;
  alCambiar: (bloque: Medio) => void;
}

export function BloqueMedio({ bloque, seleccionado, herramientas, alCambiar }: Props) {
  const id = useId();
  const { medio } = bloque;
  const video = bloque.tipo === 'video';

  return (
    <div class={s.medio}>
      {seleccionado && <div class={`${s.barra} ${s.barraDerecha}`}>{herramientas}</div>}
      {video
        ? (
          <div class={s.video}>
            <video src={medio.src} controls preload="metadata" aria-label={medio.nombre} />
            <span class={s.etiquetaCredito}>Tamaño fijo · 16:9</span>
          </div>
        )
        : <Reproductor medio={medio} />}
      <div class={s.pieMedio}>
        <input
          class={s.pie}
          value={bloque.pie}
          aria-label={video ? 'Pie del video' : 'Pie del audio'}
          placeholder={video ? 'Agrega un pie del video (opcional)' : 'Agrega un pie del audio (opcional)'}
          onInput={evento => alCambiar({ ...bloque, pie: evento.currentTarget.value })}
        />
        {medio.duracionSegundos > 0 && <span>{reloj(medio.duracionSegundos)}</span>}
      </div>
      {seleccionado && (
        <div class={`campo ${s.detalles}`}>
          <label for={`${id}-transcripcion`}>Transcripción</label>
          <textarea
            id={`${id}-transcripcion`}
            value={medio.transcripcion}
            aria-describedby={`${id}-transcripcion-ayuda`}
            onInput={evento => alCambiar({ ...bloque, medio: { ...medio, transcripcion: evento.currentTarget.value } })}
          />
          <p id={`${id}-transcripcion-ayuda`} class={s.ayuda}>
            {video ? 'Lo que se dice en el video, para quienes no pueden escucharlo.' : 'Lo que se escucha, para quienes no pueden oírlo.'} Separa los párrafos con una línea en blanco.
          </p>
        </div>
      )}
    </div>
  );
}
