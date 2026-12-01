FROM node:22-alpine
WORKDIR /server

COPY package*.json ./
RUN npm ci

COPY tsconfig.json swagger.ts ./
COPY backend/src ./backend/src
RUN npm run build

EXPOSE 3000
CMD ["npm", "run", "start"]