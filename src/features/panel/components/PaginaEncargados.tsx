import { useState } from 'preact/hooks';
import { cambiarAcceso, listarEncargados } from '@/data/panel/consultas';
import type { CuentaEncargado } from '@/data/panel/modelos';
import type { EscuelaId } from '@/data/publico/modelos';
import { rutas } from '@/lib/rutas';
import { usePanel } from '../contexto';
import { escuelas, iniciales } from '../etiquetas';
import { useDatos } from '../ganchos';
import { AvisoBreve, avisoDeError, type Aviso } from './AvisoBreve';
import { CrearEncargado } from './CrearEncargado';
import { Encabezado } from './Encabezado';
import { Icono } from './Icono';
import { Marco } from './Marco';
import { MensajePagina } from './MensajePagina';
import { Selector, type Opcion } from './Selector';
import { Ventana } from './Ventana';
import s from './PaginaEncargados.module.css';

const opcionesEscuela: readonly Opcion<EscuelaId | 'todas'>[] = [
  { valor: 'todas', etiqueta: 'Todas', resumen: 'todas' },
  ...(Object.keys(escuelas) as EscuelaId[]).map(valor => ({ valor, etiqueta: escuelas[valor].nombre })),
];

export function PaginaEncargados() {
  return <Marco seccion="encargados" titulo="Encargados"><Contenido /></Marco>;
}

function Contenido() {
  const { cuenta } = usePanel();
  if (cuenta.rol === 'administrador') return <Encargados />;
  return (
    <MensajePagina
      titulo="Solo para administración"
      texto="Las cuentas de los encargados las crea y las desactiva la administración del sitio."
      volver={{ href: rutas.panel.resumen, etiqueta: 'Volver al resumen' }}
    />
  );
}

function Encargados() {
  const { cuenta } = usePanel();
  const { datos, error, cambiar } = useDatos(() => listarEncargados(cuenta), [cuenta]);
  const [escuela, filtrar] = useState<EscuelaId | 'todas'>('todas');
  const [creando, crear] = useState(false);
  const [porDesactivar, confirmar] = useState<CuentaEncargado | null>(null);
  const [aviso, avisar] = useState<Aviso | null>(null);

  if (error) return <p role="alert">No pudimos cargar los encargados. Vuelve a intentarlo en un momento.</p>;
  if (!datos) return null;

  const recargar = async () => { const lista = await listarEncargados(cuenta); cambiar(() => lista); };
  const dejarAcceso = async (encargado: CuentaEncargado, activa: boolean) => {
    confirmar(null);
    try {
      await cambiarAcceso(cuenta, encargado.correo, activa);
      await recargar();
    } catch {
      avisar(avisoDeError);
      return;
    }
    avisar(activa
      ? { titulo: 'Cuenta activada', detalle: `${encargado.nombre} puede volver a ingresar.` }
      : { titulo: 'Cuenta desactivada', detalle: `${encargado.nombre} ya no puede ingresar.` });
  };
  const visibles = datos.filter(encargado => escuela === 'todas' || encargado.escuelaId === escuela);

  return (
    <div class={s.encargados}>
      <Encabezado titulo="Encargados" texto="Cuentas que pueden publicar en cada escuela." />

      <div class={s.barra}>
        <button type="button" class="boton boton--primary" aria-haspopup="dialog" onClick={() => crear(true)}>
          <Icono nombre="mas" />Crear encargado
        </button>
        <Selector id="encargados-escuela" etiqueta="Escuela" opciones={opcionesEscuela} valor={escuela} alCambiar={filtrar} />
      </div>

      {visibles.length > 0 ? (
        <ul class={s.lista} aria-label="Encargados">
          {visibles.map(encargado => (
            <li key={encargado.correo} class={s.fila}>
              <span class={s.avatar} aria-hidden="true">{iniciales(encargado.nombre)}</span>
              <div class={s.datos}>
                <h2>{encargado.nombre}</h2>
                <p>{encargado.correo}</p>
                <p>{encargado.cargo} · Escuela {escuelas[encargado.escuelaId].nombre}</p>
              </div>
              <span class={s.estado} data-activa={encargado.activa}>
                <Icono nombre={encargado.activa ? 'listo' : 'alerta'} medida={16} />
                {encargado.activa ? 'Activa' : 'Desactivada'}
              </span>
              <button
                type="button"
                class="boton boton--secondary"
                aria-haspopup={encargado.activa ? 'dialog' : undefined}
                aria-label={`${encargado.activa ? 'Desactivar' : 'Activar'} la cuenta de ${encargado.nombre}, ${encargado.correo}`}
                onClick={() => (encargado.activa ? confirmar(encargado) : dejarAcceso(encargado, true))}
              >
                {encargado.activa ? 'Desactivar' : 'Activar'}
              </button>
            </li>
          ))}
        </ul>
      ) : <p class={s.vacio}>Esta escuela todavía no tiene encargados.</p>}

      {creando && (
        <CrearEncargado
          alCerrar={() => crear(false)}
          alCrear={async nombre => {
            crear(false);
            filtrar('todas');
            await recargar();
            avisar({ titulo: 'Encargado creado', detalle: `${nombre} ya puede ingresar al panel.` });
          }}
        />
      )}
      {porDesactivar && (
        <Ventana titulo="Desactivar cuenta" compacta alCerrar={() => confirmar(null)}>
          <p class="ventana__texto">{porDesactivar.nombre} no podrá ingresar al panel. Lo que publicó se conserva y puedes activar la cuenta cuando quieras.</p>
          <div class="ventana__acciones">
            <button type="button" class="boton boton--danger" onClick={() => dejarAcceso(porDesactivar, false)}>Desactivar</button>
          </div>
        </Ventana>
      )}
      <AvisoBreve aviso={aviso} alTerminar={() => avisar(null)} />
    </div>
  );
}
