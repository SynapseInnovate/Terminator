import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { resourcesApi } from '../utils/api';
import { FilterOptions } from '../types';

// Query keys
export const queryKeys = {
  resources: (page: number, pageSize: number, filters: FilterOptions, namespace?: string) => 
    ['resources', page, pageSize, filters, namespace],
  resource: (id: string) => ['resource', id],
  stats: (namespace?: string) => ['stats', namespace],
  crds: () => ['crds'],
  namespaces: () => ['namespaces'],
};

// Get resources with pagination and filters
export const useResources = (
  page: number = 1,
  pageSize: number = 20,
  filters: FilterOptions = {},
  namespace?: string
) => {
  return useQuery({
    queryKey: queryKeys.resources(page, pageSize, filters, namespace),
    queryFn: () => resourcesApi.getResources(page, pageSize, filters, namespace),
    staleTime: 30000, // Consider data fresh for 30 seconds
    refetchInterval: 60000, // Refetch every minute
  });
};

// Get a specific resource
export const useResource = (id: string) => {
  return useQuery({
    queryKey: queryKeys.resource(id),
    queryFn: () => resourcesApi.getResource(id),
    enabled: !!id, // Only run if id is provided
    staleTime: 30000,
  });
};

// Get cluster statistics
export const useStats = (namespace?: string) => {
  return useQuery({
    queryKey: queryKeys.stats(namespace),
    queryFn: () => resourcesApi.getStats(namespace),
    staleTime: 60000, // Stats change less frequently
    refetchInterval: 120000, // Refetch every 2 minutes
  });
};

// Get CRDs
export const useCRDs = () => {
  return useQuery({
    queryKey: queryKeys.crds(),
    queryFn: resourcesApi.getCRDs,
    staleTime: 300000, // CRDs change infrequently
  });
};

// Get namespaces
export const useNamespaces = () => {
  return useQuery({
    queryKey: queryKeys.namespaces(),
    queryFn: resourcesApi.getNamespaces,
    staleTime: 300000, // Namespaces change infrequently
  });
};

// Mutation for updating a resource
export const useUpdateResource = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) =>
      resourcesApi.updateResource(id, updates),
    onSuccess: (data, variables) => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      queryClient.invalidateQueries({ queryKey: ['resource', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
};

// Mutation for deleting a resource
export const useDeleteResource = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => resourcesApi.deleteResource(id),
    onSuccess: () => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
};
