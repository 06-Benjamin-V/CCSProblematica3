# Edge Functions

Están en `supabase/functions/` y corren en Deno. Ambas reciben `POST` con
`Authorization: Bearer <token de la sesión>` y comprueban que la cuenta esté activa.
Los errores vuelven como `{ "error": "..." }`.

## `crear-usuario`

Crea la cuenta de un encargado. El registro público está desactivado, así que es la única
forma de crear cuentas desde el panel. Solo la usa un administrador y nunca crea otros
administradores.

```json
{
  "nombre": "Juana Pérez",
  "correo": "juana@monteverde.cl",
  "cargo": "Encargada",
  "escuelaId": "monte-verde",
  "contrasena": "clave-inicial"
}
```

Si falla la fila de `public.usuario`, se elimina también la cuenta de `auth.users`.

| Estado | Motivo |
|---|---|
| 401 | Sin sesión o sesión vencida |
| 403 | La cuenta no es de administración |
| 409 | El correo ya tiene una cuenta |

## `rebuild-sitio`

Pide a Vercel que vuelva a compilar el sitio. El panel la llama cuando cambia algo
público. Si falla, el cambio queda guardado y aparece en la siguiente regeneración.

Necesita el secreto `VERCEL_DEPLOY_HOOK_URL`, con la dirección del *Deploy Hook*.

| Estado | Motivo |
|---|---|
| 202 | Regeneración solicitada |
| 401, 403 | Sin sesión o cuenta sin permiso |
| 502 | Vercel no aceptó la solicitud |
| 503 | Falta `VERCEL_DEPLOY_HOOK_URL` (lo normal en local) |
