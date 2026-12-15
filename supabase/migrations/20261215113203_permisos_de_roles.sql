-- ============================================================================
-- Permisos de los roles de la API.
--
-- En los proyectos nuevos de Supabase las tablas que creamos no dan permisos
-- de lectura/escritura a ningún rol por defecto: hay que concederlos. RLS
-- sigue decidiendo QUÉ filas ve o cambia cada usuario; estos GRANT solo
-- deciden QUÉ operaciones puede intentar cada rol.
-- ============================================================================

-- Nadie de la API puede vaciar tablas, crear triggers ni referencias.
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;

-- Usuarios con sesión: leen su perfil y su suscripción (RLS limita a lo propio).
grant select on public.profiles, public.subscriptions to authenticated;

-- Usuarios con sesión: herramientas (RLS exige lo propio y, para escribir, suscripción activa).
grant select, insert, update, delete on
  public.tasks,
  public.habits,
  public.habit_logs,
  public.invoices,
  public.transactions,
  public.investments,
  public.notes,
  public.appointments
to authenticated;

-- Servidor (clave secreta): webhooks de Stripe, exportación y borrado de cuentas.
grant select, insert, update, delete on all tables in schema public to service_role;
