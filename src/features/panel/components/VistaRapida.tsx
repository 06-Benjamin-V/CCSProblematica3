import type { ComponentChildren } from 'preact';
import { useId, useLayoutEffect, useRef } from 'preact/hooks';
import type { ContenidoPanel, EstadoContenido, VideoPanel } from '@/data/panel/modelos';
import { reloj } from '@/lib/duracion';
import { editadoHace, fechaEdicion } from '@/lib/fechas';
import { rutas } from '@/lib/rutas';
import { srcFoto, tipos } from '../etiquetas';
import { Estado } from './Estado';
import s from './VistaRapida.module.css';

function editado(iso: string) {
  const fecha = fechaEdicion(iso);
  return /^\d/.test(fecha) ? `editado el ${fecha}` : `editado ${fecha.toLowerCase()}`;
}

export const visibilidades = { publico: 'Público', 'no-listado': 'No listado' } as const;

interface PropsLateral {
  titulo: string;
  estado: EstadoContenido;
  detalle: string;
  acciones: ComponentChildren;
  alCerrar: () => void;
  children: ComponentChildren;
}

function Lateral({ titulo, estado, detalle, acciones, alCerrar, children }: PropsLateral) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => { dialogo.current?.showModal(); }, []);

  return (
    <dialog
      ref={dialogo}
      class={s.vista}
      aria-labelledby={id}
      onClose={alCerrar}
      onClick={evento => { if (evento.target === evento.currentTarget) evento.currentTarget.close(); }}
    >
      <div class={s.encabezado}>
        <p>Vista rápida</p>
        <button type="button" class="boton boton--ghost" onClick={() => dialogo.current?.close()}>Cerrar</button>
      </div>
      <div class={s.titulo}>
        <h2 id={id}>{titulo}</h2>
        <div class={s.meta}>
          <Estado estado={estado} />
          <p>{detalle}</p>
        </div>
      </div>
      {children}
      <div class={s.acciones}>{acciones}</div>
    </dialog>
  );
}

export function VistaRapida({ contenido, alCerrar }: { contenido: ContenidoPanel; alCerrar: () => void }) {
  const fotos = contenido.fotos ?? (contenido.foto ? [contenido.foto] : []);
  const cantidad = fotos.length === 1 ? '1 foto' : `${fotos.length} fotos`;

  return (
    <Lateral
      titulo={contenido.titulo}
      estado={contenido.estado}
      detalle={`${tipos[contenido.tipo].nombre} · ${cantidad} · ${editado(contenido.actualizado)}`}
      acciones={<a class="boton boton--primary" href={rutas.panel.editar(contenido.tipo, contenido.id)}>Editar álbum</a>}
      alCerrar={alCerrar}
    >
      {fotos.length > 0 && (
        <ul class={s.fotos}>
          {fotos.slice(0, 4).map((foto, indice) => (
            <li key={indice}><img src={srcFoto(foto)} alt={foto.alt} width={204} height={140} /></li>
          ))}
        </ul>
      )}
    </Lateral>
  );
}

export function VistaVideo({ video, alCerrar }: { video: VideoPanel; alCerrar: () => void }) {
  return (
    <Lateral
      titulo={video.titulo}
      estado={video.estado}
      detalle={`${reloj(video.duracionSegundos)} · ${visibilidades[video.visibilidad]} · subido ${editadoHace(video.subido)}`}
      acciones={(
        <>
          {video.youtube && <a class="boton boton--secondary" href={video.youtube} target="_blank" rel="noopener">Abrir en YouTube</a>}
          {video.publicacion && <a class="boton boton--primary" href={rutas.publicacion(video.publicacion.id)}>Ver en la publicación</a>}
        </>
      )}
      alCerrar={alCerrar}
    >
      <img class={s.portada} src={srcFoto(video.portada)} alt="" width={416} height={234} />
      {video.publicacion && <p class={s.nota}>Se usa en «{video.publicacion.titulo}».</p>}
    </Lateral>
  );
}
