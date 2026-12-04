#!/usr/bin/env bash
# Migra uma instalacao existente de medusa para avallio:
#   1. papel e banco do Postgres (medusa -> avallio), mantendo dados e senha;
#   2. bucket do SeaweedFS (medusa -> avallio), copiando todos os arquivos;
#   3. URLs de arquivo guardadas no banco (/medusa/ -> /avallio/).
# Faz backup antes de mexer em qualquer coisa. O bucket antigo nao e apagado.
#
# Uso, em infra/ e com os volumes intactos (nunca use `down -v`):
#   bash scripts/rename-to-avallio.sh
set -euo pipefail

cd "$(dirname "$0")/.."

AWS_CLI_IMAGE=amazon/aws-cli:2.22.35
ENV_FILE=.env
PG_SQL=postgres/rename

read_env() { grep -E "^$1=" "$ENV_FILE" | head -1 | cut -d= -f2-; }
psql_run() { docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -q "$@"; }
psql_value() { docker compose exec -T postgres psql -At -U "$1" -d "$2" -c "$3" 2>/dev/null; }
# Consulta com qualquer um dos dois papeis: antes da migracao existe medusa, depois avallio.
psql_any() { psql_value medusa postgres "$1" || psql_value avallio postgres "$1" || true; }

[ -f "$ENV_FILE" ] || { echo "ERRO: infra/.env nao encontrado." >&2; exit 1; }

SCHEME=$(read_env SCHEME)
FILES_HOST=$(read_env FILES_HOST)
S3_ACCESS_KEY_ID=$(read_env S3_ACCESS_KEY_ID)
S3_SECRET_ACCESS_KEY=$(read_env S3_SECRET_ACCESS_KEY)
[ -n "$FILES_HOST" ] && [ -n "$SCHEME" ] || { echo "ERRO: SCHEME e FILES_HOST precisam estar no infra/.env." >&2; exit 1; }

echo "Esta operacao para a stack, copia o bucket e altera o banco."
echo "Backup do banco sera salvo em infra/backups antes de qualquer mudanca."
read -r -p "Digite SIM para continuar: " resposta
[ "$resposta" = "SIM" ] || { echo "Cancelado."; exit 1; }

echo "==> Parando a stack (volumes preservados)"
docker compose down --remove-orphans
docker compose up -d postgres seaweedfs

echo "==> Esperando o Postgres"
for _ in $(seq 1 60); do
  docker compose exec -T postgres pg_isready >/dev/null 2>&1 && break
  sleep 2
done

tem_medusa=$(psql_any "select 1 from pg_roles where rolname = 'medusa'")
tem_avallio=$(psql_any "select 1 from pg_roles where rolname = 'avallio'")
if [ -z "$tem_medusa" ] && [ -n "$tem_avallio" ]; then
  echo "==> Papel medusa ja nao existe: banco ja migrado, pulando os passos de Postgres."
elif [ -z "$tem_medusa" ]; then
  echo "ERRO: papel medusa nao encontrado e avallio tambem nao existe." >&2
  exit 1
else
  echo "==> Backup do banco"
  mkdir -p backups
  backup="backups/pre-avallio-$(date +%Y%m%d-%H%M%S).dump"
  docker compose exec -T postgres pg_dump -U medusa -Fc medusa > "$backup"
  [ -s "$backup" ] || { echo "ERRO: backup vazio, abortando." >&2; exit 1; }
  echo "    salvo em $backup"

  echo "==> Postgres: papel temporario e renomeacao do papel e do banco"
  psql_run -U medusa -d postgres < "$PG_SQL/01-create-migration-role.sql"
  psql_run -U migracao_avallio -d postgres < "$PG_SQL/02-rename-role-and-database.sql"
fi

echo "==> Bucket: criando avallio e copiando os arquivos de medusa"
docker compose up -d seaweedfs
docker compose run --rm seaweedfs-init
sw_id=$(docker compose ps -q seaweedfs)
aws_run() {
  docker run --rm --network "container:$sw_id" \
    -e AWS_ACCESS_KEY_ID="$S3_ACCESS_KEY_ID" \
    -e AWS_SECRET_ACCESS_KEY="$S3_SECRET_ACCESS_KEY" \
    -e AWS_DEFAULT_REGION=us-east-1 \
    "$AWS_CLI_IMAGE" --endpoint-url http://localhost:8333 "$@"
}
aws_run s3 sync s3://medusa s3://avallio
origem=$(aws_run s3 ls s3://medusa --recursive --summarize | grep "Total Objects" | awk '{print $3}')
destino=$(aws_run s3 ls s3://avallio --recursive --summarize | grep "Total Objects" | awk '{print $3}')
if [ "$origem" != "$destino" ]; then
  echo "ERRO: arquivos no bucket antigo ($origem) e no novo ($destino) nao batem." >&2
  exit 1
fi
echo "    $destino arquivos no bucket avallio"

echo "==> URLs de arquivo no banco: /medusa/ -> /avallio/ (repetir e seguro)"
psql_run -U avallio -d avallio \
  -v old_prefix="$SCHEME://$FILES_HOST/medusa/" \
  -v new_prefix="$SCHEME://$FILES_HOST/avallio/" < "$PG_SQL/03-rewrite-file-urls.sql"

echo "==> Removendo o papel temporario (se ainda existir)"
psql_run -U avallio -d postgres < "$PG_SQL/04-drop-migration-role.sql"

echo "==> Concluido. Suba a stack com os nomes novos:"
echo "    docker compose up -d --build"
echo "O bucket antigo (medusa) e o backup em infra/backups continuam no disco."
echo "Apague-os manualmente so depois de confirmar que a loja funciona."
