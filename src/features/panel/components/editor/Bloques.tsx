import { useEffect, useRef, useState } from 'preact/hooks';
import { nuevoId } from '@/data/panel/documentos';
import type { BloqueEditor, ImagenEditor, MedioEditor, TipoContenido } from '@/data/panel/modelos';
import { Icono, type NombreIcono } from '../Icono';
import { BloqueFoto } from './BloqueFoto';
import { BloqueGaleria } from './BloqueGaleria';
import { BloqueMedio } from './BloqueMedio';
import { BloqueTexto } from './BloqueTexto';
import { copiarBloque, desplazarAlArrastrar, mover, nombreBloque } from './operaciones';
import s from './Bloques.module.css';

const TIPO_ARRASTRE = 'application/x-trafkintu-bloque';

interface Props {
  tipo: TipoContenido;
  bloques: readonly BloqueEditor[];
  alCambiar: (bloques: readonly BloqueEditor[]) => void;
  alSubirImagen: (archivo: File) => Promise<ImagenEditor>;
  alSubirMedio: (archivo: File, tipo: 'audio' | 'video') => Promise<MedioEditor>;
  alAnunciar: (mensaje: string) => void;
}

interface Foco {
  readonly id: string;
  readonly selector?: string;
}

export function Bloques({ tipo, bloques, alCambiar, alSubirImagen, alSubirMedio, alAnunciar }: Props) {
  const [seleccionado, seleccionar] = useState<string | null>(null);
  const [destino, marcarDestino] = useState<number | null>(null);
  const arrastrado = useRef<string | null>(null);
  const detenerDesplazamiento = useRef<(() => void) | null>(null);
  const foco = useRef<Foco | null>(null);
  const aplazada = useRef(false);
  const lista = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!foco.current) return;
    const { id, selector = '[contenteditable], input, button' } = foco.current;
    foco.current = null;
    lista.current?.querySelector<HTMLElement>(`[data-bloque="${id}"] ${selector}`)?.focus();
  });

  const cambiarBloque = (nuevo: BloqueEditor) => alCambiar(bloques.map(bloque => (bloque.id === nuevo.id ? nuevo : bloque)));

  const fijas = tipo === 'ficha' ? 1 : 0;

  const moverBloque = (desde: number, hasta: number, accion?: string) => {
    if (desde < fijas || hasta < fijas || hasta >= bloques.length || desde === hasta) return;
    const bloque = bloques[desde]!;
    alCambiar(mover(bloques, desde, hasta));
    foco.current = { id: bloque.id, selector: accion && `[data-accion="${accion}"]` };
    alAnunciar(`Bloque movido al lugar ${hasta + 1} de ${bloques.length}`);
  };

  const reemplazarFoto = async (bloque: Extract<BloqueEditor, { tipo: 'foto' }>, archivo: File) => {
    try {
      cambiarBloque({ ...bloque, imagen: await alSubirImagen(archivo), credito: undefined });
      seleccionar(bloque.id);
      foco.current = { id: bloque.id, selector: 'input[required]' };
    } catch {
      alAnunciar('No pudimos subir la fotografía. Vuelve a intentarlo.');
    }
  };

  const insertar = (bloque: BloqueEditor, enfocar?: string) => {
    const posicion = seleccionado ? bloques.findIndex(item => item.id === seleccionado) + 1 : bloques.length;
    alCambiar([...bloques.slice(0, posicion), bloque, ...bloques.slice(posicion)]);
    seleccionar(bloque.id);
    foco.current = { id: bloque.id, selector: enfocar };
  };

  const posicionDestino = (y: number) => {
    const filas = [...lista.current!.querySelectorAll<HTMLElement>(':scope > [data-bloque]')];
    const indice = filas.findIndex(fila => {
      const caja = fila.getBoundingClientRect();
      return y < caja.top + caja.height / 2;
    });
    return Math.max(indice === -1 ? filas.length : indice, fijas);
  };

  const terminarArrastre = () => {
    arrastrado.current = null;
    marcarDestino(null);
    detenerDesplazamiento.current?.();
    detenerDesplazamiento.current = null;
  };

  const empezarArrastre = (id: string) => {
    arrastrado.current = id;
    detenerDesplazamiento.current = desplazarAlArrastrar();
  };

  useEffect(() => terminarArrastre, []);

  return (
    <div
      ref={lista}
      class={s.bloques}
      onDragOver={evento => {
        if (!arrastrado.current) return;
        evento.preventDefault();
        evento.dataTransfer!.dropEffect = 'move';
        marcarDestino(posicionDestino(evento.clientY));
      }}
      onDragLeave={evento => {
        if (!lista.current!.contains(evento.relatedTarget as Node | null)) marcarDestino(null);
      }}
      onDrop={evento => {
        if (!arrastrado.current) return;
        evento.preventDefault();
        const desde = bloques.findIndex(item => item.id === arrastrado.current);
        let hasta = posicionDestino(evento.clientY);
        if (desde < hasta) hasta -= 1;
        terminarArrastre();
        moverBloque(desde, hasta);
      }}
    >
      {bloques.map((bloque, posicion) => {
        const nombre = nombreBloque(bloque);
        const unico = bloque.tipo === 'galeria' && tipo === 'album';
        const fija = posicion < fijas;
        const herramientas = (
          <div class={s.herramientas} role="group" aria-label={`Acciones del bloque: ${nombre}`}>
            <button type="button" data-accion="subir" aria-label="Subir bloque" title="Subir" disabled={posicion <= fijas} onClick={() => moverBloque(posicion, posicion - 1, 'subir')}>
              <span class={s.arriba}><Icono nombre="flecha" /></span>
            </button>
            <button type="button" data-accion="bajar" aria-label="Bajar bloque" title="Bajar" disabled={posicion === bloques.length - 1} onClick={() => moverBloque(posicion, posicion + 1, 'bajar')}>
              <span class={s.abajo}><Icono nombre="flecha" /></span>
            </button>
            {!unico && (
              <>
                <button
                  type="button"
                  aria-label="Duplicar bloque"
                  title="Duplicar"
                  onClick={() => {
                    const copia = copiarBloque(bloque);
                    alCambiar([...bloques.slice(0, posicion + 1), copia, ...bloques.slice(posicion + 1)]);
                    seleccionar(copia.id);
                    foco.current = { id: copia.id, selector: '[aria-label="Duplicar bloque"]' };
                    alAnunciar('Bloque duplicado');
                  }}
                >
                  <Icono nombre="duplicar" />
                </button>
                <button
                  type="button"
                  aria-label="Eliminar bloque"
                  title="Eliminar"
                  onClick={() => {
                    const vecino = bloques[posicion + 1] ?? bloques[posicion - 1];
                    alCambiar(bloques.filter(item => item.id !== bloque.id));
                    seleccionar(vecino?.id ?? null);
                    if (vecino) foco.current = { id: vecino.id };
                    alAnunciar(`Se eliminó el bloque: ${nombre}`);
                  }}
                >
                  <Icono nombre="eliminar" />
                </button>
              </>
            )}
          </div>
        );
        const activo = bloque.id === seleccionado;
        return (
          <div
            key={bloque.id}
            class={s.fila}
            data-bloque={bloque.id}
            data-destino={destino === posicion ? 'antes' : destino === bloques.length && posicion === bloques.length - 1 ? 'despues' : undefined}
          >
            {fija ? <span /> : (
            <span
              class={s.manilla}
              draggable
              aria-hidden="true"
              title="Arrastra para mover"
              onDragStart={evento => {
                empezarArrastre(bloque.id);
                evento.dataTransfer!.setData(TIPO_ARRASTRE, bloque.id);
                evento.dataTransfer!.effectAllowed = 'move';
                evento.dataTransfer!.setDragImage(evento.currentTarget.parentElement!, 16, 16);
              }}
              onDragEnd={terminarArrastre}
            >
              <Icono nombre="arrastrar" medida={18} />
            </span>
            )}
            <div
              class={s.bloque}
              data-seleccionado={activo}
              // Seleccionar al presionar una foto mueve el mosaico y cancela su arrastre.
              onPointerDown={evento => {
                aplazada.current = Boolean((evento.target as Element).closest('[draggable="true"]'));
                if (!aplazada.current) seleccionar(bloque.id);
              }}
              onFocusIn={() => { if (!aplazada.current) seleccionar(bloque.id); }}
              onClick={() => { aplazada.current = false; seleccionar(bloque.id); }}
              onDragEnd={() => { aplazada.current = false; seleccionar(bloque.id); }}
            >
              {bloque.tipo === 'texto' && <BloqueTexto bloque={bloque} seleccionado={activo} poema={tipo === 'poema'} formatos={tipo === 'publicacion' ? ['parrafo', 'subtitulo', 'cita'] : ['parrafo', 'subtitulo']} herramientas={herramientas} alCambiar={cambiarBloque} />}
              {bloque.tipo === 'foto' && (
                <BloqueFoto
                  bloque={bloque}
                  seleccionado={activo}
                  herramientas={fija ? undefined : herramientas}
                  alCambiar={cambiarBloque}
                  alReemplazar={fija ? archivo => reemplazarFoto(bloque, archivo) : undefined}
                />
              )}
              {(bloque.tipo === 'video' || bloque.tipo === 'audio') && <BloqueMedio bloque={bloque} seleccionado={activo} herramientas={herramientas} alCambiar={cambiarBloque} />}
              {bloque.tipo === 'galeria' && (
                <BloqueGaleria
                  bloque={bloque}
                  seleccionado={activo}
                  herramientas={herramientas}
                  alCambiar={cambiarBloque}
                  alSubir={archivos => Promise.all(archivos.map(alSubirImagen))}
                  alAnunciar={alAnunciar}
                />
              )}
            </div>
          </div>
        );
      })}

      <Insertador
        vacio={bloques.length === 0}
        soloTexto={tipo === 'poema' || tipo === 'ficha'}
        alInsertarTexto={() => insertar({ id: nuevoId(), tipo: 'texto', formato: 'parrafo', html: '' }, '[contenteditable]')}
        alInsertarFoto={async archivo => insertar({ id: nuevoId(), tipo: 'foto', imagen: await alSubirImagen(archivo), pie: '', tamano: 'mediana' }, 'input[required]')}
        alInsertarMedio={async (archivo, medio) => insertar({ id: nuevoId(), tipo: medio, medio: await alSubirMedio(archivo, medio), pie: '' }, 'input')}
        alAnunciar={alAnunciar}
      />
    </div>
  );
}

interface PropsInsertador {
  vacio: boolean;
  soloTexto: boolean;
  alInsertarTexto: () => void;
  alInsertarFoto: (archivo: File) => Promise<void>;
  alInsertarMedio: (archivo: File, tipo: 'audio' | 'video') => Promise<void>;
  alAnunciar: (mensaje: string) => void;
}

function Insertador({ vacio, soloTexto, alInsertarTexto, alInsertarFoto, alInsertarMedio, alAnunciar }: PropsInsertador) {
  const [abierto, abrir] = useState(false);
  const [subiendo, cambiarSubiendo] = useState(false);
  const archivos = useRef<Record<string, HTMLInputElement | null>>({});
  const visible = vacio || abierto;

  const subir = async (archivo: File | undefined, accion: (archivo: File) => Promise<void>) => {
    if (!archivo) return;
    cambiarSubiendo(true);
    try {
      await accion(archivo);
      abrir(false);
    } catch {
      alAnunciar('No pudimos subir el archivo. Vuelve a intentarlo.');
    } finally {
      cambiarSubiendo(false);
    }
  };

  const todas: readonly { clave: string; icono: NombreIcono; etiqueta: string; acepta?: string; accion?: (archivo: File) => Promise<void> }[] = [
    { clave: 'texto', icono: 'texto', etiqueta: 'Texto' },
    { clave: 'foto', icono: 'imagen', etiqueta: 'Fotografía', acepta: 'image/*', accion: alInsertarFoto },
    { clave: 'video', icono: 'video', etiqueta: 'Video', acepta: 'video/*', accion: archivo => alInsertarMedio(archivo, 'video') },
    { clave: 'audio', icono: 'audio', etiqueta: 'Audio', acepta: 'audio/*', accion: archivo => alInsertarMedio(archivo, 'audio') },
  ];
  const opciones = soloTexto ? todas.slice(0, 1) : todas;

  return (
    <div class={s.insertador}>
      {vacio && <p class={s.invitacion}>{soloTexto ? 'Comienza a escribir:' : 'Comienza a escribir o elige qué agregar:'}</p>}
      <div class={s.linea}>
        {visible
          ? (
            <div class={s.opcionesInsertar} role="group" aria-label="Agregar un bloque" aria-busy={subiendo}>
              {opciones.map(({ clave, icono, etiqueta, acepta, accion }) => (
                <span key={clave}>
                  <button
                    type="button"
                    disabled={subiendo}
                    onClick={() => {
                      if (!accion) { alInsertarTexto(); abrir(false); } else archivos.current[clave]?.click();
                    }}
                  >
                    <Icono nombre={icono} />{etiqueta}
                  </button>
                  {acepta && accion && (
                    <input
                      ref={elemento => { archivos.current[clave] = elemento; }}
                      class={s.oculto}
                      type="file"
                      accept={acepta}
                      tabIndex={-1}
                      aria-hidden="true"
                      onChange={evento => { subir(evento.currentTarget.files?.[0], accion); evento.currentTarget.value = ''; }}
                    />
                  )}
                </span>
              ))}
              {subiendo && <span class={s.subiendo} role="status">Subiendo…</span>}
            </div>
          )
          : (
            <button
              type="button"
              class={s.mas}
              aria-label={soloTexto ? 'Agregar un bloque de texto' : 'Agregar un bloque'}
              aria-expanded={soloTexto ? undefined : 'false'}
              onClick={() => (soloTexto ? alInsertarTexto() : abrir(true))}
            >
              <Icono nombre="mas" />
            </button>
          )}
      </div>
    </div>
  );
}
