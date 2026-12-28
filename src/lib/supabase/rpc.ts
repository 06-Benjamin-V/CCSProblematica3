import { configuracion } from './configuracion';

/** Llama a una función pública de la base sin cargar `supabase-js` en las páginas del sitio. */
export async function llamarFuncion<T>(nombre: string, argumentos: Record<string, unknown>): Promise<T> {
  const { url, clave } = configuracion();
  const respuesta = await fetch(`${url}/rest/v1/rpc/${nombre}`, {
    method: 'POST',
    headers: { apikey: clave, 'Content-Type': 'application/json' },
    body: JSON.stringify(argumentos),
  });
  if (!respuesta.ok) throw new Error(`${nombre}: ${respuesta.status}`);
  return respuesta.json() as Promise<T>;
}
