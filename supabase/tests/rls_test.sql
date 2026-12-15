-- Pruebas de Row Level Security con dos usuarios (Ana suscrita, Bea sin suscripción).
-- Uso: psql -f supabase/tests/00_auth_stub.sql -f supabase/migrations/*.sql -f supabase/tests/rls_test.sql
-- Las líneas marcadas «debe fallar» tienen que mostrar un ERROR.
\set ON_ERROR_STOP 0
\pset footer off
insert into auth.users values ('11111111-1111-4111-8111-111111111111','ana@x.es'), ('22222222-2222-4222-8222-222222222222','bea@x.es');
select 'perfiles creados por el trigger' as prueba, count(*) from public.profiles;
-- Ana tiene suscripción activa; Bea no.
set role service_role;
insert into public.subscriptions(user_id, status) values ('11111111-1111-4111-8111-111111111111','active'), ('22222222-2222-4222-8222-222222222222','canceled');
reset role;

-- Como Ana (suscrita)
set role authenticated; select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
insert into public.tasks(title) values ('tarea de Ana');
insert into public.habits(name) values ('hábito de Ana');
select 'Ana ve sus tareas' as prueba, count(*) from public.tasks;
select 'Ana ve su suscripción' as prueba, count(*) from public.subscriptions;
\echo '--- Ana intenta darse otra suscripción (debe fallar):'
update public.subscriptions set status='active' where true;
insert into public.subscriptions(user_id,status) values ('11111111-1111-4111-8111-111111111111','active');
\echo '--- Ana intenta crear una tarea a nombre de Bea (debe fallar):'
insert into public.tasks(user_id,title) values ('22222222-2222-4222-8222-222222222222','intrusa');
reset role;

-- Como Bea (sin suscripción activa)
set role authenticated; select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
select 'Bea NO ve tareas de Ana' as prueba, count(*) from public.tasks;
select 'Bea NO ve perfiles ajenos' as prueba, count(*) from public.profiles where id <> auth.uid();
\echo '--- Bea sin suscripción intenta crear una tarea (debe fallar):'
insert into public.tasks(title) values ('sin pagar');
\echo '--- Bea intenta borrar/editar tareas de Ana (0 filas afectadas):'
delete from public.tasks;
update public.tasks set title='hackeada';
\echo '--- Bea intenta registrar un día en el hábito de Ana (debe fallar):'
insert into public.habit_logs(habit_id, day) select id, current_date from public.habits;
reset role;

-- Anónimo
set role anon;
\echo '--- Anónimo intenta leer tareas (debe fallar):'
select count(*) from public.tasks;
reset role;
select 'tarea de Ana intacta' as prueba, title from public.tasks;
\echo '--- Borrar el usuario borra sus datos en cascada:'
delete from auth.users where id='11111111-1111-4111-8111-111111111111';
select 'filas de Ana tras borrar' as prueba, (select count(*) from public.tasks)+(select count(*) from public.habits)+(select count(*) from public.subscriptions where user_id='11111111-1111-4111-8111-111111111111') as total;

-- Permisos efectivos por rol (deben ser: anon nada; authenticated sin TRUNCATE).
select r.rol, t.tabla,
  has_table_privilege(r.rol, 'public.' || t.tabla, 'SELECT') as leer,
  has_table_privilege(r.rol, 'public.' || t.tabla, 'INSERT') as crear,
  has_table_privilege(r.rol, 'public.' || t.tabla, 'TRUNCATE') as vaciar
from (values ('anon'), ('authenticated'), ('service_role')) r(rol),
     (values ('tasks'), ('subscriptions'), ('profiles'), ('stripe_events')) t(tabla)
order by 1, 2;
