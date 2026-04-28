@echo off
REM Setup script for Puzzle Game project (Windows)
REM Automates the installation and configuration process

setlocal enabledelayedexpansion

echo.
echo 🧩 Puzzle Game - Automated Setup (Windows)
echo ============================================
echo.

REM Check prerequisites
echo 📋 Checking prerequisites...

where node >nul 2>nul
if errorlevel 1 (
    echo ❌ Node.js not found. Please install from https://nodejs.org
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo ❌ npm not found. Please install Node.js
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i

echo ✓ Node.js %NODE_VERSION%
echo ✓ npm %NPM_VERSION%
echo.

REM Setup backend
echo 🔧 Setting up backend...
cd server
call npm install
if not exist .env (
    copy .env.example .env
    echo   ✓ Created .env (update MONGODB_URI if needed)
) else (
    echo   ✓ .env already exists
)
cd ..
echo.

REM Setup frontend
echo 🎨 Setting up frontend...
cd client
call npm install
if not exist .env (
    (
        echo VITE_API_URL=http://localhost:3001/api
    ) > .env
    echo   ✓ Created .env
) else (
    echo   ✓ .env already exists
)
cd ..
echo.

echo ✅ Setup complete!
echo.
echo 🚀 To start the application:
echo.
echo Terminal 1 (Backend):
echo   cd server
echo   npm run dev
echo.
echo Terminal 2 (Frontend):
echo   cd client
echo   npm run dev
echo.
echo Then open http://localhost:5173 in your browser
echo.
echo 📚 For more information, see QUICKSTART.md
echo.
pause
