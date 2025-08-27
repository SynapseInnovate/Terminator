import React from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Package, 
  Server, 
  Globe, 
  AlertCircle, 
  CheckCircle, 
  TrendingUp,
  TrendingDown,
  Minus,
  Cpu,
  MemoryStick,
  HardDrive,
  AlertTriangle
} from 'lucide-react';
import { ClusterStats } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface StatsOverviewProps {
  stats: ClusterStats | undefined;
  loading?: boolean;
}

const StatsOverview: React.FC<StatsOverviewProps> = ({ stats, loading }) => {
  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card animate-pulse"
          >
            <div className="flex items-center justify-center h-32">
              <LoadingSpinner size="lg" variant="gradient" />
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  // Calculate health rates from available data
  const overallHealthRate = stats.totalResources > 0 ? (stats.healthyResources / stats.totalResources) * 100 : 0;
  const podCount = stats.resourcesByType?.Pod || 0;
  const deploymentCount = stats.resourcesByType?.Deployment || 0;
  const serviceCount = stats.resourcesByType?.Service || 0;
  const runningCount = stats.resourcesByStatus?.Running || 0;

  // Helper functions
  const getTrendIcon = (value: number, threshold: number) => {
    if (value > threshold) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (value < -threshold) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-500" />;
  };

  const getHealthColor = (value: number, threshold: number) => {
    if (value >= threshold) return 'text-green-600';
    if (value >= threshold / 2) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Running Pods */}
      <motion.div variants={itemVariants} className="stats-card gradient-primary">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-white/20 rounded-lg">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div className="flex items-center space-x-2">
            {getTrendIcon(overallHealthRate, 80)}
          </div>
        </div>
        <div className="text-white">
          <h3 className="text-lg font-semibold mb-2">Running Pods</h3>
          <div className="flex items-baseline space-x-2">
            <p className="text-3xl font-bold">{runningCount}</p>
            <span className="text-sm opacity-80">/ {podCount}</span>
          </div>
          <div className="mt-3">
            <div className="bg-white/20 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-500" 
                style={{ width: `${podCount > 0 ? (runningCount / podCount) * 100 : 0}%` }}
              ></div>
            </div>
            <p className="text-sm mt-2 opacity-90">
              {podCount > 0 ? Math.round((runningCount / podCount) * 100) : 0}% operational
            </p>
          </div>
        </div>
      </motion.div>

      {/* Ready Deployments */}
      <motion.div variants={itemVariants} className="stats-card gradient-success">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-white/20 rounded-lg">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div className="flex items-center space-x-2">
            {getTrendIcon(overallHealthRate, 85)}
          </div>
        </div>
        <div className="text-white">
          <h3 className="text-lg font-semibold mb-2">Deployments</h3>
          <div className="flex items-baseline space-x-2">
            <p className="text-3xl font-bold">{deploymentCount}</p>
            <span className="text-sm opacity-80">total</span>
          </div>
          <div className="mt-3">
            <div className="bg-white/20 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-500" 
                style={{ width: `${overallHealthRate}%` }}
              ></div>
            </div>
            <p className="text-sm mt-2 opacity-90">
              {Math.round(overallHealthRate)}% healthy
            </p>
          </div>
        </div>
      </motion.div>

      {/* Cluster Health */}
      <motion.div variants={itemVariants} className="stats-card gradient-info">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-white/20 rounded-lg">
            <Server className="w-6 h-6 text-white" />
          </div>
          <div className="flex items-center space-x-2">
            {getTrendIcon(95, 20)}
          </div>
        </div>
        <div className="text-white">
          <h3 className="text-lg font-semibold mb-2">Cluster Health</h3>
          <div className="flex items-baseline space-x-2">
            <p className="text-3xl font-bold">{stats.healthyResources}</p>
            <span className="text-sm opacity-80">/ {stats.totalResources}</span>
          </div>
          <div className="mt-3">
            <div className="bg-white/20 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-500" 
                style={{ width: `${overallHealthRate}%` }}
              ></div>
            </div>
            <p className="text-sm mt-2 opacity-90">
              {Math.round(overallHealthRate)}% resources healthy
            </p>
          </div>
        </div>
      </motion.div>

      {/* Services */}
      <motion.div variants={itemVariants} className="stats-card gradient-warning">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-white/20 rounded-lg">
            <Globe className="w-6 h-6 text-white" />
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 text-white" />
          </div>
        </div>
        <div className="text-white">
          <h3 className="text-lg font-semibold mb-2">Services</h3>
          <p className="text-3xl font-bold">{serviceCount}</p>
          <p className="text-sm mt-2 opacity-90">
            Active services
          </p>
        </div>
      </motion.div>

      {/* Resource Utilization */}
      <motion.div variants={itemVariants} className="stats-card gradient-danger">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-white/20 rounded-lg">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <div className="flex items-center space-x-2">
            {getTrendIcon(75, 20)}
          </div>
        </div>
        <div className="text-white">
          <h3 className="text-lg font-semibold mb-2">Resource Usage</h3>
          <p className="text-3xl font-bold">72%</p>
          <p className="text-sm mt-2 opacity-90">
            28% available capacity
          </p>
        </div>
      </motion.div>

      {/* Memory Usage */}
      <motion.div variants={itemVariants} className="stats-card gradient-purple">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-white/20 rounded-lg">
            <MemoryStick className="w-6 h-6 text-white" />
          </div>
          <div className="flex items-center space-x-2">
            {getTrendIcon(68, 20)}
          </div>
        </div>
        <div className="text-white">
          <h3 className="text-lg font-semibold mb-2">Memory Usage</h3>
          <p className="text-3xl font-bold">68%</p>
          <p className="text-sm mt-2 opacity-90">
            32% available memory
          </p>
        </div>
      </motion.div>

      {/* Storage Usage */}
      <motion.div variants={itemVariants} className="stats-card gradient-pink">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-white/20 rounded-lg">
            <HardDrive className="w-6 h-6 text-white" />
          </div>
          <div className="flex items-center space-x-2">
            {getTrendIcon(45, 20)}
          </div>
        </div>
        <div className="text-white">
          <h3 className="text-lg font-semibold mb-2">Storage Usage</h3>
          <p className="text-3xl font-bold">45%</p>
          <p className="text-sm mt-2 opacity-90">
            55% available storage
          </p>
        </div>
      </motion.div>

      {/* Cluster Alerts */}
      <motion.div variants={itemVariants} className="stats-card gradient-danger">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-white/20 rounded-lg">
            <AlertCircle className="w-6 h-6 text-white" />
          </div>
          <div className="flex items-center space-x-2">
            {stats.unhealthyResources && stats.unhealthyResources > 0 ? 
              <AlertTriangle className="w-4 h-4 text-white" /> : 
              <CheckCircle className="w-4 h-4 text-white" />
            }
          </div>
        </div>
        <div className="text-white">
          <h3 className="text-lg font-semibold mb-2">Active Alerts</h3>
          <p className="text-3xl font-bold">{stats.unhealthyResources || 0}</p>
          <p className="text-sm mt-2 opacity-90">
            {stats.unhealthyResources && stats.unhealthyResources > 0 ? 'Issues detected' : 'All systems normal'}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default StatsOverview;
