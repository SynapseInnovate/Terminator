package models

import (
	"time"

	"github.com/google/uuid"
)

// MockData provides mock Kubernetes resources for development
var MockResources = []KubernetesResource{
	// Pods
	{
		ID:        uuid.New().String(),
		Name:      "nginx-deployment-7d8c4c5d6f-abc123",
		Namespace: "default",
		Type:      TypePod,
		Status:    StatusRunning,
		CreatedAt: time.Now().Add(-2 * time.Hour),
		UpdatedAt: time.Now().Add(-10 * time.Minute),
		Labels: map[string]string{
			"app":     "nginx",
			"version": "1.21",
		},
		Annotations: map[string]string{
			"deployment.kubernetes.io/revision": "1",
		},
		IsHealthy: true,
		Message:   "Pod is running successfully",
	},
	{
		ID:        uuid.New().String(),
		Name:      "redis-master-xyz789",
		Namespace: "default",
		Type:      TypePod,
		Status:    StatusCrashLoopBackOff,
		CreatedAt: time.Now().Add(-4 * time.Hour),
		UpdatedAt: time.Now().Add(-2 * time.Minute),
		Labels: map[string]string{
			"app":  "redis",
			"role": "master",
		},
		IsHealthy: false,
		Message:   "Container redis exited with code 1",
	},
	{
		ID:        uuid.New().String(),
		Name:      "postgres-backup-job-123",
		Namespace: "database",
		Type:      TypePod,
		Status:    StatusImagePullBackOff,
		CreatedAt: time.Now().Add(-6 * time.Hour),
		UpdatedAt: time.Now().Add(-5 * time.Minute),
		Labels: map[string]string{
			"job-name": "postgres-backup",
		},
		IsHealthy: false,
		Message:   "Failed to pull image postgres:13-backup",
	},
	{
		ID:        uuid.New().String(),
		Name:      "stuck-terminating-pod",
		Namespace: "kube-system",
		Type:      TypePod,
		Status:    StatusTerminating,
		CreatedAt: time.Now().Add(-24 * time.Hour),
		UpdatedAt: time.Now().Add(-3 * time.Hour),
		Labels: map[string]string{
			"app": "stuck-pod",
		},
		IsHealthy: false,
		Message:   "Pod stuck in terminating state for 3 hours",
	},

	// Deployments
	{
		ID:        uuid.New().String(),
		Name:      "nginx-deployment",
		Namespace: "default",
		Type:      TypeDeployment,
		Status:    StatusRunning,
		CreatedAt: time.Now().Add(-3 * time.Hour),
		UpdatedAt: time.Now().Add(-15 * time.Minute),
		Labels: map[string]string{
			"app": "nginx",
		},
		IsHealthy: true,
		Message:   "Deployment is ready",
		Replicas: &ReplicaInfo{
			Desired:   3,
			Current:   3,
			Ready:     3,
			Available: 3,
		},
	},
	{
		ID:        uuid.New().String(),
		Name:      "failing-api-deployment",
		Namespace: "api",
		Type:      TypeDeployment,
		Status:    StatusFailed,
		CreatedAt: time.Now().Add(-5 * time.Hour),
		UpdatedAt: time.Now().Add(-1 * time.Minute),
		Labels: map[string]string{
			"app":     "api",
			"version": "v2.1.0",
		},
		IsHealthy: false,
		Message:   "Deployment has minimum availability",
		Replicas: &ReplicaInfo{
			Desired:   5,
			Current:   2,
			Ready:     1,
			Available: 1,
		},
	},

	// Services
	{
		ID:        uuid.New().String(),
		Name:      "nginx-service",
		Namespace: "default",
		Type:      TypeService,
		Status:    StatusRunning,
		CreatedAt: time.Now().Add(-3 * time.Hour),
		UpdatedAt: time.Now().Add(-3 * time.Hour),
		Labels: map[string]string{
			"app": "nginx",
		},
		IsHealthy: true,
		Message:   "Service is active",
	},
	{
		ID:        uuid.New().String(),
		Name:      "redis-service",
		Namespace: "default",
		Type:      TypeService,
		Status:    StatusRunning,
		CreatedAt: time.Now().Add(-4 * time.Hour),
		UpdatedAt: time.Now().Add(-4 * time.Hour),
		Labels: map[string]string{
			"app": "redis",
		},
		IsHealthy: true,
		Message:   "Service is active",
	},

	// ConfigMaps
	{
		ID:        uuid.New().String(),
		Name:      "app-config",
		Namespace: "default",
		Type:      TypeConfigMap,
		Status:    StatusRunning,
		CreatedAt: time.Now().Add(-1 * time.Hour),
		UpdatedAt: time.Now().Add(-30 * time.Minute),
		Labels: map[string]string{
			"app": "nginx",
		},
		IsHealthy: true,
		Message:   "ConfigMap is ready",
	},

	// Custom Resources
	{
		ID:        uuid.New().String(),
		Name:      "my-custom-app",
		Namespace: "custom-ns",
		Type:      TypeCustomResource,
		Status:    StatusRunning,
		CreatedAt: time.Now().Add(-2 * time.Hour),
		UpdatedAt: time.Now().Add(-20 * time.Minute),
		Labels: map[string]string{
			"crd.example.com/type": "application",
		},
		IsHealthy: true,
		Message:   "Custom resource is reconciled",
	},
	{
		ID:        uuid.New().String(),
		Name:      "broken-custom-resource",
		Namespace: "custom-ns",
		Type:      TypeCustomResource,
		Status:    StatusFailed,
		CreatedAt: time.Now().Add(-8 * time.Hour),
		UpdatedAt: time.Now().Add(-1 * time.Hour),
		Labels: map[string]string{
			"crd.example.com/type": "database",
		},
		IsHealthy: false,
		Message:   "Controller failed to reconcile resource",
	},
}

// MockCRDs provides mock Custom Resource Definitions
var MockCRDs = []CustomResourceDefinition{
	{
		ID:          uuid.New().String(),
		Name:        "applications.example.com",
		Group:       "example.com",
		Version:     "v1",
		Kind:        "Application",
		Scope:       "Namespaced",
		CreatedAt:   time.Now().Add(-24 * time.Hour),
		Description: "Custom application resource for managing containerized applications",
	},
	{
		ID:          uuid.New().String(),
		Name:        "databases.db.example.com",
		Group:       "db.example.com",
		Version:     "v1beta1",
		Kind:        "Database",
		Scope:       "Namespaced",
		CreatedAt:   time.Now().Add(-48 * time.Hour),
		Description: "Manages database instances and configurations",
	},
	{
		ID:          uuid.New().String(),
		Name:        "backups.backup.example.com",
		Group:       "backup.example.com",
		Version:     "v1",
		Kind:        "Backup",
		Scope:       "Cluster",
		CreatedAt:   time.Now().Add(-72 * time.Hour),
		Description: "Automated backup jobs for cluster resources",
	},
}
