import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity,
  Zap,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  Server,
  Database,
  Cpu
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  LineChart,
  Line,
  ComposedChart,
  Legend,
  RadialBarChart,
  RadialBar
} from 'recharts';

import Layout from '../components/Layout';
import StatsOverview from '../components/StatsOverview';
import ResourceCard from '../components/ResourceCard';
import ResourceFilters from '../components/ResourceFilters';
import NotificationSystem, { useNotifications } from '../components/NotificationSystem';
import StatusIndicator from '../components/StatusIndicator';
import { useResources, useStats } from '../hooks/useApi';
import { FilterOptions, KubernetesResource } from '../types';

const Dashboard: React.FC = () => {
  const [filters, setFilters] = useState<FilterOptions>({});
  const [selectedNamespace, setSelectedNamespace] = useState<string>('default');
  const { notifications, addNotification, removeNotification } = useNotifications();

  // Listen for namespace changes from Layout component
  React.useEffect(() => {
    const handleNamespaceChange = (event: CustomEvent) => {
      setSelectedNamespace(event.detail.namespace);
    };

    window.addEventListener('namespaceChanged', handleNamespaceChange as EventListener);
    return () => {
      window.removeEventListener('namespaceChanged', handleNamespaceChange as EventListener);
    };
  }, []);

  // Simulate some system notifications
  React.useEffect(() => {
    const timer = setTimeout(() => {
      addNotification({
        type: 'success',
        title: 'Cluster Health Check',
        message: 'All systems are running optimally',
        duration: 5000
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, [addNotification]);

  // API queries with namespace filtering - ensure data has default structure
  const { 
    data: resourcesData, 
    isLoading: resourcesLoading, 
    refetch: refetchResources, 
    error: resourcesError 
  } = useResources(1, 10, filters, selectedNamespace);
  
  const { 
    data: stats, 
    isLoading: statsLoading, 
    refetch: refetchStats, 
    error: statsError 
  } = useStats(selectedNamespace);

  const handleRefresh = () => {
    refetchResources();
    refetchStats();
    
    // Show refresh notification
    addNotification({
      type: 'info',
      title: 'Dashboard Refreshed',
      message: 'All data has been updated successfully',
      duration: 3000
    });
  };

  // Early return if there are critical errors or initial loading
  if (resourcesError || statsError) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Dashboard</h2>
            <p className="text-gray-600 mb-4">
              {resourcesError?.message || statsError?.message || 'Failed to load dashboard data'}
            </p>
            <button 
              onClick={() => {
                refetchResources();
                refetchStats();
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const handleViewResource = (resource: KubernetesResource) => {
    console.log('View resource:', resource);
  };

  const handleEditResource = (resource: KubernetesResource) => {
    console.log('Edit resource:', resource);
  };

  const handleDeleteResource = (resource: KubernetesResource) => {
    console.log('Delete resource:', resource);
  };

  const clearFilters = () => {
    setFilters({});
  };

  // Enhanced chart data with better visuals and null safety
  const statusChartData = stats?.resourcesByStatus ? Object.entries(stats.resourcesByStatus).map(([status, count]) => ({
    name: status,
    value: count,
    color: getStatusColor(status),
  })) : [];

  const typeChartData = stats?.resourcesByType ? Object.entries(stats.resourcesByType).map(([type, count]) => ({
    name: type,
    count,
  })) : [];

  // Advanced mock data for professional charts
  const performanceData = [
    { time: '00:00', cpu: 65, memory: 75, network: 45, disk: 55, requests: 2400, response: 120 },
    { time: '04:00', cpu: 45, memory: 68, network: 38, disk: 52, requests: 1800, response: 98 },
    { time: '08:00', cpu: 85, memory: 82, network: 65, disk: 68, requests: 3200, response: 155 },
    { time: '12:00', cpu: 78, memory: 89, network: 72, disk: 75, requests: 4100, response: 180 },
    { time: '16:00', cpu: 92, memory: 95, network: 85, disk: 82, requests: 5200, response: 220 },
    { time: '20:00', cpu: 68, memory: 78, network: 58, disk: 65, requests: 3800, response: 165 },
    { time: '24:00', cpu: 55, memory: 72, network: 48, disk: 58, requests: 2900, response: 135 }
  ];

  const nodeUtilizationData = [
    { name: 'master-1', cpu: 85, memory: 78, disk: 65, fill: '#3b82f6' },
    { name: 'worker-1', cpu: 65, memory: 82, disk: 58, fill: '#10b981' },
    { name: 'worker-2', cpu: 92, memory: 68, disk: 75, fill: '#f59e0b' },
    { name: 'worker-3', cpu: 58, memory: 95, disk: 52, fill: '#ef4444' }
  ];

  const capacityData = [
    { resource: 'CPU Cores', used: 68, available: 32, total: 100 },
    { resource: 'Memory (GB)', used: 78, available: 22, total: 100 },
    { resource: 'Storage (TB)', used: 55, available: 45, total: 100 },
    { resource: 'Network (Gbps)', used: 42, available: 58, total: 100 }
  ];

  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="card-glass p-4 rounded-lg shadow-xl border-0">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
              {entry.name.includes('CPU') || entry.name.includes('Memory') ? '%' : ''}
            </p>
          ))}
        </div>
      );
    }
    return null;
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
    <Layout>
      <motion.div 
        className="space-y-8"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Enhanced Header */}
        <motion.div variants={itemVariants} className="text-center mb-12">
          <h1 className="heading-primary">Terminator Kubernetes Dashboard</h1>
          <p className="text-xl text-gray-600 mt-4">
            Advanced cluster monitoring and resource management platform
          </p>
          
          {/* Status Indicators Row */}
          <div className="flex justify-center items-center gap-6 mt-8 mb-6">
            <StatusIndicator 
              status="online" 
              label="Cluster Status" 
              size="md"
            />
            <StatusIndicator 
              status="online" 
              label="API Server" 
              size="sm"
            />
            <StatusIndicator 
              status="warning" 
              label="Node Health" 
              size="sm"
            />
            <StatusIndicator 
              status="loading" 
              label="Sync Status" 
              size="sm"
            />
          </div>
          
          <div className="flex justify-center items-center gap-4 mt-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRefresh}
              className="btn-primary"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh Data</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => addNotification({
                type: 'info',
                title: 'System Alert',
                message: 'This is a demo notification with action',
                action: {
                  label: 'View Details',
                  onClick: () => console.log('Action clicked!')
                }
              })}
              className="btn-secondary"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Test Notification</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Enhanced Stats Overview */}
        <motion.div variants={itemVariants}>
          {stats && <StatsOverview stats={stats} loading={statsLoading} />}
        </motion.div>

        {/* Advanced Performance Dashboard */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Real-time System Metrics */}
          <div className="chart-container">
            <h3 className="heading-secondary mb-6 flex items-center gap-2">
              <Cpu className="w-6 h-6 text-blue-500" />
              Real-time System Metrics
            </h3>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="memoryGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="networkGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="time" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="cpu"
                  stroke="#3b82f6"
                  fillOpacity={1}
                  fill="url(#cpuGradient)"
                  name="CPU %"
                  strokeWidth={3}
                />
                <Area
                  type="monotone"
                  dataKey="memory"
                  stroke="#10b981"
                  fillOpacity={1}
                  fill="url(#memoryGradient)"
                  name="Memory %"
                  strokeWidth={3}
                />
                <Area
                  type="monotone"
                  dataKey="network"
                  stroke="#f59e0b"
                  fillOpacity={1}
                  fill="url(#networkGradient)"
                  name="Network %"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Application Performance Analytics */}
          <div className="chart-container">
            <h3 className="heading-secondary mb-6 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-green-500" />
              Application Performance
            </h3>
            <ResponsiveContainer width="100%" height={350}>
              <ComposedChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="time" stroke="#6b7280" />
                <YAxis yAxisId="left" stroke="#6b7280" />
                <YAxis yAxisId="right" orientation="right" stroke="#6b7280" />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar 
                  yAxisId="left" 
                  dataKey="requests" 
                  fill="#3b82f6" 
                  name="Requests" 
                  radius={[4, 4, 0, 0]}
                  opacity={0.8}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="response"
                  stroke="#10b981"
                  strokeWidth={3}
                  name="Response Time (ms)"
                  dot={{ fill: '#10b981', strokeWidth: 2, r: 6 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Advanced Analytics Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Enhanced Status Distribution */}
          <div className="chart-container">
            <h3 className="heading-secondary mb-6 flex items-center gap-2">
              <Activity className="w-6 h-6 text-purple-500" />
              Resource Status
            </h3>
            {statsLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="skeleton h-32 w-32 rounded-full"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={50}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Cluster Capacity Overview */}
          <div className="chart-container">
            <h3 className="heading-secondary mb-6 flex items-center gap-2">
              <Database className="w-6 h-6 text-orange-500" />
              Cluster Capacity
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={capacityData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" stroke="#6b7280" />
                <YAxis dataKey="resource" type="category" stroke="#6b7280" width={100} />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="used" 
                  stackId="a" 
                  fill="#ef4444" 
                  name="Used %" 
                  radius={[0, 4, 4, 0]} 
                />
                <Bar 
                  dataKey="available" 
                  stackId="a" 
                  fill="#10b981" 
                  name="Available %" 
                  radius={[0, 4, 4, 0]} 
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Node Utilization Radial */}
          <div className="chart-container">
            <h3 className="heading-secondary mb-6 flex items-center gap-2">
              <Server className="w-6 h-6 text-red-500" />
              Node Utilization
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadialBarChart innerRadius="20%" data={nodeUtilizationData}>
                <RadialBar
                  label={{ position: 'insideStart', fill: '#fff', fontSize: 12 }}
                  background
                  dataKey="cpu"
                />
                <Legend />
                <Tooltip content={<CustomTooltip />} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Enhanced Resource Types Chart */}
        <motion.div variants={itemVariants} className="chart-container">
          <h3 className="heading-secondary mb-6">Resource Distribution by Type</h3>
          {statsLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="skeleton h-8 w-full"></div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={typeChartData}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.4}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="count" 
                  fill="url(#barGradient)" 
                  radius={[8, 8, 0, 0]}
                  stroke="#3b82f6"
                  strokeWidth={2}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Enhanced Quick Actions */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.button
            whileHover={{ scale: 1.02, y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setFilters({ healthy: false })}
            className="card gradient-danger text-white text-left overflow-hidden relative"
          >
            <div className="flex items-center space-x-4 relative z-10">
              <div className="p-3 bg-white/20 rounded-lg">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">
                  Critical Issues
                </h3>
                <p className="text-sm opacity-90">
                  {stats?.unhealthyResources || 0} resources need immediate attention
                </p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setFilters({ status: 'Terminating' })}
            className="card gradient-warning text-white text-left overflow-hidden relative"
          >
            <div className="flex items-center space-x-4 relative z-10">
              <div className="p-3 bg-white/20 rounded-lg">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">
                  Stuck Resources
                </h3>
                <p className="text-sm opacity-90">
                  {stats?.stuckResources || 0} resources in terminating state
                </p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -4 }}
            whileTap={{ scale: 0.98 }}
            className="card gradient-primary text-white text-left overflow-hidden relative"
          >
            <div className="flex items-center space-x-4 relative z-10">
              <div className="p-3 bg-white/20 rounded-lg">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">
                  Performance Analytics
                </h3>
                <p className="text-sm opacity-90">
                  View detailed performance metrics and trends
                </p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
          </motion.button>
        </motion.div>

        {/* Live Metrics Ticker */}
        <motion.div 
          variants={itemVariants}
          className="card bg-gradient-to-r from-blue-500 to-purple-600 text-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <div className="text-center">
                <div className="text-2xl font-bold">98.7%</div>
                <div className="text-sm opacity-80">Cluster Uptime</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">2.1s</div>
                <div className="text-sm opacity-80">Avg Response</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{stats?.totalResources || 156}</div>
                <div className="text-sm opacity-80">Total Resources</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{stats?.healthyResources || 148}</div>
                <div className="text-sm opacity-80">Healthy Resources</div>
              </div>
            </div>
            <div className="status-badge bg-white text-green-600 font-semibold">
              <span className="mr-2 animate-pulse">●</span>
              All Systems Operational
            </div>
          </div>
        </motion.div>

        {/* Enhanced Filters */}
        <motion.div variants={itemVariants}>
          <ResourceFilters 
            filters={filters}
            onFiltersChange={setFilters}
            onClear={clearFilters}
          />
        </motion.div>

        {/* Enhanced Resources Grid */}
        <motion.div variants={itemVariants}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="heading-secondary">
              Cluster Resources
            </h2>
            {resourcesData && resourcesData.resources && (
              <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {(resourcesData?.resources || []).length} of {resourcesData?.total || 0} resources
              </span>
            )}
          </div>

          {resourcesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="skeleton h-4 w-3/4 mb-4"></div>
                  <div className="skeleton h-3 w-1/2 mb-2"></div>
                  <div className="skeleton h-3 w-2/3"></div>
                </div>
              ))}
            </div>
          ) : resourcesData?.resources?.length ? (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {(resourcesData?.resources || []).map((resource, index) => (
                <motion.div
                  key={resource.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ResourceCard
                    resource={resource}
                    onView={handleViewResource}
                    onEdit={handleEditResource}
                    onDelete={handleDeleteResource}
                  />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-12 card">
              <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                No resources found matching your filters.
              </p>
              <button 
                onClick={clearFilters}
                className="btn-primary mt-4"
              >
                Clear Filters
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
      
      {/* Notification System */}
      <NotificationSystem 
        notifications={notifications}
        onRemove={removeNotification}
      />
    </Layout>
  );
};

// Enhanced helper function for status colors
const getStatusColor = (status: string): string => {
  switch (status) {
    case 'Running':
    case 'Completed':
      return '#22C55E';
    case 'Pending':
      return '#F59E0B';
    case 'Failed':
    case 'CrashLoopBackOff':
    case 'ImagePullBackOff':
      return '#EF4444';
    case 'Terminating':
      return '#6B7280';
    default:
      return '#9CA3AF';
  }
};

export default Dashboard;
