import { borrarGuardado, leerGuardado } from '@/lib/almacen';
import type { Cuenta, DocumentoEditor } from './modelos';

// Cambios que no se alcanzaron a enviar al servidor (RNF-09). Cada uno conserva la
// versión que tenía al editarse, para detectar si otra persona guardó entremedio.
// La clave lleva el correo: en un equipo compartido no se mezclan las cuentas.
const prefijo = (cuenta: Cuenta) => `trafkintu:panel:copia:${cuenta.correo}:${cuenta.escuelaId}:`;

export const leerCopia = (cuenta: Cuenta, id: string) => leerGuardado<DocumentoEditor>(prefijo(cuenta) + id);

/** Falla si el navegador no tiene espacio, para poder avisarlo. */
export function guardarCopia(cuenta: Cuenta, documento: DocumentoEditor) {
  localStorage.setItem(prefijo(cuenta) + documento.id, JSON.stringify(documento));
}

export const borrarCopia = (cuenta: Cuenta, id: string) => borrarGuardado(prefijo(cuenta) + id);

export function copiasLocales(cuenta: Cuenta): readonly DocumentoEditor[] {
  try {
    return Object.keys(localStorage)
      .filter(clave => clave.startsWith(prefijo(cuenta)))
      .flatMap(clave => leerGuardado<DocumentoEditor>(clave) ?? [])
      .sort((a, b) => b.guardado.localeCompare(a.guardado));
  } catch {
    return [];
  }
}
