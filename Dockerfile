FROM node:22-alpine
WORKDIR /app
COPY package.json tsconfig.json ./
COPY server ./server
COPY client ./client
ENV PORT=4004
ENV AI_MOCK_MODE=true
EXPOSE 4004
CMD ["node", "server/index.ts"]
