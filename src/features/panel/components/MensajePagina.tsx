import { Icono } from './Icono';
import s from './MensajePagina.module.css';

interface Props {
  titulo: string;
  texto: string;
  volver: { href: string; etiqueta: string };
}

/** Ocupa la página cuando no se puede mostrar, por ejemplo en una pantalla pequeña. */
export function MensajePagina({ titulo, texto, volver }: Props) {
  return (
    <div class={s.mensaje}>
      <span class={s.circulo}><Icono nombre="editar" medida={24} /></span>
      <h1>{titulo}</h1>
      <p>{texto}</p>
      <a class="boton boton--primary" href={volver.href}>{volver.etiqueta}</a>
    </div>
  );
}
