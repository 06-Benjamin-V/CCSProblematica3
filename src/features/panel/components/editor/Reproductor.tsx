import { useEffect, useId, useRef, useState } from 'preact/hooks';
import type { MedioEditor } from '@/data/panel/modelos';
import { minutos, reloj } from '@/lib/duracion';
import { alCambiarTranscripciones } from '@/lib/preferencias';
import { Icono } from '../Icono';
import s from './Reproductor.module.css';

const velocidades = [1, 1.25, 1.5, 0.75];

interface Props {
  medio: MedioEditor;
  detalle?: string;
}

export function Reproductor({ medio, detalle }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const id = useId();
  const [sonando, cambiarSonando] = useState(false);
  const [actual, avanzar] = useState(0);
  const [total, medir] = useState(medio.duracionSegundos);
  const [velocidad, acelerar] = useState(1);
  const [transcripcion, mostrar] = useState(false);
  useEffect(() => alCambiarTranscripciones(mostrar), []);
  const texto = `${String(velocidad).replace('.', ',')}×`;

  return (
    <section class={s.reproductor} aria-labelledby={`${id}-titulo`}>
      <audio
        ref={audio}
        src={medio.src}
        preload="none"
        onPlay={() => cambiarSonando(true)}
        onPause={() => cambiarSonando(false)}
        onLoadedMetadata={evento => { if (Number.isFinite(evento.currentTarget.duration)) medir(evento.currentTarget.duration); }}
        onTimeUpdate={evento => avanzar(evento.currentTarget.currentTime)}
        onEnded={() => avanzar(0)}
      />
      <div class={s.encabezado}>
        <Icono nombre="audio" medida={22} />
        <h3 id={`${id}-titulo`}>Escuchar</h3>
        <p>{detalle ?? `${minutos(total)} min`}</p>
      </div>
      <div class={s.control}>
        <button
          type="button"
          class={s.reproducir}
          aria-label={`${sonando ? 'Pausar' : 'Reproducir'}: ${medio.nombre}`}
          onClick={() => (audio.current!.paused ? audio.current!.play() : audio.current!.pause())}
        >
          <Icono nombre={sonando ? 'pausa' : 'reproducir'} medida={24} />
        </button>
        <div class={s.pista}>
          <input
            type="range"
            min="0"
            max={Math.max(1, Math.round(total))}
            step="1"
            value={actual}
            aria-label={`Posición: ${medio.nombre}`}
            aria-valuetext={`${reloj(actual)} de ${reloj(total)}`}
            style={{ '--avance': `${(actual / Math.max(1, total)) * 100}%` }}
            onInput={evento => {
              const segundos = Number(evento.currentTarget.value);
              avanzar(segundos);
              audio.current!.currentTime = segundos;
            }}
          />
          <div class={s.tiempos}><span>{reloj(actual)}</span><span>{reloj(total)}</span></div>
        </div>
      </div>
      <div class={s.opciones}>
        <button
          type="button"
          class={s.velocidad}
          onClick={() => {
            const siguiente = velocidades[(velocidades.indexOf(velocidad) + 1) % velocidades.length]!;
            audio.current!.playbackRate = siguiente;
            acelerar(siguiente);
          }}
        >
          Velocidad {texto}
        </button>
        {medio.transcripcion && (
          <button type="button" class="boton boton--ghost" aria-expanded={transcripcion} aria-controls={`${id}-transcripcion`} onClick={() => mostrar(!transcripcion)}>
            <Icono nombre="transcripcion" />{transcripcion ? 'Ocultar transcripción' : 'Ver transcripción'}
          </button>
        )}
      </div>
      {medio.transcripcion && (
        <div id={`${id}-transcripcion`} class={s.transcripcion} role="region" aria-label="Transcripción" tabIndex={0} hidden={!transcripcion}>
          {medio.transcripcion.split(/\n{2,}/).map(parrafo => <p key={parrafo}>{parrafo}</p>)}
        </div>
      )}
    </section>
  );
}
