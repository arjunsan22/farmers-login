import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Gift, Lock, Mail, Phone, User, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage, getGoogleAuthUrl } from '../lib/api';
import { getPasswordStrength, validateSignupForm } from '../lib/validation';
import { useAuth } from '../context/AuthContext';

export const SignupPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstname: '',
    lastname: '',
    email: '',
    phone: '',
    password: '',
    confirmpassword: '',
    referralCode: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const strength = getPasswordStrength(form.password);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateSignupForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error('Please fix the highlighted fields');
      return;
    }

    setSubmitting(true);
    try {
      const normalizedEmail = form.email.trim().toLowerCase();
      await api.post('/auth/signup', {
        ...form,
        firstname: form.firstname.trim(),
        lastname: form.lastname.trim(),
        email: normalizedEmail,
        phone: form.phone.trim(),
        referralCode: form.referralCode.trim(),
      });

      sessionStorage.setItem('fl-pending-signup-email', normalizedEmail);
      toast.success('OTP sent to your email!');
      navigate('/verify-otp', { state: { email: normalizedEmail } });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Signup failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-72px)] items-center justify-center px-4 py-12">
      <div className="pointer-events-none absolute -left-32 top-16 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl dark:bg-emerald-600/15" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-xl rounded-[2rem] border border-slate-200/80 bg-white/95 p-7 shadow-2xl backdrop-blur-xl sm:p-10 dark:border-emerald-800/40 dark:bg-[#0f1b14]/95"
      >
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/70">
            <img src="/images/tractor.png" alt="Farmers Login" className="h-9 w-9 object-contain" />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Create Account
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Join Farmers Login to shop or sell fresh produce
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldInput
              label="First Name"
              icon={User}
              value={form.firstname}
              onChange={(v) => handleChange('firstname', v)}
              placeholder="Arjun"
              error={errors.firstname}
            />
            <FieldInput
              label="Last Name"
              icon={User}
              value={form.lastname}
              onChange={(v) => handleChange('lastname', v)}
              placeholder="Anil"
              error={errors.lastname}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FieldInput
              label="Email"
              icon={Mail}
              type="email"
              value={form.email}
              onChange={(v) => handleChange('email', v)}
              placeholder="you@example.com"
              error={errors.email}
            />
            <FieldInput
              label="Phone Number"
              icon={Phone}
              type="tel"
              value={form.phone}
              onChange={(v) => handleChange('phone', v.replace(/\D/g, '').slice(0, 10))}
              placeholder="10-digit mobile"
              error={errors.phone}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                placeholder="Min 8 chars, letters, numbers & symbol"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-11 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white dark:focus:border-emerald-400 dark:focus:bg-[#0d1912]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {form.password && (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex flex-1 gap-1">
                  {[1, 2, 3, 4].map((lvl) => (
                    <span
                      key={lvl}
                      className={`h-1.5 flex-1 rounded-full ${
                        lvl <= strength.score
                          ? strength.score >= 4
                            ? 'bg-emerald-500'
                            : strength.score >= 3
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {strength.label}
                </span>
              </div>
            )}
            {errors.password && <p className="mt-1 text-xs font-medium text-rose-500">{errors.password}</p>}
          </div>

          <FieldInput
            label="Confirm Password"
            icon={Lock}
            type={showPassword ? 'text' : 'password'}
            value={form.confirmpassword}
            onChange={(v) => handleChange('confirmpassword', v)}
            placeholder="Re-enter your password"
            error={errors.confirmpassword}
          />

          <FieldInput
            label="Referral Code (Optional — Get ₹200 Bonus)"
            icon={Gift}
            value={form.referralCode}
            onChange={(v) => handleChange('referralCode', v.toUpperCase())}
            placeholder="e.g. FARM2026"
          />

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Sending OTP...' : 'Sign Up & Verify Email'}
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200 dark:bg-emerald-900/50" />
          <span className="text-xs font-semibold uppercase text-slate-400">Or sign up with</span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-emerald-900/50" />
        </div>

        <a
          href={getGoogleAuthUrl()}
          className="flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-slate-200"
        >
          Continue with Google
        </a>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-emerald-600 hover:underline dark:text-emerald-400">
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

const FieldInput = ({ label, icon: Icon, value, onChange, type = 'text', placeholder, error }) => (
  <div>
    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
      {label}
    </label>
    <div className="relative">
      <Icon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white dark:focus:border-emerald-400 dark:focus:bg-[#0d1912]"
      />
    </div>
    {error && <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>}
  </div>
);
