# Development Environment Setup

## Option 1: Lokale Entwicklung (Empfohlen)

### Voraussetzungen
- Node.js 20.11.0 oder höher
- npm (wird mit Node.js mitgeliefert)

### Setup mit nvm (Node Version Manager)

```bash
# nvm installieren (falls nicht vorhanden)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Node.js Version aktivieren
nvm use

# Oder manuell installieren
nvm install 20.11.0
nvm use 20.11.0
```

### Setup mit automatischem Script

```bash
# Setup-Script ausführen
./setup.sh

# Oder manuell
npm install
```

### Development Server starten

```bash
npm run dev
```

Die App läuft dann auf `http://localhost:3000`

## Option 2: Docker (Isolierte Umgebung)

### Voraussetzungen
- Docker Desktop installiert
- Docker Compose verfügbar

### Setup mit Docker

```bash
# Container bauen und starten
docker-compose up --build

# Im Hintergrund starten
docker-compose up -d

# Logs anzeigen
docker-compose logs -f

# Container stoppen
docker-compose down
```

Die App läuft dann auf `http://localhost:3000`

### Docker-Befehle

```bash
# Container neu bauen
docker-compose build --no-cache

# In Container einsteigen
docker-compose exec gira-gui sh

# Dependencies im Container installieren
docker-compose exec gira-gui npm install
```

## Option 3: VS Code Dev Container

Falls Sie VS Code verwenden, können Sie die `.devcontainer` Konfiguration nutzen (optional).

## Node-Versionen

Das Projekt verwendet:
- **Node.js**: 20.11.0 (definiert in `.nvmrc` und `.node-version`)
- **npm**: Kommt mit Node.js

## Troubleshooting

### Port bereits belegt
```bash
# Port 3000 prüfen
lsof -i :3000

# Anderen Port verwenden
npm run dev -- --port 3001
```

### Node-Version Probleme
```bash
# Aktuelle Version prüfen
node -v

# Mit nvm wechseln
nvm use

# Oder manuell installieren
nvm install 20.11.0
```

### Docker-Probleme
```bash
# Container neu starten
docker-compose restart

# Container und Volumes löschen
docker-compose down -v

# Neu bauen
docker-compose up --build
```

### Dependencies Probleme
```bash
# node_modules löschen und neu installieren
rm -rf node_modules package-lock.json
npm install
```

## Empfohlene Tools

- **nvm** - Node Version Management
- **Docker Desktop** - Container-Umgebung
- **VS Code** - Editor mit TypeScript-Support
- **Chrome DevTools** - Debugging

## Environment Variables

Für zukünftige Konfiguration können Environment-Variablen verwendet werden:

```bash
# .env.local erstellen (optional)
VITE_GIRA_DEFAULT_IP=192.168.10.61
VITE_POLL_INTERVAL=2000
```
