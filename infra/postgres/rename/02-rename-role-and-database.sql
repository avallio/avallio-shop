-- Passo 2 da troca medusa -> avallio: renomeia o papel medusa e o banco medusa.
-- A senha e os donos de todos os objetos continuam os mesmos (o OID nao muda).
-- Executar como migracao_avallio, conectado a "postgres", com a aplicacao parada.
\set ON_ERROR_STOP on

\connect postgres
ALTER ROLE medusa RENAME TO avallio;
ALTER DATABASE medusa RENAME TO avallio;
