# Build context = repo root (monorepo; hoisted node_modules).
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api apps/api
COPY worker worker
COPY shared shared
RUN npm ci
RUN npm run build -w @cpns/api

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package.json /app/package-lock.json ./
COPY --from=build /app/apps/api/package.json apps/api/package.json
RUN npm ci -w @cpns/api --omit=dev && npm cache clean --force
COPY --from=build /app/apps/api/dist apps/api/dist
COPY --from=build /app/shared /app/shared
WORKDIR /app/apps/api
EXPOSE 3001
CMD ["node", "dist/main.js"]
