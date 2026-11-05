FROM node:22.23.4-bookworm-slim

WORKDIR /app
COPY . .

RUN npm ci --workspace @avallio/storefront --include-workspace-root

WORKDIR /app/apps/storefront
EXPOSE 8000
# A vitrine consulta o backend durante o build, por isso ele acontece ao iniciar o container.
CMD ["sh", "-c", "[ -f .next/BUILD_ID ] || npm run build; exec npm run start"]
