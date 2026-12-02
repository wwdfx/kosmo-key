# Stage 1: Compile TypeScript backend
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Stage 2: Production runtime
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY assets ./assets

RUN mkdir -p /app/storage/uploads && chown -R node:node /app/storage

USER node
EXPOSE 4000
CMD ["node", "dist/index.js"]
