package api

import (
	"github.com/SynapseInnovate/Terminator/backend/controllers"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

// SetupRouter configures the API routes
func SetupRouter() *gin.Engine {
	router := gin.Default()

	// CORS middleware
	config := cors.DefaultConfig()
	config.AllowAllOrigins = true
	config.AllowMethods = []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Type", "Accept", "Authorization"}
	router.Use(cors.New(config))

	// Middleware for logging
	router.Use(gin.Logger())
	router.Use(gin.Recovery())

	// Health check endpoint
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "ok",
			"service": "terminator-api",
			"version": "1.0.0",
		})
	})

	// API routes
	api := router.Group("/api")
	{
		resourceController := controllers.NewResourceController()

		// Resource endpoints
		api.GET("/resources", resourceController.GetResources)
		api.GET("/resources/:id", resourceController.GetResource)
		api.PUT("/resources/:id", resourceController.UpdateResource)
		api.DELETE("/resources/:id", resourceController.DeleteResource)

		// Namespace endpoints
		api.GET("/namespaces", resourceController.GetNamespaces)

		// Statistics endpoint
		api.GET("/stats", resourceController.GetStats)

		// Custom Resource Definitions
		api.GET("/crds", resourceController.GetCRDs)
	}

	return router
}
