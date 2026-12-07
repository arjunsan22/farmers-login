import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MailCheck, RefreshCw, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { OtpInput } from '../components/ui/OtpInput';

export const VerifyOtpPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const email = location.state?.email || sessionStorage.getItem('fl-pending-signup-email') || '';
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(60);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!email) {
      toast.info('Please complete signup first.');
      navigate('/signup', { replace: true });
    }
  }, [email, navigate]);

  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error('Please enter the 6-digit OTP');
      return;
    }

    setVerifying(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { email, otp });
      sessionStorage.removeItem('fl-pending-signup-email');
      setUser(data.user);
      toast.success('Email verified! Welcome to Farmers Login');
      navigate('/', { replace: true, state: { referralSuccess: Boolean(data.referralSuccess) } });
    } catch (err) {
      toast.error(getErrorMessage(err, 'OTP verification failed'));
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await api.post('/auth/resend-otp', { email });
      setOtp('');
      setTimer(60);
      toast.success('A new 6-digit OTP has been sent to your email');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to resend OTP'));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md rounded-[2rem] border border-slate-200/80 bg-white/95 p-8 text-center shadow-2xl dark:border-emerald-800/40 dark:bg-[#0f1b14]/95"
      >
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          <MailCheck className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          Verify Your Email
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          We sent a 6-digit verification code to <strong className="text-slate-900 dark:text-white">{email}</strong>
        </p>

        <form onSubmit={handleVerify} className="mt-7 space-y-6">
          <OtpInput value={otp} onChange={setOtp} />

          <button
            type="submit"
            disabled={verifying || otp.length !== 6}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" />
            {verifying ? 'Verifying...' : 'Verify & Create Account'}
          </button>
        </form>

        <div className="mt-6 space-y-3">
          {timer > 0 ? (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Resend code available in <span className="font-bold text-emerald-600">{timer}s</span>
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
              {resending ? 'Sending...' : 'Resend OTP'}
            </button>
          )}

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Already verified?{' '}
            <Link to="/login" className="font-bold text-emerald-600 hover:underline dark:text-emerald-400">
              Login now
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
