# Infraestrutura

Sobe a plataforma completa com Docker. O plano geral está em [docs/PROJETO.md](../docs/PROJETO.md).

Comandos em PowerShell. Salvo indicação, rode os comandos `docker compose` dentro de `infra/`.

## Subir

Com o Docker Desktop aberto, na raiz do projeto:

```bash
node infra/scripts/bootstrap.mjs
```

O script gera `infra/.env` com segredos aleatórios, migra o banco e sobe tudo. Pode rodar de novo sem perder dados. A primeira vez leva alguns minutos.

| Serviço | Endereço |
|---|---|
| Vitrine | http://avallio.localhost |
| Painel admin | http://api.localhost/app |
| Arquivos públicos | http://arquivos.localhost |

Crie o seu usuário do painel:

```bash
docker compose exec medusa-server /app/node_modules/.bin/medusa user -e voce@empresa.com -p SUA_SENHA
```

## Parar

Mantém os dados:

```bash
docker compose stop
```

Os containers voltam sozinhos ao abrir o Docker, a menos que tenham sido parados com o comando acima.

## Escalar

```bash
docker compose up -d --scale medusa-server=2 --scale medusa-worker=2
```

O Caddy descobre as novas réplicas da API sozinho.

## Ferramentas internas

```bash
docker compose -f docker-compose.yml -f docker-compose.ops.yml up -d postgres-ops uptime-kuma umami metabase listmonk
```

| Ferramenta | Endereço |
|---|---|
| Uptime Kuma | http://127.0.0.1:3001 |
| Umami | http://127.0.0.1:3002 |
| Metabase (usa cerca de 1,3 GB de RAM) | http://127.0.0.1:3003 |
| Listmonk | http://127.0.0.1:3004 |

O usuário inicial do Listmonk é `admin`, e a senha é `LISTMONK_ADMIN_PASSWORD` no `infra/.env`.

## Backup

O serviço `db-backup` grava uma cópia em `infra/backups/` ao iniciar e depois a cada 24 horas, mantendo 14 dias.

**Essa cópia fica no mesmo servidor e pode perder até 24 horas de pedidos.** Serve para começar. Em produção, envie para fora do servidor e use pgBackRest (fase 3 do projeto).

Para restaurar, troque `medusa-AAAAMMDD-HHMMSS.dump` pelo arquivo desejado. **Isto sobrescreve o banco atual:**

```bash
docker compose stop medusa-server medusa-worker storefront
docker compose exec db-backup pg_restore -d medusa --clean --if-exists --no-owner /backups/medusa-AAAAMMDD-HHMMSS.dump
docker compose start medusa-server medusa-worker storefront
```

## Teste de carga

```bash
docker compose --profile teste run --rm -e VUS=20 -e DURATION=1m k6 run /scripts/navegacao.js
```

O teste cobre regiões, produtos e criação de carrinho. Ainda não cobre o pagamento.

## Ir para produção

No `infra/.env`:

1. `SCHEME=https` e `COOKIE_SECURE=true`.
2. `STORE_HOST`, `API_HOST` e `FILES_HOST` com os seus domínios, já apontando para o servidor. O Caddy emite os certificados sozinho.
3. Ajuste `POSTGRES_SHARED_BUFFERS` para cerca de 25% da RAM do servidor do banco.
4. Depois de trocar os endereços, recrie a vitrine, porque o build grava esses valores:

```bash
docker compose up -d --force-recreate --wait storefront
```

## Limitações conhecidas

- A vitrine compila ao iniciar o container, porque o build precisa consultar o backend. Por isso, recriar o container deixa a loja fora do ar durante o build. Antes de ir para produção, gere a imagem no CI.
- Os dados iniciais são a demonstração da Medusa: região Europa, EUR e produtos de exemplo.
- Tudo roda em um único servidor com um único Postgres e um único Valkey. Isso não atende à meta de disponibilidade, e a fase 3 trata dessa parte.

`.env` e `backups/` não vão para o git. Nunca compartilhe o `infra/.env`.
