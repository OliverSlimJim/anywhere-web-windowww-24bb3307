FROM node:20-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
RUN npx playwright install --with-deps chromium
COPY . .
EXPOSE 3000
CMD ["npm","start"]
