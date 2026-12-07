# ==============================
# Next.js Multi-stage Dockerfile (Optimized Standalone)
# ==============================

# 1. Dependencies stage
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# 2. Builder stage
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG API_INTERNAL_URL
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_R2_PUBLIC_BASE_URL

ENV API_INTERNAL_URL=$API_INTERNAL_URL \
	NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
	NEXT_PUBLIC_R2_PUBLIC_BASE_URL=$NEXT_PUBLIC_R2_PUBLIC_BASE_URL \
	NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# 3. Production stage - ใช้ Standalone output จาก Next.js
FROM node:22-alpine AS production
WORKDIR /app

ENV NODE_ENV=production \
	NEXT_TELEMETRY_DISABLED=1 \
	PORT=3000 \
	HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs && \
	adduser --system --uid 1001 nextjs

# คัดลอก assets และ standalone bundle ที่ Next.js คัดสรรเฉพาะไฟล์จำเป็นมาให้
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]

