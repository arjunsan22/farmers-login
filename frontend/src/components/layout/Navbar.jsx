import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Heart,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Package,
  Search,
  ShoppingCart,
  Sprout,
  Sun,
  User,
  Wallet,
  X,
  ChevronDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { resolveProfileImage } from '../../lib/media';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Blog', to: '/blogs' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar = () => {
  const { user, logout, counts } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) {
      navigate('/shop');
    } else {
      navigate(`/shop?search=${encodeURIComponent(q)}`);
    }
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    await logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-950/10 bg-white/80 backdrop-blur-xl transition-colors duration-300 dark:border-emerald-500/15 dark:bg-[#09120d]/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5 group">
          <img
            src="/images/orginal2.png"
            alt="Farmers Login"
            className="h-10 w-10 rounded-xl object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <div className="leading-tight">
            <span className="font-display text-lg font-extrabold tracking-wide text-emerald-900 dark:text-emerald-300">
              FARMERS LOGIN
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-widest text-emerald-600/80 dark:text-emerald-400/70">
              Farm to Home
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                    : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden max-w-xs flex-1 items-center md:flex"
        >
          <div className="relative w-full">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search fresh produce..."
              className="w-full rounded-full border border-slate-200 bg-slate-50/90 py-2 pl-4 pr-10 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 dark:border-emerald-800/60 dark:bg-[#101e16] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-emerald-400"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-500 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-300"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Dark/Light Mode Toggle */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark or light mode"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700 dark:border-emerald-800/60 dark:bg-[#101e16] dark:text-amber-300 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/60"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </motion.button>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-rose-500 transition hover:border-rose-300 hover:bg-rose-50 sm:flex dark:border-emerald-800/60 dark:bg-[#101e16] dark:hover:bg-rose-950/30"
          >
            <Heart className="h-4 w-4" />
            {counts.wishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {counts.wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label="Cart"
            className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-emerald-700 transition hover:border-emerald-400 hover:bg-emerald-50 sm:flex dark:border-emerald-800/60 dark:bg-[#101e16] dark:text-emerald-300 dark:hover:bg-emerald-950/60"
          >
            <ShoppingCart className="h-4 w-4" />
            {counts.cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
                {counts.cartCount}
              </span>
            )}
          </Link>

          {/* User Menu */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/70 py-1 pl-1 pr-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-200 dark:hover:bg-emerald-900/50"
              >
                <img
                  src={resolveProfileImage(user.userImage)}
                  alt={user.firstname}
                  className="h-8 w-8 rounded-full object-cover ring-2 ring-emerald-500/30"
                />
                <span className="hidden max-w-[100px] truncate sm:inline">
                  {user.firstname}
                </span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setDropdownOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-emerald-800/60 dark:bg-[#0f1a14]"
                    >
                      <div className="border-b border-slate-100 px-3 py-2.5 dark:border-emerald-900/50">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {user.firstname} {user.lastname}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {user.email}
                        </p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
                      >
                        <User className="h-4 w-4" /> My Profile
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
                      >
                        <Package className="h-4 w-4" /> Order History
                      </Link>
                      <Link
                        to="/wallet"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
                      >
                        <Wallet className="h-4 w-4" /> Wallet
                      </Link>
                      <Link
                        to="/chats"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
                      >
                        <MessageCircle className="h-4 w-4" /> Chats
                      </Link>
                      {user.isVerified && (
                        <Link
                          to="/farmer"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/60"
                        >
                          <Sprout className="h-4 w-4" /> Farmer Portal
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <LogOut className="h-4 w-4" /> Logout
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-500/40 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
              >
                <LogIn className="h-4 w-4" /> Login
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-600/25 transition hover:bg-emerald-700"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 lg:hidden dark:border-emerald-800/60 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-200/70 bg-white px-4 pb-4 pt-3 lg:hidden dark:border-emerald-900/40 dark:bg-[#09120d]"
          >
            <form onSubmit={handleSearchSubmit} className="mb-3 flex gap-2">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#101e16] dark:text-white"
              />
              <button
                type="submit"
                className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Go
              </button>
            </form>
            <div className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      isActive
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-700 dark:text-slate-200'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-2 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-emerald-900/40">
                <Link
                  to="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-sm font-semibold dark:border-emerald-800/60"
                >
                  <Heart className="h-4 w-4 text-rose-500" /> Wishlist
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-sm font-semibold dark:border-emerald-800/60"
                >
                  <ShoppingCart className="h-4 w-4 text-emerald-600" /> Cart
                </Link>
              </div>
              {!user && (
                <div className="mt-2 flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-xl border border-emerald-600/40 py-2 text-center text-sm font-semibold text-emerald-700 dark:text-emerald-300"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-xl bg-emerald-600 py-2 text-center text-sm font-semibold text-white"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
