import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FloatingActionButton from './FloatingActionButton';
import { resourcesApi } from '../utils/api';
import { 
  Menu, 
  X, 
  Home, 
  Database, 
  Settings, 
  AlertTriangle,
  Moon,
  Sun,
  Search,
  Bell,
  BarChart3,
  Shield,
  Zap,
  User,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Cpu,
  Server
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

interface NavItem {
  icon: React.ReactNode;
  label: string;
  href: string;
  active?: boolean;
  badge?: number;
  color?: string;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedNamespace, setSelectedNamespace] = useState('default');
  const [isNamespaceDropdownOpen, setIsNamespaceDropdownOpen] = useState(false);
  const [namespaces, setNamespaces] = useState<string[]>([]);
  const [namespacesLoading, setNamespacesLoading] = useState(true);
  const namespaceDropdownRef = useRef<HTMLDivElement>(null);

  // Fetch namespaces from API
  useEffect(() => {
    const fetchNamespaces = async () => {
      try {
        setNamespacesLoading(true);
        const response = await resourcesApi.getNamespaces();
        const namespaceNames = response.namespaces.map(ns => ns.name);
        setNamespaces(namespaceNames);
      } catch (error) {
        console.error('Failed to fetch namespaces:', error);
        // Fallback to default namespaces if API fails
        setNamespaces([
          'default',
          'kube-system',
          'kube-public',
          'kube-node-lease',
          'istio-system',
          'monitoring',
          'logging',
          'ingress-nginx',
          'cert-manager',
          'gitlab-runner'
        ]);
      } finally {
        setNamespacesLoading(false);
      }
    };

    fetchNamespaces();
  }, []);

  // Close namespace dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (namespaceDropdownRef.current && !namespaceDropdownRef.current.contains(event.target as Node)) {
        setIsNamespaceDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: NavItem[] = [
    {
      icon: <Home className="w-5 h-5" />,
      label: 'Dashboard',
      href: '/',
      active: true,
      color: 'text-blue-600',
    },
    {
      icon: <BarChart3 className="w-5 h-5" />,
      label: 'Analytics',
      href: '/analytics',
      color: 'text-green-600',
    },
    {
      icon: <Database className="w-5 h-5" />,
      label: 'Resources',
      href: '/resources',
      color: 'text-purple-600',
    },
    {
      icon: <AlertTriangle className="w-5 h-5" />,
      label: 'Health Monitor',
      href: '/unhealthy',
      badge: 3,
      color: 'text-red-600',
    },
    {
      icon: <Zap className="w-5 h-5" />,
      label: 'Performance',
      href: '/performance',
      color: 'text-yellow-600',
    },
    {
      icon: <Shield className="w-5 h-5" />,
      label: 'Security',
      href: '/security',
      color: 'text-indigo-600',
    },
    {
      icon: <Settings className="w-5 h-5" />,
      label: 'CRDs',
      href: '/crds',
      color: 'text-gray-600',
    },
  ];

  const clusterStats = [
    { 
      label: 'Cluster Health', 
      value: 'Healthy', 
      color: 'text-green-600',
      icon: <Shield className="w-4 h-4" />
    },
    { 
      label: 'Memory Usage', 
      value: '82%', 
      color: 'text-blue-600',
      icon: <Database className="w-4 h-4" />
    },
    { 
      label: 'Storage Usage', 
      value: '45%', 
      color: 'text-yellow-600',
      icon: <Server className="w-4 h-4" />
    },
    { 
      label: 'Active Alerts', 
      value: '3', 
      color: 'text-red-600',
      icon: <AlertTriangle className="w-4 h-4" />
    },
  ];

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    
    // Update document attributes for CSS theming
    document.documentElement.setAttribute('data-theme', newDarkMode ? 'dark' : 'light');
    
    // Store preference in localStorage
    localStorage.setItem('theme', newDarkMode ? 'dark' : 'light');
  };

  // Initialize theme on component mount
  React.useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldUseDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    
    setDarkMode(shouldUseDark);
    document.documentElement.setAttribute('data-theme', shouldUseDark ? 'dark' : 'light');
    
    // Sidebar starts closed on all screen sizes by default
    setSidebarOpen(false);
  }, []);

  return (
    <div className="min-h-screen transition-colors duration-300">
      {/* Mobile sidebar backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black bg-opacity-50"
            onClick={() => {
              console.log('Backdrop clicked');
              setSidebarOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Enhanced Sidebar */}
      <motion.div
        initial={{ x: -320 }}
        animate={{
          x: sidebarOpen ? 0 : -320,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="sidebar-container"
      >
        <div className="flex h-full flex-col relative">
          {/* Background Gradient */}
          <div className="sidebar-background"></div>
          
          {/* Logo Section */}
          <div className="sidebar-header">
            <motion.div 
              className="flex items-center space-x-3"
              whileHover={{ scale: 1.02 }}
            >
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-xl">T</span>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
              </div>
              <div>
                <span className="sidebar-title">
                  Terminator
                </span>
                <div className="sidebar-subtitle">Kubernetes Dashboard</div>
              </div>
            </motion.div>
            <button
              onClick={() => {
                console.log('Close button clicked');
                setSidebarOpen(false);
              }}
              className="sidebar-close-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cluster Status */}
          <div className="cluster-status-section">
            <div className="flex items-center justify-between mb-3">
              <h3 className="cluster-status-title">Cluster Status</h3>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-medium" style={{ color: 'var(--success-600)' }}>Healthy</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {clusterStats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="cluster-stat-card"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className={`p-2 rounded-lg ${stat.color.replace('text-', 'bg-').replace('-600', '-100')}`}>
                      <div className={stat.color.replace('text-', 'text-').replace('-600', '-700')}>
                        {stat.icon}
                      </div>
                    </div>
                  </div>
                  <div className={`text-lg font-bold ${stat.color}`}>{stat.value}</div>
                  <div className="cluster-stat-label">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <nav className="sidebar-nav relative px-4 py-6 space-y-2">
            {navItems.map((item, index) => (
              <motion.a
                key={item.href}
                href={item.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`nav-item group ${item.active ? 'active' : ''}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`${item.color} transition-colors group-hover:scale-110`}>
                    {item.icon}
                  </div>
                  <span className="font-medium">{item.label}</span>
                </div>
                <div className="flex items-center space-x-2">
                  {item.badge && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-red-500 rounded-full shadow-lg"
                    >
                      {item.badge}
                    </motion.span>
                  )}
                  <ChevronRight className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </motion.a>
            ))}
          </nav>

          {/* Enhanced Footer */}
          <div className="sidebar-footer">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                <span className="sidebar-footer-text">Pro Version</span>
              </div>
              <button
                onClick={toggleDarkMode}
                className="theme-toggle-btn"
              >
                {darkMode ? (
                  <Sun className="w-5 h-5 text-yellow-500 group-hover:rotate-12 transition-transform" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-500 group-hover:rotate-12 transition-transform" />
                )}
              </button>
            </div>
            <div className="sidebar-version">
              Version 1.0.0 • Made with ❤️
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="min-h-screen">
        {/* Enhanced Top Bar */}
        <div className="top-header-bar">
          <div className="flex h-full items-center justify-between px-6">
            <div className="flex items-center space-x-6">
              <button
                onClick={() => {
                  console.log('Menu button clicked, current state:', sidebarOpen);
                  setSidebarOpen(!sidebarOpen);
                }}
                className="mobile-menu-btn"
              >
                <Menu className="w-5 h-5" />
              </button>
              
              {/* Enhanced Search */}
              <div className="relative hidden sm:block">
                <Search className="search-icon" />
                <input
                  type="text"
                  placeholder="Search resources, pods, deployments..."
                  className="header-search-input"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <kbd className="search-kbd">
                    ⌘K
                  </kbd>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Quick Stats */}
              <div className="header-stats-section hidden md:flex">
                <div className="flex items-center space-x-2 text-sm">
                  <Cpu className="w-4 h-4 text-blue-500" />
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>68%</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Server className="w-4 h-4 text-green-500" />
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>8 nodes</span>
                </div>
              </div>

              {/* Notifications */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="notification-btn group"
              >
                <Bell className="notification-icon group-hover:text-blue-500" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs text-white font-bold flex items-center justify-center animate-pulse">
                  3
                </span>
              </motion.button>
              
              {/* Namespace Selector */}
              <div className="relative" ref={namespaceDropdownRef}>
                <motion.button
                  onClick={() => setIsNamespaceDropdownOpen(!isNamespaceDropdownOpen)}
                  className="namespace-selector"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-md flex items-center justify-center">
                      <Server className="w-3 h-3 text-white" />
                    </div>
                    <div className="hidden sm:block">
                      <div className="text-xs text-gray-500 dark:text-gray-400">Namespace</div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">{selectedNamespace}</div>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isNamespaceDropdownOpen ? 'rotate-180' : ''}`} />
                  </div>
                </motion.button>

                {/* Namespace Dropdown */}
                <AnimatePresence>
                  {isNamespaceDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="namespace-dropdown"
                    >
                      <div className="max-h-64 overflow-y-auto">
                        {namespacesLoading ? (
                          <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                            Loading namespaces...
                          </div>
                        ) : (
                          namespaces.map((namespace) => (
                            <motion.button
                              key={namespace}
                              onClick={() => {
                                setSelectedNamespace(namespace);
                                setIsNamespaceDropdownOpen(false);
                                // Here you would trigger API calls to fetch data for the selected namespace
                                console.log('Selected namespace:', namespace);
                                // Trigger a custom event that other components can listen to
                                window.dispatchEvent(new CustomEvent('namespaceChanged', { 
                                  detail: { namespace } 
                                }));
                              }}
                              className={`namespace-option ${selectedNamespace === namespace ? 'selected' : ''}`}
                              whileHover={{ backgroundColor: 'var(--bg-tertiary)' }}
                            >
                              <div className="flex items-center space-x-2">
                                <div className={`w-2 h-2 rounded-full ${
                                  namespace === 'kube-system' ? 'bg-red-500' :
                                  namespace === 'default' ? 'bg-green-500' :
                                  namespace.includes('monitoring') ? 'bg-blue-500' :
                                  namespace.includes('istio') ? 'bg-purple-500' :
                                  'bg-gray-400'
                                }`} />
                                <span className="text-sm font-medium">{namespace}</span>
                                {selectedNamespace === namespace && (
                                  <div className="ml-auto w-2 h-2 bg-blue-500 rounded-full" />
                                )}
                              </div>
                            </motion.button>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              {/* User Profile */}
              <motion.div 
                className="user-profile-section"
                whileHover={{ scale: 1.02 }}
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="hidden sm:block">
                  <div className="user-name">Admin</div>
                  <div className="user-role">Cluster Admin</div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Page Content with Enhanced Animation */}
        <main className="main-content">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Floating Action Button */}
      <FloatingActionButton 
        isDark={darkMode} 
        onThemeToggle={toggleDarkMode}
        onRefresh={() => window.location.reload()}
      />
    </div>
  );
};

export default Layout;
