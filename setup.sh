#!/bin/bash
# Setup script for Puzzle Game project
# Automates the installation and configuration process

set -e  # Exit on error

echo "🧩 Puzzle Game - Automated Setup"
echo "=================================="
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install from https://nodejs.org"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm not found. Please install Node.js"
    exit 1
fi

if ! command -v git &> /dev/null; then
    echo "⚠️  Git not found (optional, but recommended)"
fi

echo "✓ Node.js $(node --version)"
echo "✓ npm $(npm --version)"
echo ""

# Setup backend
echo "🔧 Setting up backend..."
cd server
npm install
if [ ! -f .env ]; then
    cp .env.example .env
    echo "  ✓ Created .env (update MONGODB_URI if needed)"
else
    echo "  ✓ .env already exists"
fi
cd ..
echo ""

# Setup frontend
echo "🎨 Setting up frontend..."
cd client
npm install
if [ ! -f .env ]; then
    echo "VITE_API_URL=http://localhost:3001/api" > .env
    echo "  ✓ Created .env"
else
    echo "  ✓ .env already exists"
fi
cd ..
echo ""

echo "✅ Setup complete!"
echo ""
echo "🚀 To start the application:"
echo ""
echo "Terminal 1 (Backend):"
echo "  cd server"
echo "  npm run dev"
echo ""
echo "Terminal 2 (Frontend):"
echo "  cd client"
echo "  npm run dev"
echo ""
echo "Then open http://localhost:5173 in your browser"
echo ""
echo "📚 For more information, see QUICKSTART.md"
