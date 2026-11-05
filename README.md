# Avallio Shop

Plataforma de e-commerce da Avallio.

- `apps/backend`: API, painel admin e *workers*.
- `apps/storefront`: vitrine em Next.js.
- `infra`: como subir tudo com Docker ([guia](infra/README.md)).
- `docs/PROJETO.md`: [arquitetura e roteiro](docs/PROJETO.md).

## Começar

Com o Docker aberto:

```bash
node infra/scripts/bootstrap.mjs
```

A vitrine abre em http://avallio.localhost e o painel em http://api.localhost/app, conforme `infra/.env`.

## Licença

O código-base é construído sobre o [Medusa](https://github.com/medusajs/medusa), distribuído sob a licença MIT. O aviso original está em [LICENSE](LICENSE) e precisa ser mantido.
