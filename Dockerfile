# Backend Dockerfile
FROM golang:1.21-alpine AS backend-builder

WORKDIR /app
COPY backend/go.mod backend/go.sum ./
RUN go mod download

COPY backend/ ./
RUN go build -o main .

# Frontend Dockerfile
FROM node:18-alpine AS frontend-builder

WORKDIR /app
COPY web/package*.json ./
RUN npm ci

COPY web/ ./
RUN npm run build

# Final image
FROM alpine:latest

# Install runtime dependencies
RUN apk --no-cache add ca-certificates
WORKDIR /root/

# Copy backend binary
COPY --from=backend-builder /app/main .

# Copy frontend build
COPY --from=frontend-builder /app/build ./web

# Expose port
EXPOSE 8080

# Run backend (which serves both API and static files)
CMD ["./main"]
