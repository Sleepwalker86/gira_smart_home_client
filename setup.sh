#!/bin/bash

# Setup Script für Gira GUI Development Environment

set -e

echo "🚀 Gira GUI - Environment Setup"
echo "================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js ist nicht installiert."
    echo "   Bitte installieren Sie Node.js 20.11.0 oder höher"
    echo "   Download: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2)
echo "✅ Node.js Version: $NODE_VERSION"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm ist nicht installiert."
    exit 1
fi

NPM_VERSION=$(npm -v)
echo "✅ npm Version: $NPM_VERSION"

# Check if nvm is available (optional)
if [ -s "$HOME/.nvm/nvm.sh" ]; then
    echo "✅ nvm gefunden"
    echo "   Verwenden Sie 'nvm use' um die richtige Node-Version zu aktivieren"
fi

echo ""
echo "📦 Installiere Dependencies..."
npm install

echo ""
echo "✅ Setup abgeschlossen!"
echo ""
echo "Nächste Schritte:"
echo "  npm run dev    - Development Server starten"
echo "  npm run build  - Production Build erstellen"
echo ""
