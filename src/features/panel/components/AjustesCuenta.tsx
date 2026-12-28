import { useState } from 'preact/hooks';
import type { Ajustes } from '@/data/panel/modelos';
import { usePanel } from '../contexto';
import { Ventana } from './Ventana';
import '@/styles/campos.css';
import s from './AjustesCuenta.module.css';

interface Props {
  alCerrar: () => void;
  alGuardar: (ajustes: Ajustes) => Promise<void>;
}

/** Configuración de la cuenta. El correo lo administra la escuela: no se cambia aquí. */
export function AjustesCuenta({ alCerrar, alGuardar }: Props) {
  const { cuenta, ajustes } = usePanel();
  const [valores, cambiar] = useState(ajustes);
  const [error, cambiarError] = useState('');
  const [fallo, cambiarFallo] = useState(false);

  const enviar = async (evento: SubmitEvent) => {
    evento.preventDefault();
    const nombre = valores.nombre.trim();
    if (!nombre) {
      cambiarError('Escribe el nombre que verán las escuelas.');
      document.getElementById('ajustes-nombre')?.focus();
      return;
    }
    cambiarFallo(false);
    await alGuardar({ ...valores, nombre }).catch(() => cambiarFallo(true));
  };

  const interruptor = (clave: 'avisarComentarios' | 'avisarPublicaciones', etiqueta: string) => (
    <label class={s.preferencia}>
      {etiqueta}
      <span class={s.interruptor}>
        <input
          type="checkbox"
          role="switch"
          checked={valores[clave]}
          onChange={evento => cambiar({ ...valores, [clave]: evento.currentTarget.checked })}
        />
        <span aria-hidden="true">{valores[clave] ? 'Sí' : 'No'}</span>
      </span>
    </label>
  );

  return (
    <Ventana titulo="Configuración" alCerrar={alCerrar}>
      <form class={s.formulario} noValidate onSubmit={enviar}>
        <section>
          <h3>Mi cuenta</h3>
          <div class="campo">
            <label for="ajustes-nombre">Nombre visible</label>
            <input
              id="ajustes-nombre"
              value={valores.nombre}
              maxLength={80}
              autocomplete="off"
              aria-invalid={Boolean(error)}
              aria-describedby="ajustes-nombre-error"
              onInput={evento => { cambiar({ ...valores, nombre: evento.currentTarget.value }); cambiarError(''); }}
            />
            <p id="ajustes-nombre-error" class="campo__error" hidden={!error}>{error}</p>
          </div>
          <div class="campo">
            <label for="ajustes-correo">Correo institucional</label>
            <input id="ajustes-correo" type="email" value={cuenta.correo} readOnly />
          </div>
        </section>
        <section>
          <h3>Preferencias de notificación</h3>
          {interruptor('avisarComentarios', 'Comentarios nuevos')}
          {interruptor('avisarPublicaciones', 'Estado de publicaciones')}
        </section>
        {fallo && <p class="campo__error" role="alert">No pudimos guardar los cambios. Inténtalo otra vez.</p>}
        <div class="ventana__acciones"><button type="submit" class="boton boton--primary">Guardar cambios</button></div>
      </form>
    </Ventana>
  );
}
