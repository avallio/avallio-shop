-- Passo 3 da troca medusa -> avallio: troca o prefixo das URLs de arquivo
-- (bucket medusa -> avallio) em todas as colunas de texto e json do schema public.
-- Executar como avallio, conectado a "avallio". Variaveis obrigatorias:
--   old_prefix  ex.: https://arquivos.exemplo.com/medusa/
--   new_prefix  ex.: https://arquivos.exemplo.com/avallio/
\set ON_ERROR_STOP on

\connect avallio
SELECT set_config('app.old_prefix', :'old_prefix', false),
       set_config('app.new_prefix', :'new_prefix', false);

DO $$
DECLARE
  r record;
  old_p text := current_setting('app.old_prefix');
  new_p text := current_setting('app.new_prefix');
BEGIN
  FOR r IN
    SELECT c.table_name, c.column_name, c.data_type
    FROM information_schema.columns c
    JOIN pg_tables t ON t.schemaname = c.table_schema AND t.tablename = c.table_name
    WHERE c.table_schema = 'public'
      AND c.data_type IN ('text', 'character varying', 'json', 'jsonb')
      AND c.is_generated = 'NEVER'
  LOOP
    EXECUTE format(
      'UPDATE public.%I SET %I = replace(%I::text, %L, %L)::%s WHERE strpos(%I::text, %L) > 0',
      r.table_name, r.column_name, r.column_name, old_p, new_p, r.data_type,
      r.column_name, old_p
    );
  END LOOP;
END
$$;
