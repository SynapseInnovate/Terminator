import React from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, X } from 'lucide-react';
import { FilterOptions, ResourceType, ResourceStatus } from '../types';
import { cn } from '../utils/helpers';

interface ResourceFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onClear: () => void;
}

const ResourceFilters: React.FC<ResourceFiltersProps> = ({
  filters,
  onFiltersChange,
  onClear,
}) => {
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  const resourceTypes: ResourceType[] = [
    'Pod',
    'Deployment',
    'Service',
    'ConfigMap',
    'Secret',
    'Ingress',
    'PersistentVolume',
    'PersistentVolumeClaim',
    'CustomResource',
  ];

  const statuses: ResourceStatus[] = [
    'Running',
    'Pending',
    'Failed',
    'CrashLoopBackOff',
    'ImagePullBackOff',
    'Terminating',
    'Completed',
    'Unknown',
  ];

  const hasActiveFilters = Object.values(filters).some(value => 
    value !== undefined && value !== ''
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card mb-6"
    >
      <div className="space-y-4">
        {/* Basic filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search resources..."
              value={filters.search || ''}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-gray-600"
            />
          </div>

          {/* Quick actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={cn(
                'flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-200',
                showAdvanced
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                  : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              )}
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>

            <button
              onClick={() => onFiltersChange({ ...filters, healthy: false })}
              className={cn(
                'px-4 py-2 rounded-lg transition-colors duration-200',
                filters.healthy === false
                  ? 'bg-danger-100 text-danger-700 dark:bg-danger-900 dark:text-danger-300'
                  : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              )}
            >
              Unhealthy Only
            </button>

            {hasActiveFilters && (
              <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                onClick={onClear}
                className="flex items-center space-x-1 px-3 py-2 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
              >
                <X className="w-4 h-4" />
                <span>Clear</span>
              </motion.button>
            )}
          </div>
        </div>

        {/* Advanced filters */}
        <motion.div
          initial={false}
          animate={{
            height: showAdvanced ? 'auto' : 0,
            opacity: showAdvanced ? 1 : 0,
          }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Resource Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Resource Type
                </label>
                <select
                  value={filters.type || ''}
                  onChange={(e) => onFiltersChange({ 
                    ...filters, 
                    type: e.target.value as ResourceType || undefined 
                  })}
                  className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-gray-600"
                >
                  <option value="">All Types</option>
                  {resourceTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Status
                </label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => onFiltersChange({ 
                    ...filters, 
                    status: e.target.value as ResourceStatus || undefined 
                  })}
                  className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-gray-600"
                >
                  <option value="">All Statuses</option>
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Health filter */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Health Status
              </label>
              <div className="flex space-x-4">
                {[
                  { label: 'All', value: undefined },
                  { label: 'Healthy Only', value: true },
                  { label: 'Unhealthy Only', value: false },
                ].map((option) => (
                  <label key={option.label} className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="health"
                      checked={filters.healthy === option.value}
                      onChange={() => onFiltersChange({ ...filters, healthy: option.value })}
                      className="text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ResourceFilters;
