import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface User {
  id: string;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  role: string;
}

export function useAuth() {
  const queryClient = useQueryClient();
  const [isInitialized, setIsInitialized] = useState(false);

  const { data: user, isLoading, error } = useQuery<{ user: User } | null>({
    queryKey: ['/api/auth/me'],
    retry: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!isLoading) {
      setIsInitialized(true);
    }
  }, [isLoading]);

  const logout = async () => {
    try {
      await apiRequest('POST', '/api/auth/logout');
      queryClient.clear();
      queryClient.invalidateQueries();
    } catch (error) {
      // Even if logout fails on the server, clear local state
      queryClient.clear();
      queryClient.invalidateQueries();
    }
  };

  const setUser = (userData: { user: User }) => {
    console.log('Setting user data:', userData);
    queryClient.setQueryData(['/api/auth/me'], userData);
    // Force a re-render by invalidating the query
    queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
  };

  console.log('useAuth state:', { user, isLoading, error, isInitialized });

  return {
    user: user?.user || null,
    isLoading: !isInitialized && isLoading,
    isAuthenticated: !!user?.user && !error,
    logout,
    setUser,
  };
}