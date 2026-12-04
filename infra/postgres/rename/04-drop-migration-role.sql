-- Passo 4 da troca medusa -> avallio: remove o papel temporario de migracao.
-- Executar como avallio, conectado a "postgres".
\set ON_ERROR_STOP on

\connect postgres
DROP ROLE IF EXISTS migracao_avallio;
