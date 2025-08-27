package services

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	"github.com/SynapseInnovate/Terminator/backend/models"

	appsv1 "k8s.io/api/apps/v1"
	corev1 "k8s.io/api/core/v1"
	extensionsv1 "k8s.io/api/extensions/v1beta1"
	networkingv1 "k8s.io/api/networking/v1"
	apiextensionsclientset "k8s.io/apiextensions-apiserver/pkg/client/clientset/clientset"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	"k8s.io/client-go/kubernetes"
	"k8s.io/client-go/rest"
	"k8s.io/client-go/tools/clientcmd"
	"k8s.io/client-go/util/homedir"
)

// KubernetesService handles Kubernetes API operations
type KubernetesService struct {
	clientset           *kubernetes.Clientset
	apiextensionsClient *apiextensionsclientset.Clientset
	config              *rest.Config
}

// NewKubernetesService creates a new Kubernetes service
func NewKubernetesService() (*KubernetesService, error) {
	config, err := getKubernetesConfig()
	if err != nil {
		return nil, fmt.Errorf("failed to get kubernetes config: %v", err)
	}

	clientset, err := kubernetes.NewForConfig(config)
	if err != nil {
		return nil, fmt.Errorf("failed to create kubernetes client: %v", err)
	}

	apiextensionsClient, err := apiextensionsclientset.NewForConfig(config)
	if err != nil {
		return nil, fmt.Errorf("failed to create apiextensions client: %v", err)
	}

	return &KubernetesService{
		clientset:           clientset,
		apiextensionsClient: apiextensionsClient,
		config:              config,
	}, nil
}

// getKubernetesConfig gets the Kubernetes configuration
func getKubernetesConfig() (*rest.Config, error) {
	// Try in-cluster config first
	if config, err := rest.InClusterConfig(); err == nil {
		return config, nil
	}

	// Try kubeconfig file
	var kubeconfig string

	// Check for custom kubeconfig path from command line flag
	if kubeconfigPath := os.Getenv("KUBECONFIG_PATH"); kubeconfigPath != "" {
		kubeconfig = kubeconfigPath
	} else if kubeconfigEnv := os.Getenv("KUBECONFIG"); kubeconfigEnv != "" {
		// Check standard KUBECONFIG environment variable
		kubeconfig = kubeconfigEnv
	} else if home := homedir.HomeDir(); home != "" {
		// Default to ~/.kube/config
		kubeconfig = filepath.Join(home, ".kube", "config")
	}

	config, err := clientcmd.BuildConfigFromFlags("", kubeconfig)
	if err != nil {
		return nil, fmt.Errorf("failed to build config from kubeconfig '%s': %v", kubeconfig, err)
	}

	return config, nil
}

// GetResources retrieves Kubernetes resources with filtering and pagination
func (ks *KubernetesService) GetResources(ctx context.Context, namespace, resourceType, status, search string, healthyOnly bool, page, pageSize int) ([]models.KubernetesResource, int, error) {
	// Add timeout to prevent hanging
	ctx, cancel := context.WithTimeout(ctx, 30*time.Second)
	defer cancel()

	var allResources []models.KubernetesResource

	// Get different types of resources
	namespaceList := []string{}
	if namespace != "" {
		namespaceList = []string{namespace}
	} else {
		// Limit to common namespaces for faster initial load
		commonNamespaces := []string{"default", "kube-system", "kube-public"}

		// Get all namespaces but limit them for performance
		namespaces, err := ks.clientset.CoreV1().Namespaces().List(ctx, metav1.ListOptions{
			Limit: 20, // Limit to first 20 namespaces
		})
		if err != nil {
			// Fall back to common namespaces if we can't list all
			fmt.Printf("Warning: failed to list namespaces, using common ones: %v\n", err)
			namespaceList = commonNamespaces
		} else {
			for _, ns := range namespaces.Items {
				namespaceList = append(namespaceList, ns.Name)
			}
			// If we have too many namespaces, limit to first 10 for initial load
			if len(namespaceList) > 10 {
				namespaceList = namespaceList[:10]
			}
		}
	}

	// Process namespaces in batches for better performance
	for _, ns := range namespaceList {
		select {
		case <-ctx.Done():
			return nil, 0, fmt.Errorf("request timeout")
		default:
		}

		// Get Pods (limit to recent ones for performance)
		if resourceType == "" || resourceType == "Pod" {
			pods, err := ks.getPodsLimited(ctx, ns, 50) // Limit to 50 pods per namespace
			if err != nil {
				fmt.Printf("Warning: failed to get pods in namespace %s: %v\n", ns, err)
			} else {
				allResources = append(allResources, pods...)
			}
		}

		// Get Deployments
		if resourceType == "" || resourceType == "Deployment" {
			deployments, err := ks.getDeploymentsLimited(ctx, ns, 20) // Limit deployments
			if err != nil {
				fmt.Printf("Warning: failed to get deployments in namespace %s: %v\n", ns, err)
			} else {
				allResources = append(allResources, deployments...)
			}
		}

		// Get Services
		if resourceType == "" || resourceType == "Service" {
			services, err := ks.getServicesLimited(ctx, ns, 20) // Limit services
			if err != nil {
				fmt.Printf("Warning: failed to get services in namespace %s: %v\n", ns, err)
			} else {
				allResources = append(allResources, services...)
			}
		}

		// Only get other resource types if specifically requested or if we have few resources so far
		if len(allResources) < 100 || resourceType != "" {
			// Get ConfigMaps
			if resourceType == "" || resourceType == "ConfigMap" {
				configMaps, err := ks.getConfigMapsLimited(ctx, ns, 10)
				if err != nil {
					fmt.Printf("Warning: failed to get configmaps in namespace %s: %v\n", ns, err)
				} else {
					allResources = append(allResources, configMaps...)
				}
			}

			// Get Secrets (limited due to sensitivity)
			if resourceType == "" || resourceType == "Secret" {
				secrets, err := ks.getSecretsLimited(ctx, ns, 5)
				if err != nil {
					fmt.Printf("Warning: failed to get secrets in namespace %s: %v\n", ns, err)
				} else {
					allResources = append(allResources, secrets...)
				}
			}

			// Get Ingresses
			if resourceType == "" || resourceType == "Ingress" {
				ingresses, err := ks.getIngressesLimited(ctx, ns, 10)
				if err != nil {
					fmt.Printf("Warning: failed to get ingresses in namespace %s: %v\n", ns, err)
				} else {
					allResources = append(allResources, ingresses...)
				}
			}

			// Get PersistentVolumeClaims
			if resourceType == "" || resourceType == "PersistentVolumeClaim" {
				pvcs, err := ks.getPersistentVolumeClaimsLimited(ctx, ns, 10)
				if err != nil {
					fmt.Printf("Warning: failed to get persistent volume claims in namespace %s: %v\n", ns, err)
				} else {
					allResources = append(allResources, pvcs...)
				}
			}
		}

		// If we're getting too many resources, break early for performance
		if len(allResources) > 500 {
			fmt.Printf("Limiting results to first 500 resources for performance\n")
			break
		}
	}

	// Get PersistentVolumes (cluster-scoped) only once
	if len(namespaceList) > 0 && (resourceType == "" || resourceType == "PersistentVolume") {
		pvs, err := ks.getPersistentVolumesLimited(ctx, 20)
		if err != nil {
			fmt.Printf("Warning: failed to get persistent volumes: %v\n", err)
		} else {
			allResources = append(allResources, pvs...)
		}
	}

	// Apply filters
	filteredResources := ks.filterResources(allResources, status, search, healthyOnly)

	// Sort by creation time (newest first)
	sort.Slice(filteredResources, func(i, j int) bool {
		return filteredResources[i].CreatedAt.After(filteredResources[j].CreatedAt)
	})

	total := len(filteredResources)

	// Apply pagination
	start := (page - 1) * pageSize
	end := start + pageSize
	if start > total {
		start = total
	}
	if end > total {
		end = total
	}

	paginatedResources := filteredResources[start:end]

	return paginatedResources, total, nil
}

// getPods retrieves all pods in a namespace
func (ks *KubernetesService) getPods(ctx context.Context, namespace string) ([]models.KubernetesResource, error) {
	pods, err := ks.clientset.CoreV1().Pods(namespace).List(ctx, metav1.ListOptions{})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, pod := range pods.Items {
		resource := models.KubernetesResource{
			ID:          string(pod.UID),
			Name:        pod.Name,
			Namespace:   pod.Namespace,
			Type:        models.TypePod,
			Status:      ks.convertPodStatus(pod.Status.Phase, pod.Status.ContainerStatuses),
			CreatedAt:   pod.CreationTimestamp.Time,
			UpdatedAt:   pod.Status.StartTime.Time,
			Labels:      pod.Labels,
			Annotations: pod.Annotations,
			IsHealthy:   ks.isPodHealthy(&pod),
			Message:     ks.getPodMessage(&pod),
		}

		// Add spec data
		resource.Spec = map[string]interface{}{
			"containers":     len(pod.Spec.Containers),
			"restartPolicy":  string(pod.Spec.RestartPolicy),
			"nodeName":       pod.Spec.NodeName,
			"serviceAccount": pod.Spec.ServiceAccountName,
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getDeployments retrieves all deployments in a namespace
func (ks *KubernetesService) getDeployments(ctx context.Context, namespace string) ([]models.KubernetesResource, error) {
	deployments, err := ks.clientset.AppsV1().Deployments(namespace).List(ctx, metav1.ListOptions{})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, deployment := range deployments.Items {
		resource := models.KubernetesResource{
			ID:          string(deployment.UID),
			Name:        deployment.Name,
			Namespace:   deployment.Namespace,
			Type:        models.TypeDeployment,
			Status:      ks.convertDeploymentStatus(&deployment),
			CreatedAt:   deployment.CreationTimestamp.Time,
			UpdatedAt:   time.Now(), // Use current time as we don't have a specific update timestamp
			Labels:      deployment.Labels,
			Annotations: deployment.Annotations,
			IsHealthy:   ks.isDeploymentHealthy(&deployment),
			Message:     ks.getDeploymentMessage(&deployment),
			Replicas: &models.ReplicaInfo{
				Desired:   deployment.Status.Replicas,
				Current:   deployment.Status.ReadyReplicas,
				Ready:     deployment.Status.ReadyReplicas,
				Available: deployment.Status.AvailableReplicas,
			},
		}

		// Add spec data
		resource.Spec = map[string]interface{}{
			"replicas": deployment.Spec.Replicas,
			"strategy": deployment.Spec.Strategy.Type,
			"selector": deployment.Spec.Selector,
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getServices retrieves all services in a namespace
func (ks *KubernetesService) getServices(ctx context.Context, namespace string) ([]models.KubernetesResource, error) {
	services, err := ks.clientset.CoreV1().Services(namespace).List(ctx, metav1.ListOptions{})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, service := range services.Items {
		resource := models.KubernetesResource{
			ID:          string(service.UID),
			Name:        service.Name,
			Namespace:   service.Namespace,
			Type:        models.TypeService,
			Status:      models.StatusRunning, // Services are typically always running
			CreatedAt:   service.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      service.Labels,
			Annotations: service.Annotations,
			IsHealthy:   true, // Services are typically healthy unless there are endpoint issues
			Message:     fmt.Sprintf("Service type: %s", service.Spec.Type),
		}

		// Add spec data
		resource.Spec = map[string]interface{}{
			"type":      string(service.Spec.Type),
			"ports":     len(service.Spec.Ports),
			"selector":  service.Spec.Selector,
			"clusterIP": service.Spec.ClusterIP,
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getConfigMaps retrieves all config maps in a namespace
func (ks *KubernetesService) getConfigMaps(ctx context.Context, namespace string) ([]models.KubernetesResource, error) {
	configMaps, err := ks.clientset.CoreV1().ConfigMaps(namespace).List(ctx, metav1.ListOptions{})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, cm := range configMaps.Items {
		resource := models.KubernetesResource{
			ID:          string(cm.UID),
			Name:        cm.Name,
			Namespace:   cm.Namespace,
			Type:        models.TypeConfigMap,
			Status:      models.StatusRunning,
			CreatedAt:   cm.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      cm.Labels,
			Annotations: cm.Annotations,
			IsHealthy:   true,
			Message:     fmt.Sprintf("ConfigMap with %d keys", len(cm.Data)),
		}

		// Add spec data
		resource.Spec = map[string]interface{}{
			"dataKeys": len(cm.Data),
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getSecrets retrieves all secrets in a namespace
func (ks *KubernetesService) getSecrets(ctx context.Context, namespace string) ([]models.KubernetesResource, error) {
	secrets, err := ks.clientset.CoreV1().Secrets(namespace).List(ctx, metav1.ListOptions{})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, secret := range secrets.Items {
		resource := models.KubernetesResource{
			ID:          string(secret.UID),
			Name:        secret.Name,
			Namespace:   secret.Namespace,
			Type:        models.TypeSecret,
			Status:      models.StatusRunning,
			CreatedAt:   secret.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      secret.Labels,
			Annotations: secret.Annotations,
			IsHealthy:   true,
			Message:     fmt.Sprintf("Secret type: %s", secret.Type),
		}

		// Add spec data
		resource.Spec = map[string]interface{}{
			"type":     string(secret.Type),
			"dataKeys": len(secret.Data),
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getIngresses retrieves all ingresses in a namespace
func (ks *KubernetesService) getIngresses(ctx context.Context, namespace string) ([]models.KubernetesResource, error) {
	// Try networking/v1 first, fall back to extensions/v1beta1
	ingresses, err := ks.clientset.NetworkingV1().Ingresses(namespace).List(ctx, metav1.ListOptions{})
	if err != nil {
		// Fall back to extensions/v1beta1
		ingressesV1Beta1, err := ks.clientset.ExtensionsV1beta1().Ingresses(namespace).List(ctx, metav1.ListOptions{})
		if err != nil {
			return nil, err
		}
		return ks.convertV1Beta1Ingresses(ingressesV1Beta1.Items), nil
	}

	var resources []models.KubernetesResource
	for _, ingress := range ingresses.Items {
		resource := models.KubernetesResource{
			ID:          string(ingress.UID),
			Name:        ingress.Name,
			Namespace:   ingress.Namespace,
			Type:        models.TypeIngress,
			Status:      ks.convertIngressStatus(&ingress),
			CreatedAt:   ingress.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      ingress.Labels,
			Annotations: ingress.Annotations,
			IsHealthy:   ks.isIngressHealthy(&ingress),
			Message:     ks.getIngressMessage(&ingress),
		}

		// Add spec data
		resource.Spec = map[string]interface{}{
			"rules":     len(ingress.Spec.Rules),
			"tls":       len(ingress.Spec.TLS),
			"className": ingress.Spec.IngressClassName,
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// convertV1Beta1Ingresses converts v1beta1 ingresses to our resource format
func (ks *KubernetesService) convertV1Beta1Ingresses(ingresses []extensionsv1.Ingress) []models.KubernetesResource {
	var resources []models.KubernetesResource
	for _, ingress := range ingresses {
		resource := models.KubernetesResource{
			ID:          string(ingress.UID),
			Name:        ingress.Name,
			Namespace:   ingress.Namespace,
			Type:        models.TypeIngress,
			Status:      models.StatusRunning, // Simplified for v1beta1
			CreatedAt:   ingress.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      ingress.Labels,
			Annotations: ingress.Annotations,
			IsHealthy:   true,
			Message:     "Ingress (v1beta1)",
		}

		// Add spec data
		resource.Spec = map[string]interface{}{
			"rules": len(ingress.Spec.Rules),
			"tls":   len(ingress.Spec.TLS),
		}

		resources = append(resources, resource)
	}
	return resources
}

// getPersistentVolumes retrieves all persistent volumes (cluster-scoped)
func (ks *KubernetesService) getPersistentVolumes(ctx context.Context) ([]models.KubernetesResource, error) {
	pvs, err := ks.clientset.CoreV1().PersistentVolumes().List(ctx, metav1.ListOptions{})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, pv := range pvs.Items {
		resource := models.KubernetesResource{
			ID:          string(pv.UID),
			Name:        pv.Name,
			Namespace:   "", // PVs are cluster-scoped
			Type:        models.TypePersistentVolume,
			Status:      ks.convertPVStatus(pv.Status.Phase),
			CreatedAt:   pv.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      pv.Labels,
			Annotations: pv.Annotations,
			IsHealthy:   pv.Status.Phase == corev1.VolumeAvailable || pv.Status.Phase == corev1.VolumeBound,
			Message:     fmt.Sprintf("PV Phase: %s", pv.Status.Phase),
		}

		// Add spec data
		capacity := "0"
		if storage, ok := pv.Spec.Capacity[corev1.ResourceStorage]; ok {
			capacity = storage.String()
		}
		resource.Spec = map[string]interface{}{
			"capacity":    capacity,
			"accessModes": pv.Spec.AccessModes,
			"storageClass": func() string {
				if pv.Spec.StorageClassName != "" {
					return pv.Spec.StorageClassName
				}
				return "default"
			}(),
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getPersistentVolumeClaims retrieves all persistent volume claims in a namespace
func (ks *KubernetesService) getPersistentVolumeClaims(ctx context.Context, namespace string) ([]models.KubernetesResource, error) {
	pvcs, err := ks.clientset.CoreV1().PersistentVolumeClaims(namespace).List(ctx, metav1.ListOptions{})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, pvc := range pvcs.Items {
		resource := models.KubernetesResource{
			ID:          string(pvc.UID),
			Name:        pvc.Name,
			Namespace:   pvc.Namespace,
			Type:        models.TypePersistentVolumeClaim,
			Status:      ks.convertPVCStatus(pvc.Status.Phase),
			CreatedAt:   pvc.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      pvc.Labels,
			Annotations: pvc.Annotations,
			IsHealthy:   pvc.Status.Phase == corev1.ClaimBound,
			Message:     fmt.Sprintf("PVC Phase: %s", pvc.Status.Phase),
		}

		// Add spec data
		capacity := "0"
		if storage, ok := pvc.Spec.Resources.Requests[corev1.ResourceStorage]; ok {
			capacity = storage.String()
		}
		resource.Spec = map[string]interface{}{
			"capacity":    capacity,
			"accessModes": pvc.Spec.AccessModes,
			"storageClass": func() string {
				if pvc.Spec.StorageClassName != nil {
					return *pvc.Spec.StorageClassName
				}
				return "default"
			}(),
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// Helper methods for status conversion and health checks

func (ks *KubernetesService) convertPodStatus(phase corev1.PodPhase, containerStatuses []corev1.ContainerStatus) models.ResourceStatus {
	switch phase {
	case corev1.PodRunning:
		// Check if any container is in a problematic state
		for _, cs := range containerStatuses {
			if cs.State.Waiting != nil {
				switch cs.State.Waiting.Reason {
				case "CrashLoopBackOff":
					return models.StatusCrashLoopBackOff
				case "ImagePullBackOff", "ErrImagePull":
					return models.StatusImagePullBackOff
				}
			}
		}
		return models.StatusRunning
	case corev1.PodPending:
		return models.StatusPending
	case corev1.PodSucceeded:
		return models.StatusCompleted
	case corev1.PodFailed:
		return models.StatusFailed
	default:
		return models.StatusUnknown
	}
}

func (ks *KubernetesService) convertDeploymentStatus(deployment *appsv1.Deployment) models.ResourceStatus {
	if deployment.Status.ReadyReplicas == deployment.Status.Replicas && deployment.Status.Replicas > 0 {
		return models.StatusRunning
	}
	if deployment.Status.Replicas == 0 {
		return models.StatusPending
	}
	return models.StatusPending // Scaling or updating
}

func (ks *KubernetesService) convertIngressStatus(ingress *networkingv1.Ingress) models.ResourceStatus {
	if len(ingress.Status.LoadBalancer.Ingress) > 0 {
		return models.StatusRunning
	}
	return models.StatusPending
}

func (ks *KubernetesService) convertPVStatus(phase corev1.PersistentVolumePhase) models.ResourceStatus {
	switch phase {
	case corev1.VolumeAvailable:
		return models.StatusRunning
	case corev1.VolumeBound:
		return models.StatusRunning
	case corev1.VolumeReleased:
		return models.StatusTerminating
	case corev1.VolumeFailed:
		return models.StatusFailed
	default:
		return models.StatusUnknown
	}
}

func (ks *KubernetesService) convertPVCStatus(phase corev1.PersistentVolumeClaimPhase) models.ResourceStatus {
	switch phase {
	case corev1.ClaimBound:
		return models.StatusRunning
	case corev1.ClaimPending:
		return models.StatusPending
	case corev1.ClaimLost:
		return models.StatusFailed
	default:
		return models.StatusUnknown
	}
}

func (ks *KubernetesService) isPodHealthy(pod *corev1.Pod) bool {
	if pod.Status.Phase != corev1.PodRunning {
		return pod.Status.Phase == corev1.PodSucceeded
	}

	for _, cs := range pod.Status.ContainerStatuses {
		if !cs.Ready {
			return false
		}
		if cs.State.Waiting != nil && (cs.State.Waiting.Reason == "CrashLoopBackOff" || cs.State.Waiting.Reason == "ImagePullBackOff") {
			return false
		}
	}

	return true
}

func (ks *KubernetesService) isDeploymentHealthy(deployment *appsv1.Deployment) bool {
	if deployment.Spec.Replicas == nil {
		return deployment.Status.ReadyReplicas > 0
	}
	return deployment.Status.ReadyReplicas == *deployment.Spec.Replicas
}

func (ks *KubernetesService) isIngressHealthy(ingress *networkingv1.Ingress) bool {
	return len(ingress.Status.LoadBalancer.Ingress) > 0
}

func (ks *KubernetesService) getPodMessage(pod *corev1.Pod) string {
	if pod.Status.Phase == corev1.PodRunning {
		return "Pod is running"
	}

	for _, cs := range pod.Status.ContainerStatuses {
		if cs.State.Waiting != nil && cs.State.Waiting.Message != "" {
			return cs.State.Waiting.Message
		}
		if cs.State.Terminated != nil && cs.State.Terminated.Message != "" {
			return cs.State.Terminated.Message
		}
	}

	return string(pod.Status.Phase)
}

func (ks *KubernetesService) getDeploymentMessage(deployment *appsv1.Deployment) string {
	if deployment.Status.ReadyReplicas == 0 {
		return "No ready replicas"
	}
	if deployment.Spec.Replicas != nil && deployment.Status.ReadyReplicas < *deployment.Spec.Replicas {
		return fmt.Sprintf("Scaling: %d/%d replicas ready", deployment.Status.ReadyReplicas, *deployment.Spec.Replicas)
	}
	return "Deployment is healthy"
}

func (ks *KubernetesService) getIngressMessage(ingress *networkingv1.Ingress) string {
	if len(ingress.Status.LoadBalancer.Ingress) == 0 {
		return "Waiting for load balancer"
	}
	return "Ingress is ready"
}

// filterResources applies filters to the resource list
func (ks *KubernetesService) filterResources(resources []models.KubernetesResource, status, search string, healthyOnly bool) []models.KubernetesResource {
	var filtered []models.KubernetesResource

	for _, resource := range resources {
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

// GetStats calculates cluster statistics
func (ks *KubernetesService) GetStats(ctx context.Context, namespace string) (*models.ClusterStats, error) {
	// Get all resources without pagination, filtering by namespace if provided
	allResources, _, err := ks.GetResources(ctx, namespace, "", "", "", false, 1, 10000)
	if err != nil {
		return nil, err
	}

	stats := &models.ClusterStats{
		ResourcesByType:   make(map[models.ResourceType]int),
		ResourcesByStatus: make(map[models.ResourceStatus]int),
	}

	for _, resource := range allResources {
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

		// Check for stuck resources
		if resource.Status == models.StatusCrashLoopBackOff ||
			resource.Status == models.StatusImagePullBackOff ||
			(resource.Status == models.StatusTerminating &&
				time.Since(resource.UpdatedAt) > time.Hour) {
			stats.StuckResources++
		}
	}

	return stats, nil
}

// GetResource retrieves a specific resource by ID
func (ks *KubernetesService) GetResource(ctx context.Context, id string) (*models.ResourceDetail, error) {
	// Get all resources and find the one with matching ID
	allResources, _, err := ks.GetResources(ctx, "", "", "", "", false, 1, 10000)
	if err != nil {
		return nil, err
	}

	for _, resource := range allResources {
		if resource.ID == id {
			// Get events for this resource
			events, err := ks.getResourceEvents(ctx, resource.Namespace, resource.Name)
			if err != nil {
				events = []models.ResourceEvent{} // Return empty events if we can't fetch them
			}

			// Generate YAML representation
			yaml, err := ks.getResourceYAML(ctx, &resource)
			if err != nil {
				yaml = "# Failed to retrieve YAML representation"
			}

			return &models.ResourceDetail{
				KubernetesResource: resource,
				Events:             events,
				YAML:               yaml,
			}, nil
		}
	}

	return nil, fmt.Errorf("resource not found")
}

// getResourceEvents retrieves events for a specific resource
func (ks *KubernetesService) getResourceEvents(ctx context.Context, namespace, name string) ([]models.ResourceEvent, error) {
	events, err := ks.clientset.CoreV1().Events(namespace).List(ctx, metav1.ListOptions{
		FieldSelector: fmt.Sprintf("involvedObject.name=%s", name),
	})
	if err != nil {
		return nil, err
	}

	var resourceEvents []models.ResourceEvent
	for _, event := range events.Items {
		resourceEvents = append(resourceEvents, models.ResourceEvent{
			Type:      event.Type,
			Reason:    event.Reason,
			Message:   event.Message,
			Timestamp: event.FirstTimestamp.Time,
			Source:    event.Source.Component,
		})
	}

	// Sort events by timestamp (newest first)
	sort.Slice(resourceEvents, func(i, j int) bool {
		return resourceEvents[i].Timestamp.After(resourceEvents[j].Timestamp)
	})

	return resourceEvents, nil
}

// getResourceYAML generates a YAML representation of a resource
func (ks *KubernetesService) getResourceYAML(ctx context.Context, resource *models.KubernetesResource) (string, error) {
	// This is a simplified YAML generation
	// In a real implementation, you might want to use the actual Kubernetes object's YAML
	yaml := fmt.Sprintf(`apiVersion: v1
kind: %s
metadata:
  name: %s
  namespace: %s
  uid: %s
  creationTimestamp: %s
  labels:`,
		resource.Type,
		resource.Name,
		resource.Namespace,
		resource.ID,
		resource.CreatedAt.Format(time.RFC3339))

	for k, v := range resource.Labels {
		yaml += fmt.Sprintf("\n    %s: %s", k, v)
	}

	yaml += "\n  annotations:"
	for k, v := range resource.Annotations {
		yaml += fmt.Sprintf("\n    %s: %s", k, v)
	}

	yaml += fmt.Sprintf("\nstatus:\n  phase: %s", resource.Status)

	if resource.Replicas != nil {
		yaml += fmt.Sprintf(`
spec:
  replicas: %d
status:
  replicas: %d
  readyReplicas: %d
  availableReplicas: %d`,
			resource.Replicas.Desired,
			resource.Replicas.Current,
			resource.Replicas.Ready,
			resource.Replicas.Available)
	}

	return yaml, nil
}

// GetCRDs retrieves Custom Resource Definitions
func (ks *KubernetesService) GetCRDs(ctx context.Context) ([]models.CustomResourceDefinition, error) {
	crdList, err := ks.apiextensionsClient.ApiextensionsV1().CustomResourceDefinitions().List(ctx, metav1.ListOptions{})
	if err != nil {
		return nil, err
	}

	var crds []models.CustomResourceDefinition
	for _, crd := range crdList.Items {
		for _, version := range crd.Spec.Versions {
			crds = append(crds, models.CustomResourceDefinition{
				ID:          string(crd.UID) + "-" + version.Name,
				Name:        crd.Name,
				Group:       crd.Spec.Group,
				Version:     version.Name,
				Kind:        crd.Spec.Names.Kind,
				Scope:       string(crd.Spec.Scope),
				CreatedAt:   crd.CreationTimestamp.Time,
				Description: fmt.Sprintf("Custom Resource Definition for %s", crd.Spec.Names.Kind),
			})
		}
	}

	return crds, nil
}

// DeleteResource deletes a Kubernetes resource
func (ks *KubernetesService) DeleteResource(ctx context.Context, id string) error {
	// First find the resource
	resource, err := ks.GetResource(ctx, id)
	if err != nil {
		return err
	}

	// Delete based on resource type
	switch resource.Type {
	case models.TypePod:
		return ks.clientset.CoreV1().Pods(resource.Namespace).Delete(ctx, resource.Name, metav1.DeleteOptions{})
	case models.TypeDeployment:
		return ks.clientset.AppsV1().Deployments(resource.Namespace).Delete(ctx, resource.Name, metav1.DeleteOptions{})
	case models.TypeService:
		return ks.clientset.CoreV1().Services(resource.Namespace).Delete(ctx, resource.Name, metav1.DeleteOptions{})
	case models.TypeConfigMap:
		return ks.clientset.CoreV1().ConfigMaps(resource.Namespace).Delete(ctx, resource.Name, metav1.DeleteOptions{})
	case models.TypeSecret:
		return ks.clientset.CoreV1().Secrets(resource.Namespace).Delete(ctx, resource.Name, metav1.DeleteOptions{})
	case models.TypeIngress:
		return ks.clientset.NetworkingV1().Ingresses(resource.Namespace).Delete(ctx, resource.Name, metav1.DeleteOptions{})
	case models.TypePersistentVolume:
		return ks.clientset.CoreV1().PersistentVolumes().Delete(ctx, resource.Name, metav1.DeleteOptions{})
	case models.TypePersistentVolumeClaim:
		return ks.clientset.CoreV1().PersistentVolumeClaims(resource.Namespace).Delete(ctx, resource.Name, metav1.DeleteOptions{})
	default:
		return fmt.Errorf("deletion not supported for resource type: %s", resource.Type)
	}
}

// UpdateResource updates a Kubernetes resource (simplified version)
func (ks *KubernetesService) UpdateResource(ctx context.Context, id string, updates map[string]interface{}) error {
	// This is a simplified implementation
	// In a real implementation, you would need to handle different resource types
	// and apply the updates appropriately

	resource, err := ks.GetResource(ctx, id)
	if err != nil {
		return err
	}

	// For now, we'll just handle replica count updates for deployments
	if resource.Type == models.TypeDeployment {
		if replicas, ok := updates["replicas"]; ok {
			if replicaCount, ok := replicas.(float64); ok {
				deployment, err := ks.clientset.AppsV1().Deployments(resource.Namespace).Get(ctx, resource.Name, metav1.GetOptions{})
				if err != nil {
					return err
				}

				replicas32 := int32(replicaCount)
				deployment.Spec.Replicas = &replicas32

				_, err = ks.clientset.AppsV1().Deployments(resource.Namespace).Update(ctx, deployment, metav1.UpdateOptions{})
				return err
			}
		}
	}

	return fmt.Errorf("update not supported for this resource type or update parameters")
}

// Limited versions of resource getters for better performance

// getPodsLimited retrieves a limited number of pods in a namespace
func (ks *KubernetesService) getPodsLimited(ctx context.Context, namespace string, limit int) ([]models.KubernetesResource, error) {
	pods, err := ks.clientset.CoreV1().Pods(namespace).List(ctx, metav1.ListOptions{
		Limit: int64(limit),
	})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, pod := range pods.Items {
		resource := models.KubernetesResource{
			ID:          string(pod.UID),
			Name:        pod.Name,
			Namespace:   pod.Namespace,
			Type:        models.TypePod,
			Status:      ks.convertPodStatus(pod.Status.Phase, pod.Status.ContainerStatuses),
			CreatedAt:   pod.CreationTimestamp.Time,
			UpdatedAt:   pod.Status.StartTime.Time,
			Labels:      pod.Labels,
			Annotations: pod.Annotations,
			IsHealthy:   ks.isPodHealthy(&pod),
			Message:     ks.getPodMessage(&pod),
		}

		// Add spec data
		resource.Spec = map[string]interface{}{
			"containers":     len(pod.Spec.Containers),
			"restartPolicy":  string(pod.Spec.RestartPolicy),
			"nodeName":       pod.Spec.NodeName,
			"serviceAccount": pod.Spec.ServiceAccountName,
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getDeploymentsLimited retrieves a limited number of deployments in a namespace
func (ks *KubernetesService) getDeploymentsLimited(ctx context.Context, namespace string, limit int) ([]models.KubernetesResource, error) {
	deployments, err := ks.clientset.AppsV1().Deployments(namespace).List(ctx, metav1.ListOptions{
		Limit: int64(limit),
	})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, deployment := range deployments.Items {
		resource := models.KubernetesResource{
			ID:          string(deployment.UID),
			Name:        deployment.Name,
			Namespace:   deployment.Namespace,
			Type:        models.TypeDeployment,
			Status:      ks.convertDeploymentStatus(&deployment),
			CreatedAt:   deployment.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      deployment.Labels,
			Annotations: deployment.Annotations,
			IsHealthy:   ks.isDeploymentHealthy(&deployment),
			Message:     ks.getDeploymentMessage(&deployment),
			Replicas: &models.ReplicaInfo{
				Desired:   deployment.Status.Replicas,
				Current:   deployment.Status.ReadyReplicas,
				Ready:     deployment.Status.ReadyReplicas,
				Available: deployment.Status.AvailableReplicas,
			},
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getServicesLimited retrieves a limited number of services in a namespace
func (ks *KubernetesService) getServicesLimited(ctx context.Context, namespace string, limit int) ([]models.KubernetesResource, error) {
	services, err := ks.clientset.CoreV1().Services(namespace).List(ctx, metav1.ListOptions{
		Limit: int64(limit),
	})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, service := range services.Items {
		resource := models.KubernetesResource{
			ID:          string(service.UID),
			Name:        service.Name,
			Namespace:   service.Namespace,
			Type:        models.TypeService,
			Status:      models.StatusRunning,
			CreatedAt:   service.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      service.Labels,
			Annotations: service.Annotations,
			IsHealthy:   true,
			Message:     fmt.Sprintf("Service type: %s", service.Spec.Type),
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getConfigMapsLimited retrieves a limited number of config maps in a namespace
func (ks *KubernetesService) getConfigMapsLimited(ctx context.Context, namespace string, limit int) ([]models.KubernetesResource, error) {
	configMaps, err := ks.clientset.CoreV1().ConfigMaps(namespace).List(ctx, metav1.ListOptions{
		Limit: int64(limit),
	})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, cm := range configMaps.Items {
		resource := models.KubernetesResource{
			ID:          string(cm.UID),
			Name:        cm.Name,
			Namespace:   cm.Namespace,
			Type:        models.TypeConfigMap,
			Status:      models.StatusRunning,
			CreatedAt:   cm.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      cm.Labels,
			Annotations: cm.Annotations,
			IsHealthy:   true,
			Message:     fmt.Sprintf("ConfigMap with %d keys", len(cm.Data)),
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getSecretsLimited retrieves a limited number of secrets in a namespace
func (ks *KubernetesService) getSecretsLimited(ctx context.Context, namespace string, limit int) ([]models.KubernetesResource, error) {
	secrets, err := ks.clientset.CoreV1().Secrets(namespace).List(ctx, metav1.ListOptions{
		Limit: int64(limit),
	})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, secret := range secrets.Items {
		resource := models.KubernetesResource{
			ID:          string(secret.UID),
			Name:        secret.Name,
			Namespace:   secret.Namespace,
			Type:        models.TypeSecret,
			Status:      models.StatusRunning,
			CreatedAt:   secret.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      secret.Labels,
			Annotations: secret.Annotations,
			IsHealthy:   true,
			Message:     fmt.Sprintf("Secret type: %s", secret.Type),
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getIngressesLimited retrieves a limited number of ingresses in a namespace
func (ks *KubernetesService) getIngressesLimited(ctx context.Context, namespace string, limit int) ([]models.KubernetesResource, error) {
	ingresses, err := ks.clientset.NetworkingV1().Ingresses(namespace).List(ctx, metav1.ListOptions{
		Limit: int64(limit),
	})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, ingress := range ingresses.Items {
		resource := models.KubernetesResource{
			ID:          string(ingress.UID),
			Name:        ingress.Name,
			Namespace:   ingress.Namespace,
			Type:        models.TypeIngress,
			Status:      ks.convertIngressStatus(&ingress),
			CreatedAt:   ingress.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      ingress.Labels,
			Annotations: ingress.Annotations,
			IsHealthy:   ks.isIngressHealthy(&ingress),
			Message:     ks.getIngressMessage(&ingress),
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getPersistentVolumesLimited retrieves a limited number of persistent volumes
func (ks *KubernetesService) getPersistentVolumesLimited(ctx context.Context, limit int) ([]models.KubernetesResource, error) {
	pvs, err := ks.clientset.CoreV1().PersistentVolumes().List(ctx, metav1.ListOptions{
		Limit: int64(limit),
	})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, pv := range pvs.Items {
		resource := models.KubernetesResource{
			ID:          string(pv.UID),
			Name:        pv.Name,
			Namespace:   "",
			Type:        models.TypePersistentVolume,
			Status:      ks.convertPVStatus(pv.Status.Phase),
			CreatedAt:   pv.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      pv.Labels,
			Annotations: pv.Annotations,
			IsHealthy:   pv.Status.Phase == corev1.VolumeAvailable || pv.Status.Phase == corev1.VolumeBound,
			Message:     fmt.Sprintf("PV Phase: %s", pv.Status.Phase),
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// getPersistentVolumeClaimsLimited retrieves a limited number of persistent volume claims in a namespace
func (ks *KubernetesService) getPersistentVolumeClaimsLimited(ctx context.Context, namespace string, limit int) ([]models.KubernetesResource, error) {
	pvcs, err := ks.clientset.CoreV1().PersistentVolumeClaims(namespace).List(ctx, metav1.ListOptions{
		Limit: int64(limit),
	})
	if err != nil {
		return nil, err
	}

	var resources []models.KubernetesResource
	for _, pvc := range pvcs.Items {
		resource := models.KubernetesResource{
			ID:          string(pvc.UID),
			Name:        pvc.Name,
			Namespace:   pvc.Namespace,
			Type:        models.TypePersistentVolumeClaim,
			Status:      ks.convertPVCStatus(pvc.Status.Phase),
			CreatedAt:   pvc.CreationTimestamp.Time,
			UpdatedAt:   time.Now(),
			Labels:      pvc.Labels,
			Annotations: pvc.Annotations,
			IsHealthy:   pvc.Status.Phase == corev1.ClaimBound,
			Message:     fmt.Sprintf("PVC Phase: %s", pvc.Status.Phase),
		}

		resources = append(resources, resource)
	}

	return resources, nil
}

// GetNamespaces retrieves all available namespaces
func (ks *KubernetesService) GetNamespaces(ctx context.Context) ([]models.NamespaceInfo, error) {
	// Add timeout to prevent hanging
	ctx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()

	namespaces, err := ks.clientset.CoreV1().Namespaces().List(ctx, metav1.ListOptions{})
	if err != nil {
		return nil, fmt.Errorf("failed to list namespaces: %v", err)
	}

	var namespaceInfos []models.NamespaceInfo
	for _, ns := range namespaces.Items {
		namespaceInfo := models.NamespaceInfo{
			Name:      ns.Name,
			Status:    string(ns.Status.Phase),
			CreatedAt: ns.CreationTimestamp.Time,
			Labels:    ns.Labels,
		}
		namespaceInfos = append(namespaceInfos, namespaceInfo)
	}

	return namespaceInfos, nil
}
