# React bouwen
FROM node:22-alpine AS build

WORKDIR /app

# package bestanden kopiëren
COPY frontend/package*.json ./

# dependencies installeren
RUN npm ci

# frontend bestanden kopiëren
COPY frontend/ ./

# productie build maken
RUN npm run build


# Nginx gebruiken als webserver
FROM nginxinc/nginx-unprivileged:stable-alpine

WORKDIR /usr/share/nginx/html

# Nginx configuratie kopiëren
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

# gebouwde React bestanden kopiëren
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080