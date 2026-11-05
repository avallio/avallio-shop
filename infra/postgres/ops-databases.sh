#!/bin/sh
set -eu

for banco in umami metabase listmonk; do
  psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d postgres -c "CREATE DATABASE $banco"
done
