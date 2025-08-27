import React from 'react';
import { motion } from 'framer-motion';
import { 
  Eye, 
  Edit, 
  Trash2, 
  Calendar,
  Clock,
  Package,
  Server,
  Globe,
  Database,
  Shield,
  AlertTriangle,
  CheckCircle,
  Zap,
  MoreHorizontal
} from 'lucide-react';
import { KubernetesResource } from '../types';

interface ResourceCardProps {
  resource: KubernetesResource;
  onView?: (resource: KubernetesResource) => void;
  onEdit?: (resource: KubernetesResource) => void;
  onDelete?: (resource: KubernetesResource) => void;
}

const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  onView,
  onEdit,
  onDelete,
}) => {
  const getResourceIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'pod':
        return <Package className="w-5 h-5" />;
      case 'deployment':
        return <Server className="w-5 h-5" />;
      case 'service':
        return <Globe className="w-5 h-5" />;
      case 'configmap':
      case 'secret':
        return <Database className="w-5 h-5" />;
      case 'ingress':
        return <Shield className="w-5 h-5" />;
      default:
        return <Package className="w-5 h-5" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'running':
      case 'completed':
      case 'ready':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'failed':
      case 'crashloopbackoff':
      case 'imagepullbackoff':
      case 'error':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'terminating':
        return <Zap className="w-4 h-4 text-orange-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusGradient = (status: string) => {
    switch (status.toLowerCase()) {
      case 'running':
      case 'completed':
      case 'ready':
        return 'from-green-500 to-green-600';
      case 'pending':
        return 'from-yellow-500 to-yellow-600';
      case 'failed':
      case 'crashloopbackoff':
      case 'imagepullbackoff':
      case 'error':
        return 'from-red-500 to-red-600';
      case 'terminating':
        return 'from-orange-500 to-orange-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'pod':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'deployment':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'service':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'configmap':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'secret':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'ingress':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatAge = (createdAt: string) => {
    const now = new Date();
    const created = new Date(createdAt);
    const diffMs = now.getTime() - created.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `${diffDays}d`;
    } else if (diffHours > 0) {
      return `${diffHours}h`;
    } else {
      return '<1h';
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className="card group relative overflow-hidden"
    >
      {/* Status Indicator Line */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${getStatusGradient(resource.status)}`}></div>
      
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${getTypeColor(resource.type)} border`}>
            {getResourceIcon(resource.type)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-lg leading-tight">
              {resource.name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${getTypeColor(resource.type)}`}>
                {resource.type}
              </span>
              <span className="text-xs text-gray-500">
                {resource.namespace}
              </span>
            </div>
          </div>
        </div>
        
        {/* Quick Actions Menu */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="flex items-center gap-1">
            {onView && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onView(resource)}
                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="View Details"
              >
                <Eye className="w-4 h-4" />
              </motion.button>
            )}
            {onEdit && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onEdit(resource)}
                className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                title="Edit Resource"
              >
                <Edit className="w-4 h-4" />
              </motion.button>
            )}
            {onDelete && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onDelete(resource)}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete Resource"
              >
                <Trash2 className="w-4 h-4" />
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* Status Badge */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {getStatusIcon(resource.status)}
          <span className={`status-badge status-${resource.status.toLowerCase()}`}>
            {resource.status}
          </span>
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Calendar className="w-3 h-3" />
          <span>{formatAge(resource.createdAt)}</span>
        </div>
      </div>

      {/* Resource Details */}
      <div className="space-y-3">
        {/* Labels */}
        {resource.labels && Object.keys(resource.labels).length > 0 && (
          <div>
            <p className="text-xs font-medium text-gray-600 mb-2">Labels</p>
            <div className="flex flex-wrap gap-1">
              {Object.entries(resource.labels).slice(0, 3).map(([key, value]) => (
                <span
                  key={key}
                  className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded border"
                >
                  {key}: {value}
                </span>
              ))}
              {Object.keys(resource.labels).length > 3 && (
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded border">
                  +{Object.keys(resource.labels).length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Annotations */}
        {resource.annotations && Object.keys(resource.annotations).length > 0 && (
          <div>
            <p className="text-xs font-medium text-gray-600 mb-2">Key Annotations</p>
            <div className="space-y-1">
              {Object.entries(resource.annotations).slice(0, 2).map(([key, value]) => (
                <div key={key} className="text-xs">
                  <span className="text-gray-500">{key.split('/').pop()}:</span>
                  <span className="ml-1 text-gray-700 font-mono">
                    {typeof value === 'string' && value.length > 20 
                      ? `${value.substring(0, 20)}...` 
                      : value
                    }
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Additional Resource Info */}
        <div className="border-t pt-3 mt-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-gray-500">Created</span>
              <p className="font-medium text-gray-700">
                {new Date(resource.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <span className="text-gray-500">Age</span>
              <p className="font-medium text-gray-700">
                {formatAge(resource.createdAt)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Hover Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl pointer-events-none"></div>
      
      {/* Action Bar */}
      <motion.div 
        className="absolute bottom-0 left-0 right-0 bg-gradient-to-r from-gray-50 to-gray-100 p-3 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300"
        initial={{ y: "100%" }}
        whileHover={{ y: 0 }}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600 font-medium">Quick Actions</span>
          <div className="flex gap-2">
            {onView && (
              <button
                onClick={() => onView(resource)}
                className="btn-secondary text-xs py-1 px-3"
              >
                View
              </button>
            )}
            {onEdit && (
              <button
                onClick={() => onEdit(resource)}
                className="btn-primary text-xs py-1 px-3"
              >
                Edit
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ResourceCard;
