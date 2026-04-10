FROM node:20-alpine

WORKDIR /app/server

COPY server/package.json ./package.json
RUN npm install --omit=dev

COPY server/. .

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "src/index.js"]
