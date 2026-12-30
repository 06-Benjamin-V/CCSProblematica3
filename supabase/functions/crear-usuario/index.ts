// @ts-nocheck
// Crea la cuenta de un encargado. El registro público está cerrado, así que solo
// puede hacerlo un administrador activo.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.119.0';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const responder = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...cors, 'Content-Type': 'application/json' } });

const LARGO_CONTRASENA = 8;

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

    const { data: solicitante } = await admin.from('usuario').select('rol, activo').eq('id_auth', sesion.user.id).maybeSingle();
    if (!solicitante?.activo || solicitante.rol !== 'administrador') {
      return responder(403, { error: 'Solo un administrador puede crear cuentas.' });
    }

    const { nombre, correo, cargo, escuelaId, contrasena } = await req.json().catch(() => ({}));
    const email = String(correo ?? '').trim().toLowerCase();
    if (
      !String(nombre ?? '').trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      || !['Encargada', 'Encargado'].includes(cargo) || String(contrasena ?? '').length < LARGO_CONTRASENA
    ) {
      return responder(400, { error: 'Revisa nombre, correo, cargo y contraseña (8 caracteres o más).' });
    }
    const { data: escuela } = await admin.from('escuela').select('id_escuela').eq('codigo', String(escuelaId)).maybeSingle();
    if (!escuela) return responder(400, { error: 'No existe la escuela.' });

    const { data: creada, error } = await admin.auth.admin.createUser({ email, password: contrasena, email_confirm: true });
    if (error) {
      return error.code === 'email_exists'
        ? responder(409, { error: 'El correo ya tiene una cuenta.' })
        : responder(400, { error: 'No se pudo crear la cuenta.', codigo: error.code });
    }

    // El rol no se recibe: esta función nunca crea administradores.
    const { error: errorPerfil } = await admin.from('usuario').insert({
      id_auth: creada.user.id,
      correo: email,
      nombre_completo: String(nombre).trim().slice(0, 150),
      cargo,
      rol: 'encargado',
      escuela_id_escuela: escuela.id_escuela,
    });
    if (errorPerfil) {
      await admin.auth.admin.deleteUser(creada.user.id);
      throw errorPerfil;
    }
    return responder(201, { correo: email });
  } catch (error) {
    console.error(error);
    return responder(500, { error: 'No se pudo crear la cuenta.' });
  }
});
