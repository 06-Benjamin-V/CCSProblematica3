// Fechas en el formato corto del diseño: «8 nov 2026» o, sin año, «6 nov».
// Se formatean en UTC porque las fechas ISO (AAAA-MM-DD) no llevan hora.

const conAnio = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const sinAnio = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export function fechaCorta(iso: string, { anio = false } = {}) {
  return (anio ? conAnio : sinAnio).format(new Date(iso)).replaceAll('.', '');
}
