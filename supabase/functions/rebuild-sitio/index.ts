// @ts-nocheck
// Pide a Vercel regenerar el sitio. La dirección del Deploy Hook es secreta, por eso
// el panel llama a esta función, que solo atiende a cuentas activas.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.119.0';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const responder = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return responder(405, { error: 'Método no permitido.' });

  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const token = req.headers.get('Authorization')?.replace(/^Bearer /i, '');
    const { data: sesion } = token ? await admin.auth.getUser(token) : { data: { user: null } };
    if (!sesion.user) return responder(401, { error: 'Sesión no válida o expirada.' });

    const { data: cuenta } = await admin.from('usuario').select('rol, activo').eq('id_auth', sesion.user.id).maybeSingle();
    if (!cuenta?.activo || !['encargado', 'administrador'].includes(cuenta.rol)) return responder(403, { error: 'Cuenta sin permiso.' });

    const hook = Deno.env.get('VERCEL_DEPLOY_HOOK_URL');
    if (!hook) return responder(503, { error: 'Falta configurar VERCEL_DEPLOY_HOOK_URL.' });
    const vercel = await fetch(hook, { method: 'POST' });
    return vercel.ok ? responder(202, { solicitado: true }) : responder(502, { error: 'Vercel no aceptó la solicitud.' });
  } catch (error) {
    console.error(error);
    return responder(500, { error: 'No se pudo pedir la regeneración.' });
  }
});
