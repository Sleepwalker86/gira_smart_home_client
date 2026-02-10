# Gira X1 Control - Mobile-First Smart Home GUI

Eine moderne, mobile-first Web-GUI für die Steuerung von Gira X1 Smart Home Systemen über die REST API.

## Features

- 🎨 **Mobile-First Design** - Optimiert für Touch-Bedienung
- 🧩 **Modulares Komponentensystem** - Dynamische UI-Generierung basierend auf API-Konfiguration
- ⚡ **Real-time Updates** - Automatische Wertaktualisierung via Polling
- 🎯 **Function Templates** - Spezialisierte UI-Komponenten für verschiedene Gira-Funktionen
- 🌙 **Dark Mode Ready** - Moderne Smart-Home-Ästhetik
- ♿ **Accessibility** - Große Touch-Targets, klare Kontraste

## Unterstützte Funktionen

- ✅ **Switch** - Ein/Aus-Schalter
- 💡 **Dimmer** - Lichtsteuerung mit Helligkeit
- 🪟 **Blind/Jalousie** - Position und Bewegung
- 🌡️ **Heating/Cooling** - Klimasteuerung
- 📊 **Sensoren** - Temperatur, Feuchtigkeit, Statuswerte
- 🎬 **Szenen** - Szenensteuerung
- 🔄 **Fallback** - Generische Anzeige für unbekannte Funktionen

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** - Build Tool
- **TailwindCSS** - Styling
- **Zustand** - State Management
- **Lucide Icons** - Icon-Set

## Installation

### Schnellstart

```bash
# Automatisches Setup (empfohlen)
./setup.sh

# Oder manuell
npm install
npm run dev
```

### Mit Docker

```bash
# Docker Container starten
docker-compose up --build
```

Siehe [ENVIRONMENT.md](./ENVIRONMENT.md) für detaillierte Setup-Anweisungen.

### Development Server

```bash
npm run dev
```

Die App läuft auf `http://localhost:3000`

### Production Build

```bash
npm run build
```

## Verwendung

1. **Verbindung herstellen**
   - Klicken Sie auf das Einstellungs-Icon
   - Geben Sie die IP-Adresse Ihres Gira X1 ein (Standard: 192.168.10.61)
   - Benutzername und Passwort eingeben
   - Auf "Verbinden" klicken

2. **Navigation**
   - Funktionen werden automatisch geladen und angezeigt
   - Standorte können zur Filterung verwendet werden
   - Touch-optimierte Bedienung für alle Funktionen

## Projektstruktur

```
src/
├── api/              # API Client & WebSocket
├── components/
│   ├── functions/    # Function-Templates
│   └── layout/       # Layout-Komponenten
├── store/            # Zustand State Management
├── theme/            # CSS-Variablen & Theme
└── types/            # TypeScript Definitionen
```

## Architektur

### Function-Template-System

Jede Gira-Funktion wird automatisch einem UI-Template zugeordnet:

- **FunctionType** → **Component Mapping**
- **DataPoint-Analyse** → Template entscheidet selbst, ob es passt
- **Capability Detection** → UI passt sich an verfügbare Datenpunkte an

### State Management

- **Zustand Store** verwaltet:
  - Verbindungsstatus
  - UI-Konfiguration
  - Datenpunktwerte (indexiert nach UID)
  - Optimistic Updates für Schreibvorgänge

### Theme-System

Alle Farben, Abstände und Radien über CSS-Variablen:
- Zentrale Definition in `theme/variables.css`
- Tailwind greift auf Variablen zu
- Keine hardcodierten Werte

## API-Integration

Die App nutzt die **Gira IoT REST API v2**:

- Client-Registrierung mit Basic Auth
- Token-basierte Authentifizierung
- UI-Konfiguration mit expand-Parametern
- Wert-Updates via Polling (2s Intervall)

## Entwicklung

### Neue Function-Templates hinzufügen

1. Neue Komponente in `components/functions/` erstellen
2. In `FunctionTile.tsx` das Mapping hinzufügen
3. FunctionType-Konstante in `types/gira.ts` prüfen

### Theme anpassen

Alle Design-Variablen in `src/theme/variables.css` anpassen.

## Browser-Unterstützung

- Chrome/Edge (empfohlen)
- Safari (iOS/macOS)
- Firefox

## Lizenz

MIT

## Autor

Erstellt für Gira X1 Smart Home Systeme
