FROM node:22.23.4-bookworm-slim

WORKDIR /app
COPY . .

RUN npm ci --workspace @avallio/backend --include-workspace-root
ARG VITE_STOREFRONT_URL
RUN cd apps/backend && npx medusa build

# Em producao o servidor roda dentro de .medusa/server e serve /static a partir dali.
RUN mkdir -p apps/backend/.medusa/server/static && cp -r apps/backend/static/. apps/backend/.medusa/server/static/

ENV NODE_ENV=production
WORKDIR /app/apps/backend/.medusa/server
EXPOSE 9000
CMD ["/app/node_modules/.bin/medusa", "start"]
