import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

export const GoogleAuthSuccessPage = () => {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      const user = await refreshUser();
      if (!active) return;
      if (user) {
        toast.success(`Welcome, ${user.firstname}!`);
        navigate('/', { replace: true });
      } else {
        toast.error('Google authentication could not be verified.');
        navigate('/login', { replace: true });
      }
    };
    hydrate();
    return () => {
      active = false;
    };
  }, [refreshUser, navigate]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
        Completing Google Sign-In...
      </p>
    </div>
  );
};
