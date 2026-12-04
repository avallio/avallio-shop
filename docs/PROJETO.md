# Projeto da Avallio Shop

Plataforma própria, construída só com repositórios open source gratuitos. Meta: **30 mil pedidos por dia**, com picos de 5 a 10 vezes a média.

## 1. Situação atual

| Parte | Situação |
|---|---|
| Loja, API, admin, *worker*, banco, filas, arquivos, proxy e backup | **Pronto**, em `infra/` |
| Ferramentas internas (monitor, métricas, BI, e-mail marketing) | **Pronto**, em `infra/docker-compose.ops.yml` |
| Base para integrações após a compra | **Pronto**, em `apps/backend/src/subscribers/order-placed.ts` |
| Loja brasileira: região, BRL, pt-BR, catálogo real | **A fazer** (fase 1) |
| Pagamento, frete e NF-e | **A fazer** (fase 2) |
| Produção real: servidores, domínio, réplica, backup externo | **A fazer** (fase 3) |
| Prova de capacidade para 30 mil pedidos por dia | **A fazer** (fase 4) |

## 2. Arquitetura

```
             Cloudflare (CDN e proteção)
                       │
                     Caddy (HTTPS)
        ┌──────────────┼──────────────┐
        │              │              │
   Vitrine Next.js   API Avallio   Arquivos
   loja.dominio      (N réplicas)  SeaweedFS
        └──── api ─────┤
                       │
        ┌──────────────┼──────────────┐
        │              │              │
     Postgres        Valkey       Worker Avallio
     + backup      filas/locks    (N réplicas)
                                      │
                       E-mail, NF-e, frete, ERP
```

Três regras sustentam a estrutura:

1. **A API só atende o cliente.** Tudo que é lento roda no *worker*, então um emissor de NF-e fora do ar não derruba o checkout.
2. **API e *worker* não guardam estado.** Sessões, filas e arquivos ficam fora deles, então dá para subir mais réplicas conforme a demanda.
3. **Só o Caddy fica exposto.** Banco, filas e ferramentas internas não têm porta pública.

## 3. Repositórios

Todos foram conferidos no GitHub em novembro de 2026: nenhum arquivado, todos com atividade recente.

### Núcleo (já integrado)

| Função | Repositório | Licença |
|---|---|---|
| Loja, admin e *workflows* | [medusajs/medusa](https://github.com/medusajs/medusa) | MIT |
| Banco de dados | [postgres/postgres](https://github.com/postgres/postgres) | PostgreSQL |
| Filas, locks e cache | [valkey-io/valkey](https://github.com/valkey-io/valkey) | BSD-3 |
| Arquivos (compatível com S3) | [seaweedfs/seaweedfs](https://github.com/seaweedfs/seaweedfs) | Apache-2.0 |
| Proxy e HTTPS automático | [caddyserver/caddy](https://github.com/caddyserver/caddy) | Apache-2.0 |
| Teste de carga | [grafana/k6](https://github.com/grafana/k6) | AGPL-3.0 |

### Ferramentas internas (já integradas)

| Função | Repositório | Licença |
|---|---|---|
| Alerta de site fora do ar | [louislam/uptime-kuma](https://github.com/louislam/uptime-kuma) | MIT |
| Métricas do site | [umami-software/umami](https://github.com/umami-software/umami) | MIT |
| Relatórios e BI | [metabase/metabase](https://github.com/metabase/metabase) | AGPL-3.0 na edição aberta |
| E-mail marketing | [knadh/listmonk](https://github.com/knadh/listmonk) | AGPL-3.0 |

### Próximas fases (ainda não integradas)

| Função | Repositório | Licença | Fase |
|---|---|---|---|
| Painel de deploy | [coollabsio/coolify](https://github.com/coollabsio/coolify) | Apache-2.0 | 3 |
| Backup contínuo do banco | [pgbackrest/pgbackrest](https://github.com/pgbackrest/pgbackrest) | MIT | 3 |
| Logs, métricas e rastreamento | [SigNoz/signoz](https://github.com/SigNoz/signoz) | Aberta, com partes *enterprise* | 3 |
| Emissão de NF-e | [nfephp-org/sped-nfe](https://github.com/nfephp-org/sped-nfe) | Conferir no repositório | 2 |
| Atendimento | [chatwoot/chatwoot](https://github.com/chatwoot/chatwoot) | Aberta, com partes *enterprise* | 5 |
| Busca avançada, só se a nativa não bastar | [meilisearch/meilisearch](https://github.com/meilisearch/meilisearch) | Aberta, com partes *enterprise* | 5 |

**Licenças:** AGPL pede atenção se você modificar o próprio código da ferramenta e a oferecer pela rede. Usar sem modificar, como aqui, normalmente não gera obrigação. Antes de operar, vale uma revisão jurídica, principalmente nas licenças marcadas como "conferir".

## 4. O que não sai de graça

- Servidores e domínio.
- Taxas de cartão e de PIX.
- Envio de e-mails transacionais, porque servidor de e-mail próprio costuma cair em spam.
- Certificado digital A1 para a NF-e.
- Frete.
- **Equipe.** É o maior custo de uma estrutura própria.

## 5. Roteiro

### Fase 1: loja brasileira
- [ ] Criar a região Brasil com BRL e impostos, e remover os dados de demonstração da Europa.
- [ ] Trocar `DEFAULT_REGION` para `br`.
- [ ] Traduzir a vitrine para pt-BR.
- [ ] Importar o catálogo real.
- [ ] Criar um repositório git privado com CI (GitHub Actions).

**Pronto quando:** um cliente navega em português e vê preços em reais com o catálogo real.

### Fase 2: vender de verdade
- [ ] Módulo de pagamento: PIX, cartão parcelado e boleto, com confirmação por webhook.
- [ ] Módulo de frete com cálculo por CEP e etiqueta.
- [ ] E-mails de pedido a partir do `order-placed.ts`.
- [ ] NF-e em fila, com retentativa e alerta de falha.
- [ ] Sincronização de estoque e pedidos com o ERP, se houver.

**Pronto quando:** um pedido real percorre o caminho completo: pago, nota emitida, etiqueta gerada e cliente avisado.

### Fase 3: produção
- [ ] Servidores com datacenter em São Paulo e Coolify.
- [ ] HTTPS, domínios e Cloudflare.
- [ ] Postgres com réplica de leitura e pgBackRest em armazenamento **fora do servidor**.
- [ ] Ensaio de restauração do backup, repetido todo mês.
- [ ] SigNoz e Uptime Kuma com alertas.
- [ ] Admin protegido por VPN ou lista de IPs.
- [ ] Adequação à LGPD: retenção de dados, exclusão a pedido e registro de acessos.

**Pronto quando:** derrubar um servidor de API não interrompe a loja, e o banco é restaurado no tempo combinado.

### Fase 4: provar a capacidade
- [ ] Criar um teste k6 com o checkout completo.
- [ ] Testar em servidores iguais aos de produção, com catálogo e volume de dados reais.
- [ ] Sustentar o pico de **5 pedidos por segundo** com a navegação correspondente.
- [ ] Corrigir os gargalos e repetir.
- [ ] Definir a concorrência dos *workers* e o tamanho do pool de conexões, com PgBouncer se for preciso.

**Pronto quando:** o pico passa com menos de 1% de erros, e a fila dos *workers* não cresce sem parar.

### Fase 5: migrar e crescer
- [ ] Migrar clientes e histórico de pedidos.
- [ ] Liberar aos poucos: 5%, 25% e 100% do tráfego, com caminho de volta.
- [ ] Atendimento com Chatwoot e recuperação de carrinho.

## 6. Equipe mínima

Para este volume: 2 a 3 pessoas de desenvolvimento, 1 de infraestrutura e alguém responsável por responder a incidentes, inclusive fora do horário comercial. Sem isso, o risco de operar tudo por conta própria costuma superar a economia.

## 7. Principais riscos

| Risco | Como reduzir |
|---|---|
| Perda do banco | Réplica, pgBackRest externo e ensaio mensal de restauração |
| Integrações brasileiras escritas do zero | Começar com um provedor de cada tipo e testar em homologação |
| Erro fiscal na NF-e | Validar com a contabilidade antes de emitir em produção |
| Dependência de poucas pessoas | Documentação, deploy automatizado e rotina de plantão |
| Segurança e dados de cartão | Nunca guardar cartão: usar a página ou o token do gateway |
| Capacidade presumida, não medida | Fase 4 antes de migrar o tráfego real |
