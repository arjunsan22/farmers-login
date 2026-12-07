import { Link } from 'react-router-dom';

export const NotFoundPage = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
    <h1 className="font-display text-6xl font-extrabold text-emerald-600">404</h1>
    <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">Page Not Found</p>
    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
      The page you are looking for does not exist or has moved.
    </p>
    <Link
      to="/"
      className="mt-6 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
    >
      Go Home
    </Link>
  </div>
);
