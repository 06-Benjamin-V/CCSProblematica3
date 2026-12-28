-- Quién puede leer y cambiar qué. Usa las cuentas de seed.sql: `npm run supabase -- test db`.
BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(33);

CREATE FUNCTION pg_temp.entrar(p_correo text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', (SELECT id FROM auth.users WHERE email = p_correo), 'role', 'authenticated')::text, true);
END $$;
CREATE FUNCTION pg_temp.doc(p_titulo text) RETURNS jsonb LANGUAGE sql AS $$
  SELECT jsonb_build_object('titulo', p_titulo, 'bajada', '', 'datos', jsonb_build_object('fecha', ''), 'bloques', '[]'::jsonb);
$$;
GRANT USAGE ON SCHEMA extensions TO anon, authenticated;

-- El público
SET LOCAL ROLE anon;
SELECT is((SELECT count(*) FROM public.publicacion WHERE estado <> 'publicado'), 0::bigint, 'el público no ve borradores ni retirados');
SELECT cmp_ok((SELECT count(*) FROM public.publicacion), '>', 0::bigint, 'el público ve lo publicado');
SELECT throws_ok('SELECT documento FROM public.publicacion', '42501', NULL, 'el público no lee los cambios sin publicar');
SELECT throws_ok('SELECT * FROM public.usuario', '42501', NULL, 'el público no lee las cuentas');
SELECT throws_ok('SELECT * FROM public.escuela_borrador', '42501', NULL, 'el público no lee borradores del perfil');
SELECT throws_ok('SELECT * FROM public.hoja', '42501', NULL, 'el público no lee quién dejó hojas');
SELECT throws_ok($$SELECT public.retirar_contenido('humedal')$$, '42501', NULL, 'el público no retira contenidos');
SELECT throws_ok($$SELECT public.avisar_escuela(1, 'x', 'x', true)$$, '42501', NULL, 'las funciones internas no se pueden llamar');
SELECT is(public.dejar_hoja('humedal', '00000000-0000-4000-8000-000000000001', true), 25::bigint, 'una visita deja una hoja');
SELECT is(public.dejar_hoja('humedal', '00000000-0000-4000-8000-000000000001', true), 25::bigint, 'la misma visita no suma dos');
SELECT is(public.dejar_hoja('humedal', '00000000-0000-4000-8000-000000000001', false), 24::bigint, 'y puede quitarla');
SELECT throws_ok($$SELECT public.dejar_hoja('palabras-lago', gen_random_uuid(), true)$$, 'P0002', NULL, 'no hay hojas en un borrador');
RESET ROLE;

-- Encargada de Monte Verde
SELECT pg_temp.entrar('encargada@monteverde.cl');
SET LOCAL ROLE authenticated;
SELECT is((SELECT count(*) FROM public.publicacion p JOIN public.escuela e ON e.id_escuela = p.escuela_id_escuela WHERE e.codigo = 'ruca-raqui'), 0::bigint, 'no ve los contenidos internos de la otra escuela');
SELECT throws_ok($$UPDATE public.usuario SET rol = 'administrador'$$, '42501', NULL, 'no puede cambiar su rol');
SELECT throws_ok($$UPDATE public.usuario SET escuela_id_escuela = 2$$, '42501', NULL, 'no puede cambiar su escuela');
SELECT throws_ok($$DELETE FROM public.publicacion$$, '42501', NULL, 'no escribe directo en las tablas');
SELECT throws_ok($$SELECT public.guardar_contenido('nuevo', 'ruca-raqui', 'poema', pg_temp.doc('x'))$$, '42501', NULL, 'no crea en la otra escuela');
SELECT throws_ok($$SELECT public.retirar_contenido('memorias')$$, 'P0002', NULL, 'no retira lo de la otra escuela');
SELECT throws_ok($$SELECT public.publicar_perfil('ruca-raqui', '{}')$$, '42501', NULL, 'no cambia el perfil de la otra escuela');
SELECT throws_ok($$SELECT public.cambiar_acceso('encargado@rucaraqui.cl', false)$$, '42501', NULL, 'no desactiva cuentas');
SELECT throws_ok($$SELECT * FROM public.comentarios_de_escuela('ruca-raqui')$$, '42501', NULL, 'no lee los comentarios internos de la otra escuela');
SELECT throws_ok($$SELECT public.eliminar_contenido('humedal')$$, '22023', NULL, 'no se elimina lo publicado');

SELECT lives_ok($$SELECT public.guardar_contenido('prueba', 'monte-verde', 'poema', pg_temp.doc('Uno'))$$, 'crea un borrador');
SELECT throws_ok($$SELECT public.guardar_contenido('prueba', 'monte-verde', 'poema', pg_temp.doc('Dos'), '2020-01-01')$$, 'PT409', NULL, 'no pisa una versión más reciente');
SELECT lives_ok($$SELECT public.publicar_contenido('prueba', 'monte-verde', 'poema', pg_temp.doc('Dos'), (SELECT actualizado FROM public.publicacion WHERE codigo = 'prueba'))$$, 'publica');
SELECT lives_ok($$SELECT public.guardar_contenido('prueba', 'monte-verde', 'poema', pg_temp.doc('Tres'), (SELECT actualizado FROM public.publicacion WHERE codigo = 'prueba'))$$, 'sigue editando lo publicado');
SELECT is((SELECT publicado ->> 'titulo' FROM public.publicacion WHERE codigo = 'prueba'), 'Dos', 'el autoguardado no cambia lo que muestra el sitio');

SELECT is(public.comentar('memorias', 'monte-verde', 'Gracias por compartir'), 'publicado', 'comenta en la otra escuela');
SELECT is(public.comentar('memorias', 'monte-verde', 'Qué ESTÚPIDO'), 'pendiente', 'el filtro retiene insultos, con tildes y mayúsculas');
SELECT throws_ok($$SELECT public.moderar_comentario((SELECT max(id) FROM public.comentarios_publicos() WHERE publicacion = 'memorias'), 'retirar')$$, 'P0002', NULL, 'no modera en la otra escuela');
RESET ROLE;

-- Administración
SELECT pg_temp.entrar('admin@trafkintu.cl');
SET LOCAL ROLE authenticated;
SELECT lives_ok($$SELECT public.cambiar_acceso('encargada@monteverde.cl', false)$$, 'el administrador desactiva una cuenta');
RESET ROLE;
SELECT pg_temp.entrar('encargada@monteverde.cl');
SET LOCAL ROLE authenticated;
SELECT throws_ok($$SELECT public.retirar_contenido('humedal')$$, 'P0002', NULL, 'una cuenta desactivada pierde el acceso al instante');
SELECT is((SELECT count(*) FROM public.publicacion), 0::bigint, 'y deja de ver contenidos');
RESET ROLE;

SELECT * FROM finish();
ROLLBACK;
