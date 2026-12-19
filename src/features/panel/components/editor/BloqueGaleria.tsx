import type { VNode } from 'preact';
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import type { BloqueEditor, ImagenEditor } from '@/data/panel/modelos';
import { Icono } from '../Icono';
import { desplazarAlArrastrar, mover } from './operaciones';
import { Credito } from './Credito';
import { Segmentos } from './Segmentos';
import s from './Bloques.module.css';

type Galeria = Extract<BloqueEditor, { tipo: 'galeria' }>;

const TIPO_ARRASTRE = 'application/x-trafkintu-foto';

interface Props {
  bloque: Galeria;
  seleccionado: boolean;
  herramientas: VNode;
  alCambiar: (bloque: Galeria) => void;
  alSubir: (archivos: readonly File[]) => Promise<readonly ImagenEditor[]>;
  alAnunciar: (mensaje: string) => void;
}

export function BloqueGaleria({ bloque, seleccionado, herramientas, alCambiar, alSubir, alAnunciar }: Props) {
  const id = useId();
  const [elegida, elegir] = useState<string | null>(null);
  const [subiendo, cambiarSubiendo] = useState(false);
  const [destino, marcarDestino] = useState<number | null>(null);
  const arrastrada = useRef<number | null>(null);
  const detenerDesplazamiento = useRef<(() => void) | null>(null);

  const terminarArrastre = () => {
    arrastrada.current = null;
    marcarDestino(null);
    detenerDesplazamiento.current?.();
    detenerDesplazamiento.current = null;
  };

  useEffect(() => terminarArrastre, []);
  const { imagenes, portada } = bloque;
  const indice = imagenes.findIndex(imagen => imagen.id === elegida);
  const actual = imagenes[indice];

  const cambiarImagenes = (nuevas: readonly ImagenEditor[], nuevaPortada = portada) =>
    alCambiar({ ...bloque, imagenes: nuevas, portada: nuevas.some(imagen => imagen.id === nuevaPortada) ? nuevaPortada : nuevas[0]?.id });

  const moverFoto = (desde: number, hasta: number) => {
    if (hasta < 0 || hasta >= imagenes.length || desde === hasta) return;
    cambiarImagenes(mover(imagenes, desde, hasta));
    alAnunciar(`Fotografía movida al lugar ${hasta + 1} de ${imagenes.length}`);
  };

  const subir = async (archivos: readonly File[]) => {
    if (!archivos.length) return;
    cambiarSubiendo(true);
    try {
      const nuevas = await alSubir(archivos);
      cambiarImagenes([...imagenes, ...nuevas]);
      alAnunciar(nuevas.length === 1 ? 'Se agregó 1 fotografía' : `Se agregaron ${nuevas.length} fotografías`);
    } catch {
      alAnunciar('No pudimos subir las fotografías. Vuelve a intentarlo.');
    } finally {
      cambiarSubiendo(false);
    }
  };

  return (
    <div class={s.galeria}>
      {seleccionado && (
        <div class={s.barra}>
          <Segmentos
            etiqueta="Columnas"
            visible
            opciones={[2, 3, 4].map(valor => ({ valor: valor as 2 | 3 | 4, etiqueta: String(valor) }))}
            valor={bloque.columnas}
            alCambiar={columnas => alCambiar({ ...bloque, columnas })}
          />
          {herramientas}
        </div>
      )}
      <ul class={s.mosaico} style={{ '--columnas': bloque.columnas }} aria-label="Fotografías del álbum">
        {imagenes.map((imagen, posicion) => (
          <li
            key={imagen.id}
            class={s.tesela}
            data-destino={destino === posicion}
            draggable
            onDragStart={evento => {
              arrastrada.current = posicion;
              detenerDesplazamiento.current = desplazarAlArrastrar();
              evento.dataTransfer!.setData(TIPO_ARRASTRE, imagen.id);
              evento.dataTransfer!.effectAllowed = 'move';
              evento.stopPropagation();
            }}
            onDragOver={evento => {
              if (!evento.dataTransfer?.types.includes(TIPO_ARRASTRE)) return;
              evento.preventDefault();
              evento.stopPropagation();
              marcarDestino(posicion);
            }}
            onDragLeave={() => marcarDestino(null)}
            onDrop={evento => {
              if (arrastrada.current === null) return;
              evento.preventDefault();
              evento.stopPropagation();
              moverFoto(arrastrada.current, posicion);
              terminarArrastre();
            }}
            onDragEnd={terminarArrastre}
          >
            <button
              type="button"
              class={s.miniatura}
              aria-pressed={imagen.id === elegida}
              aria-controls={`${id}-detalle`}
              onClick={() => elegir(imagen.id === elegida ? null : imagen.id)}
            >
              <img src={imagen.src} alt="" draggable={false} />
              <span class={s.oculto}>
                Fotografía {posicion + 1}{imagen.id === portada ? ', portada' : ''}{imagen.alt.trim() ? `: ${imagen.alt}` : ', sin texto alternativo'}
              </span>
            </button>
            {imagen.id === portada && <span class={s.portada} aria-hidden="true">Portada</span>}
            {!imagen.alt.trim() && <span class={s.sinAlt} aria-hidden="true"><Icono nombre="alerta" medida={16} /></span>}
            <span class={s.manillaFoto} aria-hidden="true"><Icono nombre="arrastrar" medida={16} /></span>
          </li>
        ))}
        <li>
          <label class={s.anadir} data-subiendo={subiendo}>
            <Icono nombre="mas" />
            <strong>{subiendo ? 'Subiendo…' : 'Añadir fotografías'}</strong>
            <span>Arrastra para ordenar</span>
            <input
              class={s.oculto}
              type="file"
              accept="image/*"
              multiple
              disabled={subiendo}
              onChange={evento => { subir([...evento.currentTarget.files ?? []]); evento.currentTarget.value = ''; }}
            />
          </label>
        </li>
      </ul>

      {actual && (
        <div id={`${id}-detalle`} class={s.detalleFoto}>
          <div class="campo">
            <label for={`${id}-alt`}>Texto alternativo de la fotografía {indice + 1} (obligatorio)</label>
            <input
              id={`${id}-alt`}
              value={actual.alt}
              required
              aria-invalid={!actual.alt.trim()}
              onInput={evento => cambiarImagenes(imagenes.map(imagen => (imagen.id === actual.id ? { ...imagen, alt: evento.currentTarget.value } : imagen)))}
            />
          </div>
          <div class={s.accionesFoto}>
            <button type="button" class="boton boton--secondary" disabled={actual.id === portada} onClick={() => { cambiarImagenes(imagenes, actual.id); alAnunciar('Portada cambiada'); }}>
              {actual.id === portada ? 'Es la portada' : 'Usar como portada'}
            </button>
            <button type="button" class="boton boton--secondary" disabled={indice === 0} onClick={() => moverFoto(indice, indice - 1)}>Mover antes</button>
            <button type="button" class="boton boton--secondary" disabled={indice === imagenes.length - 1} onClick={() => moverFoto(indice, indice + 1)}>Mover después</button>
            <button
              type="button"
              class="boton boton--secondary"
              onClick={() => { cambiarImagenes(imagenes.filter(imagen => imagen.id !== actual.id)); elegir(null); alAnunciar('Fotografía quitada'); }}
            >
              Quitar
            </button>
          </div>
        </div>
      )}

      <Credito credito={bloque.credito} alCambiar={credito => alCambiar({ ...bloque, credito })} />
    </div>
  );
}
