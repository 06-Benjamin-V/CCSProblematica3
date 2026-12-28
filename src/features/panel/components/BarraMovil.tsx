import { useRef } from 'preact/hooks';
import { rutas } from '@/lib/rutas';
import { cerrarSesion } from '@/lib/sesion';
import { usePanel } from '../contexto';
import { escuelas } from '../etiquetas';
import { ElegirEscuela } from './ElegirEscuela';
import { Icono } from './Icono';
import type { SeccionPanel } from './MenuLateral';
import s from './BarraMovil.module.css';

/** Barra superior del panel en el teléfono, con el menú a pantalla completa. */
export function BarraMovil({ seccion, titulo }: { seccion: SeccionPanel; titulo: string }) {
  const { cuenta, avisos, pendientes } = usePanel();
  const menu = useRef<HTMLDialogElement>(null);
  const escuela = escuelas[cuenta.escuelaId];
  const cerrar = () => menu.current?.close();

  const enlaces: { id: SeccionPanel; etiqueta: string; href: string; cantidad?: number; unidad?: string }[] = [
    { id: 'resumen', etiqueta: 'Resumen', href: rutas.panel.resumen },
    { id: 'contenidos', etiqueta: 'Contenidos', href: rutas.panel.contenidos },
    { id: 'comentarios', etiqueta: 'Comentarios', href: rutas.panel.comentarios, cantidad: pendientes.length, unidad: 'por revisar' },
    { id: 'avisos', etiqueta: 'Avisos', href: rutas.panel.avisos, cantidad: avisos.filter(aviso => !aviso.leido).length, unidad: 'sin leer' },
    { id: 'fotos', etiqueta: 'Subir fotos', href: rutas.panel.subirFotos },
    ...(cuenta.rol === 'administrador' ? [{ id: 'encargados' as const, etiqueta: 'Encargados', href: rutas.panel.encargados }] : []),
  ];

  const avatar = <span class={s.avatar} aria-hidden="true">{escuela.iniciales}</span>;
  const origen = <p>Panel · Escuela {escuela.nombre}</p>;

  return (
    <header class={s.barra}>
      {avatar}
      <div class={s.identidad}>{origen}<p class={s.titulo}>{titulo}</p></div>
      <button type="button" class="boton boton--secondary boton--icono" aria-label="Abrir el menú" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
        <Icono nombre="menu" medida={24} />
      </button>

      <dialog ref={menu} class={s.menu} aria-labelledby="menu-panel-titulo">
        <div class={s.barra}>
          {avatar}
          <div class={s.identidad}>{origen}<h2 id="menu-panel-titulo" class={s.titulo}>Menú</h2></div>
          <button type="button" class="boton boton--secondary boton--icono" aria-label="Cerrar el menú" onClick={cerrar}>
            <Icono nombre="cerrar" medida={24} />
          </button>
        </div>
        <nav class={s.contenido} aria-label="Secciones del panel">
          {cuenta.rol === 'administrador' && <div class={s.escuela}><ElegirEscuela /></div>}
          <ul>
            {enlaces.map(({ id, etiqueta, href, cantidad, unidad }) => (
              <li key={id}>
                <a class={s.enlace} href={href} aria-current={id === seccion ? 'page' : undefined}>
                  {etiqueta}
                  {Boolean(cantidad) && <span class={s.cantidad}>{cantidad}<span class={s.oculto}> {unidad}</span></span>}
                </a>
              </li>
            ))}
          </ul>
          <ul class={s.secundario}>
            <li><a href={rutas.inicio}>Ver sitio público</a></li>
            <li><button type="button" data-abrir-preferencias onClick={cerrar}>Preferencias de lectura</button></li>
            <li><button type="button" class={s.salir} onClick={cerrarSesion}>Cerrar sesión</button></li>
          </ul>
          <p class={s.nota}>Escribir y editar contenidos, el canal de YouTube y el perfil de la escuela se hacen desde un computador.</p>
        </nav>
      </dialog>
    </header>
  );
}
