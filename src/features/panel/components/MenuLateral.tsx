import { useState } from 'preact/hooks';
import { guardar, leerGuardado } from '@/lib/almacen';
import { rutas } from '@/lib/rutas';
import { cerrarSesion } from '@/lib/sesion';
import { usePanel } from '../contexto';
import { escuelas, iniciales } from '../etiquetas';
import { ElegirEscuela } from './ElegirEscuela';
import { Icono, type NombreIcono } from './Icono';
import s from './MenuLateral.module.css';

export type SeccionPanel = 'resumen' | 'contenidos' | 'comentarios' | 'videos' | 'perfil' | 'avisos' | 'fotos' | 'editor' | 'encargados';

const CLAVE = 'trafkintu:panel:menu-contraido';

const enlaces: { id: SeccionPanel; etiqueta: string; icono: NombreIcono; href: string }[] = [
  { id: 'resumen', etiqueta: 'Resumen', icono: 'inicio', href: rutas.panel.resumen },
  { id: 'contenidos', etiqueta: 'Contenidos', icono: 'documento', href: rutas.panel.contenidos },
  { id: 'comentarios', etiqueta: 'Comentarios', icono: 'comentario', href: rutas.panel.comentarios },
  { id: 'videos', etiqueta: 'Canal de YouTube', icono: 'video', href: rutas.panel.videos },
  { id: 'perfil', etiqueta: 'Perfil de la escuela', icono: 'editar', href: rutas.panel.perfil },
];
const enlaceEncargados = { id: 'encargados', etiqueta: 'Encargados', icono: 'usuario', href: rutas.panel.encargados } as const;

/** Menú del panel en computador. Contraído muestra solo los iconos y recuerda su estado. */
export function MenuLateral({ seccion }: { seccion: SeccionPanel }) {
  const { cuenta, ajustes, pendientes, abrir } = usePanel();
  const [contraido, cambiar] = useState(() => leerGuardado<boolean>(CLAVE) === true);
  const administrador = cuenta.rol === 'administrador';
  const textoAlternar = contraido ? 'Expandir el menú' : 'Contraer el menú';

  const alternar = () => {
    guardar(CLAVE, !contraido);
    cambiar(!contraido);
  };
  // Contraído, el nombre de cada opción se ve al pasar el cursor.
  const ayuda = (texto: string) => (contraido ? texto : undefined);

  return (
    <aside class={`${s.menu} ${contraido ? s.contraido : ''}`} data-scrollbar="light" aria-label="Menú del panel">
      <div class={s.encabezado}>
        {!contraido && <a class={s.marca} href={rutas.panel.resumen}>Trafkintu Kimün</a>}
        <button type="button" class={s.alternar} aria-label={textoAlternar} title={textoAlternar} onClick={alternar}>
          <Icono nombre="panel" />
        </button>
      </div>
      {!contraido && (administrador ? <ElegirEscuela /> : <p class={s.escuela}>{escuelas[cuenta.escuelaId].nombre}</p>)}

      <button type="button" class={`boton boton--primary ${s.crear}`} aria-haspopup="dialog" title={ayuda('Crear contenido')} onClick={() => abrir('crear')}>
        <Icono nombre="mas" /><span class={s.texto}>Crear contenido</span>
      </button>

      <nav aria-label="Secciones del panel">
        <ul>
          {(administrador ? [...enlaces, enlaceEncargados] : enlaces).map(({ id, etiqueta, icono, href }) => (
            <li key={id}>
              <a class={s.enlace} href={href} aria-current={id === seccion ? 'page' : undefined} title={ayuda(etiqueta)}>
                <Icono nombre={icono} />
                <span class={s.texto}>{etiqueta}</span>
                {id === 'comentarios' && pendientes.length > 0 && (
                  <span class={s.cantidad}>{pendientes.length}<span class={s.oculto}> por revisar</span></span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div class={s.pie}>
        <button type="button" class={s.cuenta} title={ayuda('Cerrar sesión')} onClick={cerrarSesion}>
          <span class={s.avatar} aria-hidden="true">{iniciales(ajustes.nombre)}</span>
          <span class={s.texto}><strong>{cuenta.cargo}</strong> <span>Cerrar sesión</span></span>
        </button>
        <a class={s.sitio} href={rutas.inicio} title={ayuda('Ver sitio público')}>
          <Icono nombre="abrir" medida={18} /><span class={s.texto}>Ver sitio público</span>
        </a>
      </div>
    </aside>
  );
}
