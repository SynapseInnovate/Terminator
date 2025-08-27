import { ResourceStatus, ResourceType } from '../types';

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString();
};

export const formatDateRelative = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffSeconds < 60) {
    return `${diffSeconds}s ago`;
  } else if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  } else if (diffHours < 24) {
    return `${diffHours}h ago`;
  } else {
    return `${diffDays}d ago`;
  }
};

export const getStatusColor = (status: ResourceStatus): string => {
  switch (status) {
    case 'Running':
    case 'Completed':
      return 'success';
    case 'Pending':
      return 'warning';
    case 'Failed':
    case 'CrashLoopBackOff':
    case 'ImagePullBackOff':
      return 'danger';
    case 'Terminating':
      return 'gray';
    default:
      return 'gray';
  }
};

export const getStatusClassName = (status: ResourceStatus): string => {
  const statusLower = status.toLowerCase().replace(/([A-Z])/g, '-$1').toLowerCase();
  return `status-${statusLower}`;
};

export const getTypeIcon = (type: ResourceType): string => {
  switch (type) {
    case 'Pod':
      return '🚀';
    case 'Deployment':
      return '📦';
    case 'Service':
      return '🌐';
    case 'ConfigMap':
      return '⚙️';
    case 'Secret':
      return '🔐';
    case 'Ingress':
      return '🔗';
    case 'PersistentVolume':
    case 'PersistentVolumeClaim':
      return '💾';
    case 'CustomResource':
      return '🔧';
    default:
      return '📄';
  }
};

export const isResourceHealthy = (status: ResourceStatus): boolean => {
  return status === 'Running' || status === 'Completed';
};

export const isResourceStuck = (status: ResourceStatus, updatedAt: string): boolean => {
  const updateTime = new Date(updatedAt);
  const now = new Date();
  const hoursSinceUpdate = (now.getTime() - updateTime.getTime()) / (1000 * 60 * 60);
  
  return (
    status === 'CrashLoopBackOff' ||
    status === 'ImagePullBackOff' ||
    (status === 'Terminating' && hoursSinceUpdate > 1) ||
    (status === 'Pending' && hoursSinceUpdate > 2)
  );
};

export const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ');
};
