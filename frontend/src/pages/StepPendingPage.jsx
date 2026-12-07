import { Link } from 'react-router-dom';
import { Hammer } from 'lucide-react';

export const StepPendingPage = ({ title, stepNumber = 2 }) => (
  <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
      <Hammer className="h-8 w-8" />
    </div>
    <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
      {title} — Coming in Step {stepNumber}
    </h1>
    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
      We are migrating this project step-by-step. Step 1 (Auth, Registration &amp; Home) is live!
    </p>
    <Link
      to="/"
      className="mt-6 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
    >
      Back to Home
    </Link>
  </div>
);
