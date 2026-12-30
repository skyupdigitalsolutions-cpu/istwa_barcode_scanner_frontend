import { createContext, useContext, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { OWNER } from '#shared';
import { getCurrentUser, logout } from '../api/auth.api.js';
import { onSessionEnd } from '../api/httpClient.js';
import { clearSavedDraft } from '../hooks/useInvoiceDraft.js';
import { useToast } from './ToastContext.jsx';

const KEY = ['current-user'];
const AuthContext = createContext(null);

async function loadUser() {
  try {
    return await getCurrentUser();
  } catch (error) {
    if (error.response?.status === 401) return null;
    throw error;
  }
}

export function AuthProvider({ children }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: user, isPending, error, refetch } = useQuery({ queryKey: KEY, queryFn: loadUser, staleTime: Infinity });

  useEffect(() => onSessionEnd(() => {
    if (!queryClient.getQueryData(KEY)) return;
    queryClient.setQueryData(KEY, null);
    toast.warning('You have been logged out. Log in to continue. Your unfinished invoice is saved.');
  }), [queryClient, toast]);

  const value = useMemo(() => ({
    user, isPending, error, retry: refetch,
    isOwner: user?.role === OWNER,
    setUser: (next) => queryClient.setQueryData(KEY, next),
    async signOut() {
      try {
        await logout();
        clearSavedDraft();
        queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== KEY[0] });
        queryClient.setQueryData(KEY, null);
        toast.success('You are logged out');
      } catch (problem) {
        toast.error(problem);
      }
    },
  }), [user, isPending, error, refetch, queryClient, toast]);

  return <AuthContext value={value}>{children}</AuthContext>;
}

export const useAuth = () => useContext(AuthContext);
