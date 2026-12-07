import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckSquare,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Moon,
  Package,
  ShieldCheck,
  ShoppingCart,
  Sun,
  Tag,
  Tractor,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '../../context/ThemeContext';
import { useAdmin } from '../../context/AdminContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/farmers', label: 'Farmers & Chart', icon: Tractor },
  { to: '/admin/product-approvals', label: 'Approvals', icon: CheckSquare },
  { to: '/admin/coupons', label: 'Coupons', icon: Tag },
  { to: '/admin/blogs', label: 'Blogs', icon: BookOpen },
  { to: '/admin/wallet', label: 'Admin Wallet', icon: Wallet },
];

export const AdminLayout = () => {
  const { isDark, toggleTheme } = useTheme();
  const { admin, logoutAdmin } = useAdmin();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logoutAdmin();
    toast.success('Admin logged out');
    navigate('/admin/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all ${
      isActive
        ? 'bg-emerald-500 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.35)]'
        : 'text-slate-600 hover:bg-emerald-500/10 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300'
    }`;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#050d09] dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Glass Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-68 shrink-0 flex-col border-r border-slate-200/80 bg-white/95 backdrop-blur-xl transition-transform duration-300 lg:sticky lg:top-0 lg:translate-x-0 dark:border-emerald-500/15 dark:bg-[#08150e]/95 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200/70 px-5 py-4 dark:border-emerald-500/15">
          <Link to="/admin" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30">
              <Leaf className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-sm font-black tracking-tight text-slate-900 dark:text-white">
                FARMERS LOGIN
              </p>
              <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-3 w-3" /> Admin Console
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3.5 py-4">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={navLinkClass}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200/70 p-4 dark:border-emerald-500/15">
          <div className="mb-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2.5">
            <p className="truncate text-xs font-bold text-slate-800 dark:text-white">
              {admin?.firstname} {admin?.lastname}
            </p>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{admin?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-500 hover:text-white dark:text-rose-400"
          >
            <LogOut className="h-4 w-4" /> Sign Out Admin
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur-xl sm:px-6 dark:border-emerald-500/15 dark:bg-[#07130c]/85">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden dark:border-emerald-500/20 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden text-xs font-bold uppercase tracking-widest text-slate-500 sm:inline dark:text-emerald-400/80">
              Farm-to-Home Control Center
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-emerald-500/25 dark:bg-white/5 dark:text-slate-200"
            >
              View Storefront <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-emerald-400 dark:border-emerald-500/25 dark:bg-white/5 dark:text-amber-300"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
