import axios from 'axios';
import { 
  ResourceListResponse, 
  ResourceDetail, 
  ClusterStats, 
  CustomResourceDefinition,
  FilterOptions 
} from '../types';

// Add NamespaceInfo interface
interface NamespaceInfo {
  name: string;
  status: string;
  createdAt: string;
  labels?: Record<string, string>;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const resourcesApi = {
  // Get all resources with optional filters and namespace
  getResources: async (
    page: number = 1,
    pageSize: number = 20,
    filters: FilterOptions = {},
    namespace?: string
  ): Promise<ResourceListResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      pageSize: pageSize.toString(),
    });

    if (namespace) params.append('namespace', namespace);
    if (filters.type) params.append('type', filters.type);
    if (filters.status) params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);
    if (filters.healthy !== undefined) params.append('healthy', filters.healthy.toString());

    const response = await api.get(`/resources?${params}`);
    return response.data;
  },

  // Get a specific resource by ID
  getResource: async (id: string): Promise<ResourceDetail> => {
    const response = await api.get(`/resources/${id}`);
    return response.data;
  },

  // Update a resource
  updateResource: async (id: string, updates: any): Promise<any> => {
    const response = await api.put(`/resources/${id}`, updates);
    return response.data;
  },

  // Delete a resource
  deleteResource: async (id: string): Promise<any> => {
    const response = await api.delete(`/resources/${id}`);
    return response.data;
  },

  // Get namespaces
  getNamespaces: async (): Promise<{ namespaces: NamespaceInfo[]; total: number }> => {
    const response = await api.get('/namespaces');
    return response.data;
  },

  // Get cluster statistics with optional namespace filtering
  getStats: async (namespace?: string): Promise<ClusterStats> => {
    const params = new URLSearchParams();
    if (namespace) params.append('namespace', namespace);
    
    const response = await api.get(`/stats?${params}`);
    return response.data;
  },

  // Get Custom Resource Definitions
  getCRDs: async (): Promise<{ crds: CustomResourceDefinition[]; total: number }> => {
    const response = await api.get('/crds');
    return response.data;
  },
};

export default api;
