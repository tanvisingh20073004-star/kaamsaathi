
FROM node:22-alpine

WORKDIR /app

RUN apk add --no-cache python3 make g++

COPY package*.json ./

RUN npm install --omit=dev

COPY . .

ENV NODE_ENV=production
ENV PORT=5000
ENV DB_PATH=/app/data/kaamsaathi.db

RUN mkdir -p /app/data

EXPOSE 5000

CMD ["npm", "start"]
