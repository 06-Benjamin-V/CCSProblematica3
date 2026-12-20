import { useRef, useState } from 'preact/hooks';
import { crearEncargado } from '@/data/panel/consultas';
import type { Cargo } from '@/data/panel/modelos';
import type { EscuelaId } from '@/data/publico/modelos';
import { usePanel } from '../contexto';
import { escuelas } from '../etiquetas';
import { Ventana } from './Ventana';
import '@/styles/campos.css';
import s from './PaginaEncargados.module.css';

const LARGO_CONTRASENA = 8;

type Campo = 'nombre' | 'correo' | 'contrasena';

interface Props {
  alCerrar: () => void;
  alCrear: (nombre: string) => void;
}

export function CrearEncargado({ alCerrar, alCrear }: Props) {
  const { cuenta } = usePanel();
  const formulario = useRef<HTMLFormElement>(null);
  const [errores, marcar] = useState<Partial<Record<Campo, string>>>({});
  const [fallo, cambiarFallo] = useState(false);
  const [enviando, enviar] = useState(false);

  const mostrar = (nuevos: typeof errores) => {
    marcar(nuevos);
    const primero = (['nombre', 'correo', 'contrasena'] as const).find(campo => nuevos[campo]);
    if (primero) formulario.current!.querySelector<HTMLInputElement>(`[name="${primero}"]`)!.focus();
    return !primero;
  };

  const crear = async (evento: SubmitEvent) => {
    evento.preventDefault();
    const datos = new FormData(formulario.current!);
    const texto = (campo: string) => String(datos.get(campo)).trim();
    const correo = formulario.current!.querySelector<HTMLInputElement>('[name="correo"]')!;
    const valido = mostrar({
      nombre: texto('nombre') ? '' : 'Escribe el nombre de la persona.',
      correo: !texto('correo') ? 'Escribe su correo institucional.' : correo.validity.typeMismatch ? 'Revisa el correo: debe ser como nombre@escuela.cl.' : '',
      contrasena: String(datos.get('contrasena')).length < LARGO_CONTRASENA ? `Usa al menos ${LARGO_CONTRASENA} caracteres.` : '',
    });
    if (!valido) return;

    cambiarFallo(false);
    enviar(true);
    try {
      const creado = await crearEncargado(cuenta, {
        nombre: texto('nombre'),
        correo: texto('correo'),
        cargo: texto('cargo') as Cargo,
        escuelaId: texto('escuela') as EscuelaId,
        contrasena: String(datos.get('contrasena')),
      });
      if (creado) return alCrear(texto('nombre'));
      mostrar({ correo: 'Este correo ya tiene una cuenta.' });
    } catch {
      cambiarFallo(true);
    }
    enviar(false);
  };

  const atributos = (campo: Campo, ayuda = '') => ({
    id: `encargado-${campo}`,
    name: campo,
    'aria-invalid': Boolean(errores[campo]),
    'aria-describedby': `encargado-${campo}-error ${ayuda}`.trim(),
    onInput: () => { if (errores[campo]) marcar({ ...errores, [campo]: '' }); },
  });
  const error = (campo: Campo) => <p id={`encargado-${campo}-error`} class="campo__error" hidden={!errores[campo]}>{errores[campo]}</p>;

  return (
    <Ventana titulo="Crear encargado" alCerrar={alCerrar}>
      <form ref={formulario} class={s.formulario} noValidate onSubmit={crear}>
        <div class="campo">
          <label for="encargado-nombre">Nombre</label>
          <input {...atributos('nombre')} maxLength={80} autocomplete="off" />
          {error('nombre')}
        </div>
        <div class="campo">
          <label for="encargado-correo">Correo institucional</label>
          <input {...atributos('correo')} type="email" autocomplete="off" />
          {error('correo')}
        </div>
        <div class="campo">
          <label for="encargado-escuela">Escuela</label>
          <select id="encargado-escuela" name="escuela">
            {(Object.keys(escuelas) as EscuelaId[]).map(id => <option key={id} value={id} selected={id === cuenta.escuelaId}>{escuelas[id].nombre}</option>)}
          </select>
        </div>
        <div class="campo">
          <label for="encargado-cargo">Cargo</label>
          <select id="encargado-cargo" name="cargo">
            <option>Encargada</option>
            <option>Encargado</option>
          </select>
        </div>
        <div class="campo">
          <label for="encargado-contrasena">Contraseña inicial</label>
          <input {...atributos('contrasena', 'encargado-contrasena-ayuda')} autocomplete="off" autocapitalize="none" spellcheck={false} />
          <p id="encargado-contrasena-ayuda" class={s.ayuda}>Anótala y entrégasela a la persona: no se vuelve a mostrar.</p>
          {error('contrasena')}
        </div>
        {fallo && <p class="campo__error" role="alert">No pudimos crear la cuenta. Inténtalo otra vez.</p>}
        <div class="ventana__acciones"><button type="submit" class="boton boton--primary" disabled={enviando}>Crear encargado</button></div>
      </form>
    </Ventana>
  );
}
