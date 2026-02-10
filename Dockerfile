# Development Dockerfile für Gira GUI
FROM node:20.11.0-alpine

WORKDIR /app

# Dependencies installieren
COPY package*.json ./
RUN npm ci

# Source Code kopieren
COPY . .

# Development Server starten
EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host"]
