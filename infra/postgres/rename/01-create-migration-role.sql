-- Passo 1 da troca medusa -> avallio: cria um papel temporario com poder de
-- superusuario, usado para renomear o papel medusa (o bootstrap do cluster).
-- Executar como medusa, conectado a "postgres", com a aplicacao parada.
\set ON_ERROR_STOP on

\connect postgres
CREATE ROLE migracao_avallio LOGIN SUPERUSER;
