package main

import (
	"flag"
	"log"
	"os"
	"github.com/SynapseInnovate/Terminator/backend/api"
)

func main() {
	// Command line flags
	var useMock bool
	var kubeconfig string
	var port string

	flag.BoolVar(&useMock, "mock", false, "Use mock data instead of actual Kubernetes API calls")
	flag.StringVar(&kubeconfig, "kubeconfig", "", "Path to kubeconfig file (optional, defaults to in-cluster config or ~/.kube/config)")
	flag.StringVar(&port, "port", "8080", "Port to run the server on")
	flag.Parse()

	// Set environment variables for the API to use
	if useMock {
		os.Setenv("USE_MOCK_DATA", "true")
		log.Println("🎭 Running in MOCK mode - using mock data instead of Kubernetes API")
	} else {
		os.Setenv("USE_MOCK_DATA", "false")
		log.Println("☸️  Running in KUBERNETES mode - connecting to actual cluster")
	}

	if kubeconfig != "" {
		os.Setenv("KUBECONFIG_PATH", kubeconfig)
		log.Printf("📄 Using kubeconfig: %s", kubeconfig)
	}

	// Setup router
	router := api.SetupRouter()

	// Start server
	log.Printf("🚀 Terminator API server starting on port %s...", port)
	log.Printf("📡 Health check: http://localhost:%s/health", port)
	log.Printf("🔗 API endpoints: http://localhost:%s/api", port)

	if useMock {
		log.Println("💡 To use real Kubernetes API, restart without the -mock flag")
	} else {
		log.Println("💡 To use mock data for testing, restart with the -mock flag")
	}

	if err := router.Run(":" + port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
