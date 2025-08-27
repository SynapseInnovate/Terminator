import React from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Package, 
  Server, 
  Globe, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Cpu,
  AlertTriangle
} from 'lucide-react';
import { ClusterStats } from '../types';
import EnhancedStatsCard from './EnhancedStatsCard';
import LoadingSpinner from './LoadingSpinner';

interface EnhancedStatsOverviewProps {
  stats: ClusterStats | undefined;
  loading?: boolean;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const EnhancedStatsOverview: React.FC<EnhancedStatsOverviewProps> = ({ stats, loading }) => {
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

  return (
    <motion.div 
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <EnhancedStatsCard
        title="Total Resources"
        value={stats.totalResources}
        icon={Package}
        change={{ 
          value: Math.round(overallHealthRate), 
          type: overallHealthRate > 75 ? 'increase' : 'decrease' 
        }}
        gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
      />
      
      <EnhancedStatsCard
        title="Healthy Resources"
        value={stats.healthyResources}
        icon={CheckCircle}
        change={{ 
          value: Math.round(overallHealthRate), 
          type: overallHealthRate > 80 ? 'increase' : 'decrease' 
        }}
        gradient="linear-gradient(135deg, #11998e 0%, #38ef7d 100%)"
      />
      
      <EnhancedStatsCard
        title="Running Pods"
        value={`${runningCount}/${podCount}`}
        icon={Activity}
        change={{ 
          value: podCount > 0 ? Math.round((runningCount / podCount) * 100) : 0, 
          type: (runningCount / Math.max(podCount, 1)) > 0.8 ? 'increase' : 'decrease' 
        }}
        gradient="linear-gradient(135deg, #fa709a 0%, #fee140 100%)"
      />
      
      <EnhancedStatsCard
        title="Active Services"
        value={serviceCount}
        icon={Globe}
        change={{ 
          value: Math.round((serviceCount / Math.max(stats.totalResources, 1)) * 100), 
          type: 'increase' 
        }}
        gradient="linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)"
      />
      
      <EnhancedStatsCard
        title="Deployments"
        value={deploymentCount}
        icon={Server}
        gradient="linear-gradient(135deg, #667db6 0%, #0082c8 100%)"
      />
      
      <EnhancedStatsCard
        title="Cluster Health"
        value={`${Math.round(overallHealthRate)}%`}
        icon={overallHealthRate > 80 ? CheckCircle : AlertTriangle}
        change={{ 
          value: Math.round(overallHealthRate), 
          type: overallHealthRate > 75 ? 'increase' : 'decrease' 
        }}
        gradient={overallHealthRate > 75 
          ? "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)" 
          : "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)"
        }
      />
      
      <EnhancedStatsCard
        title="System Load"
        value="Normal"
        icon={Cpu}
        gradient="linear-gradient(135deg, #434343 0%, #000000 100%)"
      />
      
      <EnhancedStatsCard
        title="Uptime"
        value="99.9%"
        icon={Clock}
        change={{ value: 99, type: 'increase' }}
        gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
      />
    </motion.div>
  );
};

export default EnhancedStatsOverview;
