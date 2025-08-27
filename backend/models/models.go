package models

import (
	"time"
)

// ResourceStatus represents the status of a Kubernetes resource
type ResourceStatus string

const (
	StatusRunning          ResourceStatus = "Running"
	StatusPending          ResourceStatus = "Pending"
	StatusFailed           ResourceStatus = "Failed"
	StatusCrashLoopBackOff ResourceStatus = "CrashLoopBackOff"
	StatusImagePullBackOff ResourceStatus = "ImagePullBackOff"
	StatusTerminating      ResourceStatus = "Terminating"
	StatusCompleted        ResourceStatus = "Completed"
	StatusUnknown          ResourceStatus = "Unknown"
)

// ResourceType represents different types of Kubernetes resources
type ResourceType string

const (
	TypePod                   ResourceType = "Pod"
	TypeDeployment            ResourceType = "Deployment"
	TypeService               ResourceType = "Service"
	TypeConfigMap             ResourceType = "ConfigMap"
	TypeSecret                ResourceType = "Secret"
	TypeIngress               ResourceType = "Ingress"
	TypePersistentVolume      ResourceType = "PersistentVolume"
	TypePersistentVolumeClaim ResourceType = "PersistentVolumeClaim"
	TypeCustomResource        ResourceType = "CustomResource"
)

// KubernetesResource represents any Kubernetes resource
type KubernetesResource struct {
	ID          string            `json:"id"`
	Name        string            `json:"name"`
	Namespace   string            `json:"namespace"`
	Type        ResourceType      `json:"type"`
	Status      ResourceStatus    `json:"status"`
	CreatedAt   time.Time         `json:"createdAt"`
	UpdatedAt   time.Time         `json:"updatedAt"`
	Labels      map[string]string `json:"labels"`
	Annotations map[string]string `json:"annotations"`
	Spec        interface{}       `json:"spec,omitempty"`
	IsHealthy   bool              `json:"isHealthy"`
	Message     string            `json:"message,omitempty"`
	Replicas    *ReplicaInfo      `json:"replicas,omitempty"`
}

// ReplicaInfo holds replica information for resources that support it
type ReplicaInfo struct {
	Desired   int32 `json:"desired"`
	Current   int32 `json:"current"`
	Ready     int32 `json:"ready"`
	Available int32 `json:"available"`
}

// CustomResourceDefinition represents a CRD
type CustomResourceDefinition struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Group       string    `json:"group"`
	Version     string    `json:"version"`
	Kind        string    `json:"kind"`
	Scope       string    `json:"scope"`
	CreatedAt   time.Time `json:"createdAt"`
	Description string    `json:"description"`
}

// ClusterStats represents cluster overview statistics
type ClusterStats struct {
	TotalResources       int                    `json:"totalResources"`
	HealthyResources     int                    `json:"healthyResources"`
	UnhealthyResources   int                    `json:"unhealthyResources"`
	StuckResources       int                    `json:"stuckResources"`
	TerminatingResources int                    `json:"terminatingResources"`
	ResourcesByType      map[ResourceType]int   `json:"resourcesByType"`
	ResourcesByStatus    map[ResourceStatus]int `json:"resourcesByStatus"`
}

// ResourceListResponse represents the response for resource listing
type ResourceListResponse struct {
	Resources []KubernetesResource `json:"resources"`
	Total     int                  `json:"total"`
	Page      int                  `json:"page"`
	PageSize  int                  `json:"pageSize"`
	Stats     ClusterStats         `json:"stats"`
}

// ResourceDetail represents detailed information about a resource
type ResourceDetail struct {
	KubernetesResource
	Events []ResourceEvent `json:"events"`
	YAML   string          `json:"yaml"`
}

// ResourceEvent represents events related to a resource
type ResourceEvent struct {
	Type      string    `json:"type"`
	Reason    string    `json:"reason"`
	Message   string    `json:"message"`
	Timestamp time.Time `json:"timestamp"`
	Source    string    `json:"source"`
}

// NamespaceInfo represents namespace information
type NamespaceInfo struct {
	Name      string            `json:"name"`
	Status    string            `json:"status"`
	CreatedAt time.Time         `json:"createdAt"`
	Labels    map[string]string `json:"labels,omitempty"`
}
