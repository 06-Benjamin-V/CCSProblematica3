import { useId, useLayoutEffect, useRef } from 'preact/hooks';
import type { ContenidoPanel } from '@/data/panel/modelos';
import { fechaEdicion } from '@/lib/fechas';
import { rutas } from '@/lib/rutas';
import { srcFoto, tipos } from '../etiquetas';
import { Estado } from './Estado';
import s from './VistaRapida.module.css';

function editado(iso: string) {
  const fecha = fechaEdicion(iso);
  return /^\d/.test(fecha) ? `editado el ${fecha}` : `editado ${fecha.toLowerCase()}`;
}

export function VistaRapida({ contenido, alCerrar }: { contenido: ContenidoPanel; alCerrar: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => { dialogo.current?.showModal(); }, []);
  const fotos = contenido.fotos ?? (contenido.foto ? [contenido.foto] : []);
  const cantidad = fotos.length === 1 ? '1 foto' : `${fotos.length} fotos`;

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
        <h2 id={id}>{contenido.titulo}</h2>
        <div class={s.meta}>
          <Estado estado={contenido.estado} />
          <p>{tipos[contenido.tipo].nombre} · {cantidad} · {editado(contenido.actualizado)}</p>
        </div>
      </div>
      {fotos.length > 0 && (
        <ul class={s.fotos}>
          {fotos.slice(0, 4).map((foto, indice) => (
            <li key={indice}><img src={srcFoto(foto)} alt={foto.alt} width={204} height={140} /></li>
          ))}
        </ul>
      )}
      <div class={s.acciones}>
        <a class="boton boton--primary" href={rutas.panel.editar(contenido.tipo, contenido.id)}>Editar álbum</a>
      </div>
    </dialog>
  );
}
