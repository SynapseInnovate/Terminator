package controllers

import (
	"context"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/SynapseInnovate/Terminator/backend/models"
	"github.com/SynapseInnovate/Terminator/backend/services"

	"github.com/gin-gonic/gin"
)

// ResourceController handles resource-related endpoints
type ResourceController struct {
	kubernetesService *services.KubernetesService
	useMockData       bool
}

// NewResourceController creates a new resource controller
func NewResourceController() *ResourceController {
	// Check if we should use mock data
	useMockData := os.Getenv("USE_MOCK_DATA") == "true"

	var kubernetesService *services.KubernetesService
	var err error

	if !useMockData {
		kubernetesService, err = services.NewKubernetesService()
		if err != nil {
			// Log the error and fallback to mock data
			println("Warning: Failed to connect to Kubernetes cluster, falling back to mock data:", err.Error())
			println("To connect to a real Kubernetes cluster:")
			println("1. Ensure kubectl is configured and working")
			println("2. Set KUBECONFIG environment variable if needed")
			println("3. Or run this application inside a Kubernetes cluster")
			println("4. Or use the -mock flag to explicitly use mock data")
			useMockData = true
			kubernetesService = nil
		} else {
			println("✅ Successfully connected to Kubernetes cluster")
		}
	} else {
		println("🎭 Using mock data as requested")
	}

	return &ResourceController{
		kubernetesService: kubernetesService,
		useMockData:       useMockData,
	}
}

// GetResources handles GET /api/resources
func (rc *ResourceController) GetResources(c *gin.Context) {
	ctx := context.Background()

	// Parse query parameters
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "20"))
	resourceType := c.Query("type")
	namespace := c.Query("namespace")
	status := c.Query("status")
	search := c.Query("search")
	healthyOnly := c.Query("healthy") == "true"

	// Use Kubernetes service if available and not using mock data, otherwise fallback to mock data
	if rc.kubernetesService != nil && !rc.useMockData {
		resources, total, err := rc.kubernetesService.GetResources(ctx, namespace, resourceType, status, search, healthyOnly, page, pageSize)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch resources from Kubernetes: " + err.Error()})
			return
		}

		// Get statistics
		stats, err := rc.kubernetesService.GetStats(ctx, namespace)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch stats from Kubernetes: " + err.Error()})
			return
		}

		response := models.ResourceListResponse{
			Resources: resources,
			Total:     total,
			Page:      page,
			PageSize:  pageSize,
			Stats:     *stats,
		}

		c.JSON(http.StatusOK, response)
	} else {
		// Fallback to mock data
		rc.getMockResources(c, page, pageSize, resourceType, namespace, status, search, healthyOnly)
	}
}

// GetResource handles GET /api/resources/:id
func (rc *ResourceController) GetResource(c *gin.Context) {
	ctx := context.Background()
	id := c.Param("id")

	// Use Kubernetes service if available and not using mock data, otherwise fallback to mock data
	if rc.kubernetesService != nil && !rc.useMockData {
		resource, err := rc.kubernetesService.GetResource(ctx, id)
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Resource not found: " + err.Error()})
			return
		}

		c.JSON(http.StatusOK, resource)
	} else {
		// Fallback to mock data
		rc.getMockResource(c, id)
	}
}

// UpdateResource handles PUT /api/resources/:id
func (rc *ResourceController) UpdateResource(c *gin.Context) {
	ctx := context.Background()
	id := c.Param("id")

	var updateData map[string]interface{}
	if err := c.ShouldBindJSON(&updateData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON"})
		return
	}

	// Use Kubernetes service if available and not using mock data, otherwise fallback to mock data
	if rc.kubernetesService != nil && !rc.useMockData {
		err := rc.kubernetesService.UpdateResource(ctx, id, updateData)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update resource: " + err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"message": "Resource updated successfully",
			"id":      id,
		})
	} else {
		// Fallback to mock data
		rc.updateMockResource(c, id, updateData)
	}
}

// DeleteResource handles DELETE /api/resources/:id
func (rc *ResourceController) DeleteResource(c *gin.Context) {
	ctx := context.Background()
	id := c.Param("id")

	// Use Kubernetes service if available and not using mock data, otherwise fallback to mock data
	if rc.kubernetesService != nil && !rc.useMockData {
		err := rc.kubernetesService.DeleteResource(ctx, id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete resource: " + err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"message": "Resource deleted successfully",
			"id":      id,
		})
	} else {
		// Fallback to mock data
		rc.deleteMockResource(c, id)
	}
}

// GetStats handles GET /api/stats
func (rc *ResourceController) GetStats(c *gin.Context) {
	ctx := context.Background()
	namespace := c.Query("namespace") // Get namespace from query parameter

	// Use Kubernetes service if available, otherwise fallback to mock data
	if rc.kubernetesService != nil && !rc.useMockData {
		stats, err := rc.kubernetesService.GetStats(ctx, namespace)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch stats from Kubernetes: " + err.Error()})
			return
		}

		c.JSON(http.StatusOK, stats)
	} else {
		// Fallback to mock data
		rc.getMockStats(c, namespace)
	}
}

// GetCRDs handles GET /api/crds
func (rc *ResourceController) GetCRDs(c *gin.Context) {
	ctx := context.Background()

	// Use Kubernetes service if available, otherwise fallback to mock data
	if rc.kubernetesService != nil {
		crds, err := rc.kubernetesService.GetCRDs(ctx)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch CRDs from Kubernetes: " + err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"crds":  crds,
			"total": len(crds),
		})
	} else {
		// Fallback to mock data
		rc.getMockCRDs(c)
	}
}

// GetNamespaces handles GET /api/namespaces
func (rc *ResourceController) GetNamespaces(c *gin.Context) {
	ctx := context.Background()

	// Use Kubernetes service if available, otherwise fallback to mock data
	if rc.kubernetesService != nil && !rc.useMockData {
		namespaces, err := rc.kubernetesService.GetNamespaces(ctx)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch namespaces from Kubernetes: " + err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"namespaces": namespaces,
			"total":      len(namespaces),
		})
	} else {
		// Fallback to mock data
		rc.getMockNamespaces(c)
	}
}

// Helper functions

func filterResources(resources []models.KubernetesResource, resourceType, namespace, status, search string, healthyOnly bool) []models.KubernetesResource {
	var filtered []models.KubernetesResource

	for _, resource := range resources {
		// Filter by type
		if resourceType != "" && string(resource.Type) != resourceType {
			continue
		}

		// Filter by namespace
		if namespace != "" && resource.Namespace != namespace {
			continue
		}

		// Filter by status
		if status != "" && string(resource.Status) != status {
			continue
		}

		// Filter by health
		if healthyOnly && !resource.IsHealthy {
			continue
		}

		// Filter by search term
		if search != "" {
			searchLower := strings.ToLower(search)
			if !strings.Contains(strings.ToLower(resource.Name), searchLower) &&
				!strings.Contains(strings.ToLower(resource.Namespace), searchLower) {
				continue
			}
		}

		filtered = append(filtered, resource)
	}

	return filtered
}

func calculateStats(resources []models.KubernetesResource) models.ClusterStats {
	stats := models.ClusterStats{
		ResourcesByType:   make(map[models.ResourceType]int),
		ResourcesByStatus: make(map[models.ResourceStatus]int),
	}

	for _, resource := range resources {
		stats.TotalResources++
		stats.ResourcesByType[resource.Type]++
		stats.ResourcesByStatus[resource.Status]++

		if resource.IsHealthy {
			stats.HealthyResources++
		} else {
			stats.UnhealthyResources++
		}

		if resource.Status == models.StatusTerminating {
			stats.TerminatingResources++
		}

		if resource.Status == models.StatusCrashLoopBackOff ||
			resource.Status == models.StatusImagePullBackOff ||
			(resource.Status == models.StatusTerminating &&
				time.Since(resource.UpdatedAt) > time.Hour) {
			stats.StuckResources++
		}
	}

	return stats
}

func generateMockYAML(resource models.KubernetesResource) string {
	// Generate a mock YAML representation
	return `apiVersion: v1
kind: ` + string(resource.Type) + `
metadata:
  name: ` + resource.Name + `
  namespace: ` + resource.Namespace + `
  labels:
    app: ` + resource.Labels["app"] + `
  annotations:
    kubectl.kubernetes.io/last-applied-configuration: |
      {"apiVersion":"v1","kind":"` + string(resource.Type) + `","metadata":{"name":"` + resource.Name + `"}}
spec:
  # Mock spec content
  replicas: ` + strconv.Itoa(int(resource.Replicas.Desired)) + `
status:
  phase: ` + string(resource.Status) + `
  message: ` + resource.Message
}

// Fallback methods for when Kubernetes service is not available

func (rc *ResourceController) getMockResources(c *gin.Context, page, pageSize int, resourceType, namespace, status, search string, healthyOnly bool) {
	// Filter resources
	filteredResources := filterResources(models.MockResources, resourceType, namespace, status, search, healthyOnly)

	// Paginate
	start := (page - 1) * pageSize
	end := start + pageSize
	if start > len(filteredResources) {
		start = len(filteredResources)
	}
	if end > len(filteredResources) {
		end = len(filteredResources)
	}

	paginatedResources := filteredResources[start:end]

	// Calculate statistics from filtered resources
	stats := calculateStats(filteredResources)

	response := models.ResourceListResponse{
		Resources: paginatedResources,
		Total:     len(filteredResources),
		Page:      page,
		PageSize:  pageSize,
		Stats:     stats,
	}

	c.JSON(http.StatusOK, response)
}

func (rc *ResourceController) getMockResource(c *gin.Context, id string) {
	// Find resource by ID
	for _, resource := range models.MockResources {
		if resource.ID == id {
			// Create detailed response with mock events
			detail := models.ResourceDetail{
				KubernetesResource: resource,
				Events: []models.ResourceEvent{
					{
						Type:      "Normal",
						Reason:    "Created",
						Message:   "Resource created successfully",
						Timestamp: resource.CreatedAt,
						Source:    "controller-manager",
					},
					{
						Type:      "Normal",
						Reason:    "Updated",
						Message:   "Resource configuration updated",
						Timestamp: resource.UpdatedAt,
						Source:    "controller-manager",
					},
				},
				YAML: generateMockYAML(resource),
			}

			// Add failure events for unhealthy resources
			if !resource.IsHealthy {
				detail.Events = append(detail.Events, models.ResourceEvent{
					Type:      "Warning",
					Reason:    "Failed",
					Message:   resource.Message,
					Timestamp: time.Now().Add(-5 * time.Minute),
					Source:    "kubelet",
				})
			}

			c.JSON(http.StatusOK, detail)
			return
		}
	}

	c.JSON(http.StatusNotFound, gin.H{"error": "Resource not found"})
}

func (rc *ResourceController) updateMockResource(c *gin.Context, id string, updateData map[string]interface{}) {
	// Find and update resource
	for i, resource := range models.MockResources {
		if resource.ID == id {
			// In a real implementation, you would apply the updates
			// For now, just update the timestamp
			models.MockResources[i].UpdatedAt = time.Now()

			c.JSON(http.StatusOK, gin.H{
				"message":  "Resource updated successfully",
				"resource": models.MockResources[i],
			})
			return
		}
	}

	c.JSON(http.StatusNotFound, gin.H{"error": "Resource not found"})
}

func (rc *ResourceController) deleteMockResource(c *gin.Context, id string) {
	// Find and "delete" resource (remove from mock data)
	for i, resource := range models.MockResources {
		if resource.ID == id {
			// Remove from slice
			models.MockResources = append(models.MockResources[:i], models.MockResources[i+1:]...)

			c.JSON(http.StatusOK, gin.H{
				"message": "Resource deleted successfully",
				"id":      id,
			})
			return
		}
	}

	c.JSON(http.StatusNotFound, gin.H{"error": "Resource not found"})
}

func (rc *ResourceController) getMockStats(c *gin.Context, namespace string) {
	// Filter mock resources by namespace if provided
	var filteredResources []models.KubernetesResource
	if namespace != "" {
		for _, resource := range models.MockResources {
			if resource.Namespace == namespace {
				filteredResources = append(filteredResources, resource)
			}
		}
	} else {
		filteredResources = models.MockResources
	}

	stats := calculateStats(filteredResources)
	c.JSON(http.StatusOK, stats)
}

func (rc *ResourceController) getMockCRDs(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"crds":  models.MockCRDs,
		"total": len(models.MockCRDs),
	})
}

func (rc *ResourceController) getMockNamespaces(c *gin.Context) {
	// Mock namespaces data
	mockNamespaces := []models.NamespaceInfo{
		{
			Name:      "default",
			Status:    "Active",
			CreatedAt: time.Now().Add(-30 * 24 * time.Hour),
			Labels:    map[string]string{"name": "default"},
		},
		{
			Name:      "kube-system",
			Status:    "Active",
			CreatedAt: time.Now().Add(-30 * 24 * time.Hour),
			Labels:    map[string]string{"name": "kube-system"},
		},
		{
			Name:      "kube-public",
			Status:    "Active",
			CreatedAt: time.Now().Add(-30 * 24 * time.Hour),
			Labels:    map[string]string{"name": "kube-public"},
		},
		{
			Name:      "kube-node-lease",
			Status:    "Active",
			CreatedAt: time.Now().Add(-30 * 24 * time.Hour),
			Labels:    map[string]string{"name": "kube-node-lease"},
		},
		{
			Name:      "istio-system",
			Status:    "Active",
			CreatedAt: time.Now().Add(-10 * 24 * time.Hour),
			Labels:    map[string]string{"name": "istio-system", "istio-injection": "disabled"},
		},
		{
			Name:      "monitoring",
			Status:    "Active",
			CreatedAt: time.Now().Add(-5 * 24 * time.Hour),
			Labels:    map[string]string{"name": "monitoring"},
		},
		{
			Name:      "logging",
			Status:    "Active",
			CreatedAt: time.Now().Add(-5 * 24 * time.Hour),
			Labels:    map[string]string{"name": "logging"},
		},
		{
			Name:      "ingress-nginx",
			Status:    "Active",
			CreatedAt: time.Now().Add(-7 * 24 * time.Hour),
			Labels:    map[string]string{"name": "ingress-nginx"},
		},
		{
			Name:      "cert-manager",
			Status:    "Active",
			CreatedAt: time.Now().Add(-3 * 24 * time.Hour),
			Labels:    map[string]string{"name": "cert-manager"},
		},
		{
			Name:      "gitlab-runner",
			Status:    "Active",
			CreatedAt: time.Now().Add(-2 * 24 * time.Hour),
			Labels:    map[string]string{"name": "gitlab-runner"},
		},
	}

	c.JSON(http.StatusOK, gin.H{
		"namespaces": mockNamespaces,
		"total":      len(mockNamespaces),
	})
}
