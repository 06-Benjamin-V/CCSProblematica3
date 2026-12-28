import type { VNode } from 'preact';
import { useId, useState } from 'preact/hooks';
import type { BloqueEditor } from '@/data/panel/modelos';
import type { TamanoFoto } from '@/data/publico/modelos';
import { Icono } from '../Icono';
import { Credito, textoCredito } from './Credito';
import { Segmentos } from './Segmentos';
import s from './Bloques.module.css';

type Foto = Extract<BloqueEditor, { tipo: 'foto' }>;

const tamanos: readonly { valor: TamanoFoto; etiqueta: string }[] = [
  { valor: 'pequena', etiqueta: 'Pequeña' },
  { valor: 'mediana', etiqueta: 'Mediana' },
  { valor: 'grande', etiqueta: 'Grande' },
  { valor: 'completa', etiqueta: 'Ancho completo' },
];

interface Props {
  bloque: Foto;
  seleccionado: boolean;
  herramientas?: VNode;
  alCambiar: (bloque: Foto) => void;
  alReemplazar?: (archivo: File) => Promise<void>;
}

export function BloqueFoto({ bloque, seleccionado, herramientas, alCambiar, alReemplazar }: Props) {
  const id = useId();
  const [subiendo, cambiarSubiendo] = useState(false);
  const { imagen, credito } = bloque;

  const reemplazar = async (archivo: File | undefined) => {
    if (!archivo || !alReemplazar) return;
    cambiarSubiendo(true);
    try {
      await alReemplazar(archivo);
    } finally {
      cambiarSubiendo(false);
    }
  };
  const selector = (
    <input
      class={s.oculto}
      type="file"
      accept="image/*"
      disabled={subiendo}
      onChange={evento => { reemplazar(evento.currentTarget.files?.[0]); evento.currentTarget.value = ''; }}
    />
  );

  if (!imagen.src) {
    return (
      <label class={`${s.anadir} ${s.fotoPrincipal}`} data-subiendo={subiendo}>
        <Icono nombre="imagen" />
        <strong>{subiendo ? 'Subiendo…' : 'Subir fotografía principal'}</strong>
        <span>Obligatoria. Es la imagen que encabeza la ficha.</span>
        {selector}
      </label>
    );
  }

  return (
    <div class={s.foto}>
      {seleccionado && (
        <div class={s.barra}>
          <Segmentos etiqueta="Tamaño" visible opciones={tamanos} valor={bloque.tamano} alCambiar={tamano => alCambiar({ ...bloque, tamano })} />
          {herramientas}
          {alReemplazar && (
            <label class={`boton boton--secondary ${s.cambiarFoto}`} data-subiendo={subiendo}>
              {subiendo ? 'Subiendo…' : 'Cambiar fotografía'}
              {selector}
            </label>
          )}
        </div>
      )}
      <figure class={s.figura} data-tamano={bloque.tamano}>
        <div class={s.imagen}>
          <img src={imagen.src} alt={imagen.alt} />
          {credito?.autor.trim() && <span class={s.etiquetaCredito}>{textoCredito(credito)}</span>}
        </div>
        <input
          class={s.pie}
          value={bloque.pie}
          aria-label="Pie de foto"
          placeholder="Agrega un pie de foto (opcional)"
          onInput={evento => alCambiar({ ...bloque, pie: evento.currentTarget.value })}
        />
      </figure>
      {seleccionado && (
        <div class={s.detalles}>
          <div class="campo">
            <label for={`${id}-alt`}>Texto alternativo (obligatorio)</label>
            <input
              id={`${id}-alt`}
              value={imagen.alt}
              required
              aria-invalid={!imagen.alt.trim()}
              aria-describedby={`${id}-alt-ayuda`}
              onInput={evento => alCambiar({ ...bloque, imagen: { ...imagen, alt: evento.currentTarget.value } })}
            />
            <p id={`${id}-alt-ayuda`} class={s.ayuda}>Describe lo que se ve, para quienes usan lector de pantalla.</p>
          </div>
          <Credito credito={credito} alCambiar={nuevo => alCambiar({ ...bloque, credito: nuevo })} />
        </div>
      )}
    </div>
  );
}
