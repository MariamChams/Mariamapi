FROM node:22-alpine AS build

WORKDIR /app

COPY frontend/package*.json ./

RUN npm ci

COPY frontend/ ./

RUN npm run build


FROM nginxinc/nginx-unprivileged:stable-alpine

ENV API_UPSTREAM=http://api:8080

COPY --from=build /app/dist /usr/share/nginx/html

COPY frontend/nginx.conf /etc/nginx/templates/default.conf.template

EXPOSE 8080