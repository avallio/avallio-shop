#!/bin/sh
# Copia periodica do banco, com retencao configuravel.
set -eu

while true; do
  arquivo="/backups/avallio-$(date +%Y%m%d-%H%M%S).dump"
  if pg_dump -Fc -f "$arquivo.tmp" && mv "$arquivo.tmp" "$arquivo"; then
    echo "Backup criado: $arquivo"
  else
    rm -f "$arquivo.tmp"
    echo "ERRO: falha ao criar o backup" >&2
  fi
  find /backups \( -name 'avallio-*.dump' -o -name 'medusa-*.dump' \) -mtime "+$BACKUP_RETENTION_DAYS" -delete
  sleep "$BACKUP_INTERVAL_SECONDS"
done
