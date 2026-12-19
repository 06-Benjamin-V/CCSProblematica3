// Fechas en el formato corto del diseño: «8 nov 2026» o, sin año, «6 nov».
// Se formatean en UTC porque las fechas ISO (AAAA-MM-DD) no llevan hora.

const conAnio = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const sinAnio = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export function fechaCorta(iso: string, { anio = false } = {}) {
  return (anio ? conAnio : sinAnio).format(new Date(iso)).replaceAll('.', '');
}

const mesYAnio = new Intl.DateTimeFormat('es-CL', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const completa = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** «Noviembre 2026». */
export function mesAnio(iso: string) {
  const texto = mesYAnio.format(new Date(iso)).replace(' de ', ' ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** «8 de noviembre de 2026». */
export function fechaLarga(iso: string) {
  return completa.format(new Date(iso));
}

const hora = new Intl.DateTimeFormat('es-CL', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const diaSemana = new Intl.DateTimeFormat('es-CL', { weekday: 'long' });

/** Días de calendario entre una fecha y hoy, en la hora local: 0 es hoy y 1, ayer. */
export function diasDesde(iso: string) {
  const aMedianoche = (fecha: Date) => Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  return Math.round((aMedianoche(new Date()) - aMedianoche(new Date(iso))) / 86_400_000);
}

/** «Hoy», «Ayer», «Lunes» o, pasada una semana, «6 nov». */
export function diaRelativo(iso: string) {
  const dias = diasDesde(iso);
  if (dias <= 0) return 'Hoy';
  if (dias === 1) return 'Ayer';
  if (dias >= 7) return fechaCorta(iso);
  const texto = diaSemana.format(new Date(iso));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** «Hace 2 min», «Hace 1 h» y, desde ayer, el día. */
export function haceCuanto(iso: string) {
  const minutos = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutos < 1) return 'Ahora';
  if (minutos < 60) return `Hace ${minutos} min`;
  return diasDesde(iso) <= 0 ? `Hace ${Math.floor(minutos / 60)} h` : diaRelativo(iso);
}

/** La hora si fue hoy («10:42»); si no, el día. */
export function horaODia(iso: string) {
  return diasDesde(iso) <= 0 ? hora.format(new Date(iso)) : diaRelativo(iso);
}

export function fechaEdicion(iso: string) {
  const pasado = Date.now() - new Date(iso).getTime();
  if (pasado >= 0 && pasado < 60_000) return 'Ahora';
  const dias = diasDesde(iso);
  if (dias <= 1) return `${dias <= 0 ? 'Hoy' : 'Ayer'}, ${hora.format(new Date(iso))}`;
  return fechaCorta(iso, { anio: true });
}

/** Para completar «editado …»: «hace 25 min», «ayer», «hace 2 días» o «el 6 nov 2026». */
export function editadoHace(iso: string) {
  const dias = diasDesde(iso);
  if (dias <= 0) return haceCuanto(iso).toLowerCase();
  if (dias === 1) return 'ayer';
  return dias < 7 ? `hace ${dias} días` : `el ${fechaCorta(iso, { anio: true })}`;
}
