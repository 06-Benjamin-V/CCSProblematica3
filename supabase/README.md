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

El proyecto `trafkintu-kimun` ya tiene aplicadas las migraciones hasta
`20261229000000_integracion.sql` y desplegadas las dos funciones. Esas migraciones no se
editan más: cada cambio va en una nueva, que se aplica con `db push`, sin
`--include-seed`. Las escuelas y los territorios parten sin relatos ni correo de contacto:
el correo se completa en el perfil de la escuela y los relatos, en `territorio.ficha`,
porque el panel no los edita.

El registro público está desactivado y debe seguir así.

Falta:

1. Crear la primera cuenta de administración. Primero el usuario en *Authentication*, con
   el correo confirmado. Después, en el editor SQL:

   ```sql
   insert into public.usuario (id_auth, nombre_completo, correo, rol, cargo, activo, escuela_id_escuela)
   select u.id, 'Nombre Apellido', u.email, 'administrador', 'Administración', true, e.id_escuela
   from auth.users u, public.escuela e
   where u.email = 'correo@ejemplo.cl' and e.codigo = 'monte-verde';
   ```

   La escuela es obligatoria. Las demás cuentas se crean desde el panel.
2. Definir el secreto `VERCEL_DEPLOY_HOOK_URL` de las funciones.
3. En *Authentication*: agregar `/acceso/nueva-contrasena/` del dominio a las
   direcciones permitidas y configurar un SMTP propio.
4. Definir las variables públicas en Vercel.
