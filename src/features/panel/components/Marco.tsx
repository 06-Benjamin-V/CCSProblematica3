import { Fragment, type ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { guardarAjustes, listarAvisos, listarEscuelas, listarPendientes, marcarAvisosLeidos, obtenerAjustes } from '@/data/panel/consultas';
import type { Ajustes, Cuenta } from '@/data/panel/modelos';
import type { EscuelaId } from '@/data/publico/modelos';
import { rutas } from '@/lib/rutas';
import { comprobarSesion, leerSesion, verEscuela } from '@/lib/sesion';
import { ContextoPanel, type Panel } from '../contexto';
import { escuelas } from '../etiquetas';
import { useConexion, useDatos, useEscritorio, useSesionVencida } from '../ganchos';
import { AjustesCuenta } from './AjustesCuenta';
import { AvisoBreve, type Aviso } from './AvisoBreve';
import { BarraMovil } from './BarraMovil';
import { CrearContenido } from './CrearContenido';
import { MenuLateral, type SeccionPanel } from './MenuLateral';
import { Ventana } from './Ventana';
import { VentanaEstado } from './VentanaEstado';
import s from './Marco.module.css';

interface Props {
  seccion: SeccionPanel;
  /** Título que muestra la barra del teléfono. */
  titulo: string;
  /** En computador, sin menú lateral: la página trae su propia barra, como el editor. */
  pantallaCompleta?: boolean;
  /** La página muestra su propio mensaje al perder la conexión. */
  avisaConexion?: boolean;
  children: ComponentChildren;
}

/** Estructura común del panel: exige una sesión y pone menú, ventanas y datos compartidos. */
export function Marco(props: Props) {
  const [cuenta, cambiar] = useState(leerSesion);
  useEffect(() => {
    if (!cuenta) location.replace(rutas.accesoDesde(location.pathname + location.search));
  }, []);
  return cuenta ? <MarcoConSesion {...props} cuenta={cuenta} alVerEscuela={id => cambiar(verEscuela(cuenta, id))} /> : null;
}

function MarcoConSesion({ seccion, titulo, pantallaCompleta, avisaConexion, children, cuenta, alVerEscuela }: Props & { cuenta: Cuenta; alVerEscuela: (id: EscuelaId) => void }) {
  const escritorio = useEscritorio();
  const [ventana, abrir] = useState<Parameters<Panel['abrir']>[0] | null>(null);
  const [mensaje, avisar] = useState('');
  const [avisoConexion, avisarConexion] = useState<Aviso | null>(null);
  const conectado = useConexion();
  const vencida = useSesionVencida();
  const { datos, error, cambiar } = useDatos(async () => {
    if (!await comprobarSesion(cuenta)) return undefined;
    const [ajustes, avisos, pendientes, escuelas] = await Promise.all([
      obtenerAjustes(cuenta), listarAvisos(cuenta), listarPendientes(cuenta.escuelaId), listarEscuelas(),
    ]);
    return { ajustes, avisos, pendientes, escuelas };
  }, [cuenta]);

  useEffect(() => {
    if (!mensaje) return;
    const espera = setTimeout(() => avisar(''), 4000);
    return () => clearTimeout(espera);
  }, [mensaje]);

  useEffect(() => {
    avisarConexion(conectado || avisaConexion ? null : { titulo: 'Sin conexión', detalle: 'Lo que hagas en el panel necesita internet para guardarse.', sinConexion: true });
  }, [conectado]);

  if (error) return <p class={s.fallo} role="alert">No pudimos cargar el panel. Revisa tu conexión y vuelve a abrir la página.</p>;
  if (!datos) return null;

  const cerrar = () => abrir(null);
  const guardar = async (ajustes: Ajustes) => {
    await guardarAjustes(cuenta, ajustes);
    cambiar({ ...datos, ajustes });
    cerrar();
    avisar('Cambios guardados');
  };
  const panel: Panel = {
    cuenta,
    escritorio,
    ...datos,
    abrir,
    verEscuela(id) {
      alVerEscuela(id);
      avisar(`Estás viendo ${escuelas[id].nombre}`);
    },
    async actualizarPendientes() {
      const pendientes = await listarPendientes(cuenta.escuelaId);
      cambiar(actual => actual && { ...actual, pendientes });
    },
    marcarLeidos() {
      cambiar({ ...datos, avisos: datos.avisos.map(aviso => ({ ...aviso, leido: true })) });
      marcarAvisosLeidos(cuenta, datos.avisos).catch(() => {
        cambiar(datos);
        avisar('No pudimos marcar los avisos como leídos');
      });
    },
  };

  return (
    <ContextoPanel.Provider value={panel}>
      <div class={escritorio ? (pantallaCompleta ? s.completa : s.escritorio) : s.movil}>
        {escritorio ? !pantallaCompleta && <MenuLateral seccion={seccion} /> : <BarraMovil seccion={seccion} titulo={titulo} />}
        <main id="contenido" class={s.contenido} tabIndex={-1}>
          {/* Al cambiar de escuela, la página empieza de nuevo: sin filtros ni ventanas de la anterior. */}
          <Fragment key={cuenta.escuelaId}>{children}</Fragment>
        </main>
        {!escritorio && (
          <footer class={s.pie}>
            <p class={s.pieTitulo}>Trafkintu Kimün · Panel de encargados</p>
            <p>Para crear o editar contenidos, ingresa desde un computador.</p>
            <a href={rutas.inicio}>Ver sitio público</a>
          </footer>
        )}
      </div>
      {ventana === 'crear' && <CrearContenido alCerrar={cerrar} />}
      {ventana === 'ajustes' && <AjustesCuenta alCerrar={cerrar} alGuardar={guardar} />}
      {ventana === 'computador' && (
        <Ventana titulo="Para editar, usa un computador" compacta alCerrar={cerrar}>
          <p class="ventana__texto">El editor necesita una pantalla más grande. Desde el teléfono puedes subir fotos a un álbum y revisar comentarios.</p>
          <div class="ventana__acciones"><a class="boton boton--primary" href={rutas.panel.subirFotos}>Subir fotos</a></div>
        </Ventana>
      )}
      {vencida && (
        <VentanaEstado
          icono="reloj"
          titulo="Tu sesión terminó"
          texto="Por seguridad cerramos la sesión después de un tiempo sin actividad. Tus borradores quedaron guardados."
          alCerrar={() => location.assign(rutas.accesoDesde(location.pathname + location.search))}
        >
          <a class="boton boton--secondary" href={rutas.inicio}>Ir al inicio</a>
          <a class="boton boton--primary" href={rutas.accesoDesde(location.pathname + location.search)}>Volver a ingresar</a>
        </VentanaEstado>
      )}
      <AvisoBreve aviso={avisoConexion} alTerminar={() => avisarConexion(null)} />
      <p class={s.mensaje} role="status">{mensaje}</p>
    </ContextoPanel.Provider>
  );
}
