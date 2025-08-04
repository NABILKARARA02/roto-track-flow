import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

export function ProfileRefresh() {
  const { refreshProfile, user } = useAuth();

  useEffect(() => {
    // Force refresh profile when component mounts
    if (user) {
      refreshProfile();
    }
  }, [user, refreshProfile]);

  return null; // This component doesn't render anything
}