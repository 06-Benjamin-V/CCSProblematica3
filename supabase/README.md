# Backend Supabase

Esta carpeta versiona la configuración local, las migraciones SQL, los permisos y las
funciones.

## Entorno local

Con Docker activo, ejecutar desde la raíz:

```sh
npm run supabase -- start      # aplica migraciones y seed.sql
npm run supabase -- status     # dirección y clave pública para .env
npm run supabase -- db reset --local
npm run supabase -- test db    # pruebas de permisos
npm run supabase -- stop
```

`seed.sql` es solo para desarrollo. Crea contenidos de ejemplo y estas cuentas, todas
con la contraseña `trafkintu-local`:

| Correo | Cuenta |
|---|---|
| `encargada@monteverde.cl` | Encargada de Monte Verde |
| `encargado@rucaraqui.cl` | Encargado de Ruca Raqui |
| `admin@trafkintu.cl` | Administración |

Los correos de recuperación llegan a http://127.0.0.1:54324.

`db reset` borra la base local y la reconstruye.

## Migraciones

```sh
npm run supabase -- migration new nombre_del_cambio
```

- Las tablas nuevas necesitan RLS **y** `GRANT` explícitos.
- El navegador no escribe en las tablas: llama a funciones que comprueban la cuenta,
  el rol y la escuela. Ver [docs/db.md](../docs/db.md).
- Al cambiar un permiso, agregar su caso en `tests/permisos.test.sql`.

El CI no aplica cambios SQL ni ejecuta estas pruebas.

## Proyecto remoto

Todavía no se ha aplicado nada en un proyecto remoto. Antes de `db push`, revisar las
migraciones y respaldar los datos si los hay. Después:

1. Aplicar las migraciones con `db push`, sin `--include-seed`. Crean las dos escuelas y
   los territorios, sin relatos ni correo de contacto. El correo se completa en el perfil
   de la escuela; los relatos, en `territorio.ficha`, porque el panel no los edita.
2. Crear la primera cuenta de administración. Primero el usuario en *Authentication*, con
   el correo confirmado. Después, en el editor SQL:

   ```sql
   insert into public.usuario (id_auth, nombre_completo, correo, rol, cargo, activo, escuela_id_escuela)
   select u.id, 'Nombre Apellido', u.email, 'administrador', 'Administración', true, e.id_escuela
   from auth.users u, public.escuela e
   where u.email = 'correo@ejemplo.cl' and e.codigo = 'monte-verde';
   ```

   La escuela es obligatoria. Las demás cuentas se crean desde el panel.
3. Desplegar `crear-usuario` y `rebuild-sitio`, y definir el secreto
   `VERCEL_DEPLOY_HOOK_URL`.
4. En *Authentication*: desactivar el registro, agregar `/acceso/nueva-contrasena/` del
   dominio a las direcciones permitidas y configurar un SMTP propio.
5. Definir las variables públicas en Vercel.
