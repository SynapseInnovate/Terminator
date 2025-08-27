export type ResourceStatus = 
  | 'Running'
  | 'Pending'
  | 'Failed'
  | 'CrashLoopBackOff'
  | 'ImagePullBackOff'
  | 'Terminating'
  | 'Completed'
  | 'Unknown';

export type ResourceType = 
  | 'Pod'
  | 'Deployment'
  | 'Service'
  | 'ConfigMap'
  | 'Secret'
  | 'Ingress'
  | 'PersistentVolume'
  | 'PersistentVolumeClaim'
  | 'CustomResource';

export interface ReplicaInfo {
  desired: number;
  current: number;
  ready: number;
  available: number;
}

export interface KubernetesResource {
  id: string;
  name: string;
  namespace: string;
  type: ResourceType;
  status: ResourceStatus;
  createdAt: string;
  updatedAt: string;
  labels: Record<string, string>;
  annotations: Record<string, string>;
  spec?: any;
  isHealthy: boolean;
  message?: string;
  replicas?: ReplicaInfo;
}

export interface ResourceEvent {
  type: string;
  reason: string;
  message: string;
  timestamp: string;
  source: string;
}

export interface ResourceDetail extends KubernetesResource {
  events: ResourceEvent[];
  yaml: string;
}

export interface ClusterStats {
  totalResources: number;
  healthyResources: number;
  unhealthyResources: number;
  stuckResources: number;
  terminatingResources: number;
  resourcesByType: Record<ResourceType, number>;
  resourcesByStatus: Record<ResourceStatus, number>;
}

export interface ResourceListResponse {
  resources: KubernetesResource[];
  total: number;
  page: number;
  pageSize: number;
  stats: ClusterStats;
}

export interface CustomResourceDefinition {
  id: string;
  name: string;
  group: string;
  version: string;
  kind: string;
  scope: string;
  createdAt: string;
  description: string;
}

export interface FilterOptions {
  type?: ResourceType;
  status?: ResourceStatus;
  search?: string;
  healthy?: boolean;
}
