import type { VNode } from 'preact';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { BloqueEditor, FormatoTexto } from '@/data/panel/modelos';
import { Segmentos } from './Segmentos';
import { enlaceValido, limpiarHtml } from './texto';
import s from './Bloques.module.css';

type Texto = Extract<BloqueEditor, { tipo: 'texto' }>;

const etiquetas: Record<FormatoTexto, string> = { parrafo: 'Párrafo', subtitulo: 'Subtítulo', cita: 'Cita' };
const indicaciones: Record<FormatoTexto, string> = { parrafo: 'Escribe aquí', subtitulo: 'Escribe un subtítulo', cita: 'Escribe la cita' };

interface Props {
  bloque: Texto;
  seleccionado: boolean;
  poema: boolean;
  formatos: readonly FormatoTexto[];
  herramientas: VNode;
  alCambiar: (bloque: Texto) => void;
}

const vacio = (elemento: HTMLElement) => !elemento.textContent?.trim() && !elemento.querySelector('li');

export function BloqueTexto({ bloque, seleccionado, poema, formatos, herramientas, alCambiar }: Props) {
  const editable = useRef<HTMLDivElement>(null);
  const rango = useRef<Range | null>(null);
  const id = useId();
  const [sinTexto, marcarVacio] = useState(!bloque.html);
  const [activo, cambiarActivo] = useState({ negrita: false, lista: false });
  const [enlace, editarEnlace] = useState<string | null>(null);
  const cita = bloque.formato === 'cita';

  useLayoutEffect(() => {
    editable.current!.innerHTML = bloque.html;
    marcarVacio(vacio(editable.current!));
  }, []);

  useEffect(() => {
    if (!seleccionado) return;
    document.execCommand('defaultParagraphSeparator', false, 'p');
    const revisar = () => {
      const seleccion = getSelection();
      if (!seleccion?.rangeCount || !editable.current?.contains(seleccion.anchorNode)) return;
      cambiarActivo({ negrita: document.queryCommandState('bold'), lista: document.queryCommandState('insertUnorderedList') });
    };
    document.addEventListener('selectionchange', revisar);
    return () => document.removeEventListener('selectionchange', revisar);
  }, [seleccionado]);

  const publicar = () => {
    marcarVacio(vacio(editable.current!));
    if (editable.current!.innerHTML !== bloque.html) alCambiar({ ...bloque, html: editable.current!.innerHTML });
  };

  const aplicar = (comando: string, valor?: string) => {
    editable.current!.focus();
    document.execCommand(comando, false, valor);
    publicar();
  };

  const abrirEnlace = () => {
    const seleccion = getSelection();
    const actual = seleccion?.rangeCount ? seleccion.getRangeAt(0) : null;
    rango.current = actual && editable.current!.contains(actual.commonAncestorContainer) ? actual.cloneRange() : null;
    const ancla = (rango.current?.commonAncestorContainer.parentElement)?.closest('a');
    editarEnlace(ancla?.getAttribute('href') ?? 'https://');
  };

  const guardarEnlace = (direccion: string) => {
    const href = /^[a-z]+:/i.test(direccion) ? direccion.trim() : `https://${direccion.trim()}`;
    editarEnlace(null);
    if (!enlaceValido(href)) return;
    const seleccion = getSelection()!;
    editable.current!.focus();
    if (rango.current) { seleccion.removeAllRanges(); seleccion.addRange(rango.current); }
    if (seleccion.isCollapsed) {
      const ancla = document.createElement('a');
      ancla.href = href;
      ancla.textContent = href;
      document.execCommand('insertHTML', false, ancla.outerHTML);
    } else {
      document.execCommand('createLink', false, href);
    }
    publicar();
  };

  return (
    <div class={s.texto}>
      {seleccionado && (
        <div class={s.barra}>
          <div class={s.formatos}>
            <Segmentos
              etiqueta="Formato"
              opciones={formatos.map(valor => ({ valor, etiqueta: etiquetas[valor] }))}
              valor={bloque.formato}
              alCambiar={formato => { editarEnlace(null); alCambiar({ ...bloque, formato }); }}
            />
            <div class={s.estilos} role="group" aria-label="Estilo del texto" hidden={cita}>
              <button type="button" aria-pressed={activo.negrita} onMouseDown={evento => evento.preventDefault()} onClick={() => aplicar('bold')}>Negrita</button>
              <button type="button" aria-pressed={activo.lista} onMouseDown={evento => evento.preventDefault()} onClick={() => aplicar('insertUnorderedList')}>Lista</button>
              <button type="button" aria-expanded={enlace !== null} aria-controls={`${id}-enlace`} onMouseDown={evento => evento.preventDefault()} onClick={abrirEnlace}>Enlace</button>
            </div>
          </div>
          {herramientas}
        </div>
      )}
      {enlace !== null && (
        <form
          id={`${id}-enlace`}
          class={s.enlace}
          onSubmit={evento => { evento.preventDefault(); guardarEnlace(enlace); }}
          onKeyDown={evento => { if (evento.key === 'Escape') { evento.stopPropagation(); editarEnlace(null); editable.current!.focus(); } }}
        >
          <label for={`${id}-direccion`}>Dirección del enlace</label>
          <input id={`${id}-direccion`} type="url" inputMode="url" value={enlace} autoFocus onInput={evento => editarEnlace(evento.currentTarget.value)} />
          <button type="submit" class="boton boton--primary">Aplicar</button>
          <button type="button" class="boton boton--secondary" onClick={() => { editarEnlace(null); aplicar('unlink'); }}>Quitar enlace</button>
        </form>
      )}
      <div
        ref={editable}
        class={`${s.editable} ${bloque.formato === 'subtitulo' ? s.subtitulo : ''} ${cita ? s.cita : ''} ${poema ? s.poema : ''}`}
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-label={etiquetas[bloque.formato]}
        data-vacio={sinTexto}
        data-placeholder={indicaciones[bloque.formato]}
        onInput={publicar}
        onBlur={() => {
          if (!editable.current) return;
          const limpio = limpiarHtml(editable.current.innerHTML);
          if (limpio !== editable.current.innerHTML) editable.current.innerHTML = limpio;
          publicar();
        }}
        onPaste={evento => {
          evento.preventDefault();
          document.execCommand('insertText', false, evento.clipboardData?.getData('text/plain') ?? '');
        }}
      />
      {cita && (
        <input
          class={s.autorCita}
          type="text"
          aria-label="Autor de la cita"
          placeholder="Quién lo dijo (opcional)"
          value={bloque.autor ?? ''}
          onInput={evento => alCambiar({ ...bloque, autor: evento.currentTarget.value || undefined })}
        />
      )}
    </div>
  );
}
