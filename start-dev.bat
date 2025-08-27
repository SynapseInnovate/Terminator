@echo off
echo 🚀 Starting Terminator development environment...

echo 📡 Starting Go backend on port 8080...
cd backend
start "Terminator Backend" cmd /k "go run main.go"

echo 🌐 Starting React frontend on port 3000...
cd ..\web
start "Terminator Frontend" cmd /k "npm start"

echo ✅ Development servers starting!
echo 🔗 Backend API: http://localhost:8080
echo 🔗 Frontend App: http://localhost:3000
echo 🔗 Health Check: http://localhost:8080/health

pause
