FROM oven/bun:1.3.11
WORKDIR /app
COPY package.json bun.lock ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN bun install --frozen-lockfile --production --filter compareprice-backend
COPY backend/src backend/src
WORKDIR /app/backend
USER bun
EXPOSE 3000
CMD ["bun", "src/index.ts"]
