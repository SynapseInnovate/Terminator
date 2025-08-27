#!/bin/bash

# Terminator Development Setup Script

echo "🚀 Starting Terminator development environment..."

# Start backend
echo "📡 Starting Go backend on port 8080..."
cd backend
go run main.go &
BACKEND_PID=$!

# Wait for backend to start
sleep 2

# Start frontend
echo "🌐 Starting React frontend on port 3000..."
cd ../web
npm start &
FRONTEND_PID=$!

echo "✅ Development servers started!"
echo "🔗 Backend API: http://localhost:8080"
echo "🔗 Frontend App: http://localhost:3000"
echo "🔗 Health Check: http://localhost:8080/health"

# Function to cleanup on exit
cleanup() {
    echo "🛑 Stopping development servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Set trap to cleanup on exit
trap cleanup SIGINT SIGTERM

# Wait for processes
wait
