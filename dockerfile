# Imagem corrida pelo OrsonPainel a partir da raiz deste repo.
FROM node:22-slim
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

ENV NODE_ENV=production PORT=3000
EXPOSE 3000
# A base de dados prepara-se no arranque (idempotente); 30×3 s de espera.
CMD ["sh","-c","i=0; until node scripts/prepare-db.mjs; do i=$((i+1)); [ $i -ge 30 ] && break; sleep 3; done; npm start"]
