FROM node:22-bookworm AS deps
WORKDIR /srv
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund

FROM node:22-bookworm-slim
WORKDIR /srv
COPY --from=deps /srv/node_modules ./node_modules
COPY package.json ./
COPY src ./src
COPY public ./public
RUN mkdir -p data public/images && chown -R node:node data public/images
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3030
USER node
EXPOSE 3030
CMD ["node","src/app.js"]
