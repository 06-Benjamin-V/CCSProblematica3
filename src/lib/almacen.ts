// Lectura y escritura en el almacenamiento del navegador. Si no está disponible
// o el dato está dañado, se sigue sin él.
export function leerGuardado<T>(clave: string, almacen: 'local' | 'sesion' = 'local'): T | undefined {
  try {
    const texto = (almacen === 'local' ? localStorage : sessionStorage).getItem(clave);
    return texto === null ? undefined : (JSON.parse(texto) as T);
  } catch {
    return undefined;
  }
}

export function guardar(clave: string, valor: unknown, almacen: 'local' | 'sesion' = 'local') {
  try {
    (almacen === 'local' ? localStorage : sessionStorage).setItem(clave, JSON.stringify(valor));
  } catch {}
}

export function borrarGuardado(clave: string) {
  try {
    localStorage.removeItem(clave);
    sessionStorage.removeItem(clave);
  } catch {}
}
