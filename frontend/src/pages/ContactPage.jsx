import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Send, UserCheck } from 'lucide-react';
import { toast } from 'sonner';

export const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '', terms: false });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim() || !form.terms) {
      toast.error('Please complete all fields and accept the Terms and Conditions');
      return;
    }
    toast.success('Thank you! Your message has been received by our team.');
    setForm({ name: '', email: '', message: '', terms: false });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10 text-center"
      >
        <h1 className="font-display text-4xl font-extrabold text-slate-900 dark:text-white">
          Contact Us
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Have a question about farm produce or selling on Farmers Login? Reach out anytime.
        </p>
      </motion.div>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]">
          <h2 className="font-display text-2xl font-bold text-emerald-700 dark:text-emerald-300">
            Farmers Login
          </h2>
          <div className="mt-6 space-y-4 text-sm text-slate-700 dark:text-slate-300">
            <p className="flex items-center gap-3">
              <UserCheck className="h-5 w-5 text-emerald-600" />
              <span><strong>Owner:</strong> Arjun Anil</span>
            </p>
            <p className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-emerald-600" />
              <span><strong>Location:</strong> Kottayam, Kerala, India</span>
            </p>
            <p className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-emerald-600" />
              <a href="tel:8590924586" className="font-semibold text-emerald-700 hover:underline dark:text-emerald-300">
                +91 8590924586
              </a>
            </p>
          </div>

          <div className="mt-8 rounded-2xl bg-slate-50 p-5 dark:bg-[#09120d]">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Terms &amp; Conditions
            </h3>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <li>Users must be 18 years or older to register as farmers or buyers.</li>
              <li>All account and product details provided must be accurate and up to date.</li>
              <li>Agricultural blog recommendations are informational; verify with local experts.</li>
              <li>Personal data is protected under our platform privacy standards.</li>
            </ul>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]"
        >
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Send a Message
          </h2>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
              Full Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
              Email Address
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
              Message
            </label>
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            />
          </div>
          <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.terms}
              onChange={(e) => setForm({ ...form, terms: e.target.checked })}
              className="h-4 w-4 rounded accent-emerald-600"
            />
            I agree to the Terms and Conditions
          </label>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700"
          >
            <Send className="h-4 w-4" /> Send Message
          </button>
        </form>
      </div>
    </div>
  );
};
