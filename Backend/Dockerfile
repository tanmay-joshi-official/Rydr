FROM node:24-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
COPY src ./src

ENV DATABASE_URL="postgresql://postgres:postgres@localhost:5432/postgres"
ENV DIRECT_DATABASE_URL="postgresql://postgres:postgres@localhost:5432/postgres"
RUN npm run prisma:generate

EXPOSE 4000

CMD ["sh", "-c", "npm run prisma:deploy && npm start"]
