import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { CLAVE_AUTH, configuracion } from './configuracion';

let browserClient: SupabaseClient | undefined;

// La autorización de datos debe aplicarse mediante políticas RLS.
export function getSupabaseBrowserClient(): SupabaseClient {
  if (import.meta.env.SSR) {
    throw new Error('Este cliente es exclusivo del navegador.');
  }
  if (browserClient) return browserClient;

  const { url, clave } = configuracion();
  browserClient = createClient(url, clave, { auth: { storageKey: CLAVE_AUTH } });
  return browserClient;
}
