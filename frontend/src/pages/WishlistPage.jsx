import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { resolveProductImage } from '../lib/media';
import { useAuth } from '../context/AuthContext';

export const WishlistPage = () => {
  const { refreshCounts } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get('/wishlist')
      .then((res) => {
        if (active) setItems(res.data.items || []);
      })
      .catch((err) => {
        if (active) toast.error(getErrorMessage(err, 'Failed to load wishlist'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRemove = async (productId) => {
    setBusyId(productId);
    try {
      await api.post('/wishlist/remove', { productId });
      setItems((prev) => prev.filter((item) => item.product._id !== productId));
      await refreshCounts();
      toast.success('Removed from wishlist');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not remove item'));
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveToCart = async (product) => {
    if (product.quantity <= 0) {
      toast.error('Product is out of stock');
      return;
    }
    setBusyId(product._id);
    try {
      await api.post('/cart/add', {
        productId: product._id,
        quantity: product.unitStep || 1,
      });
      await refreshCounts();
      toast.success(`${product.productname} added to cart!`, {
        action: {
          label: 'View Cart',
          onClick: () => navigate('/cart'),
        },
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not add to cart'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav className="mb-4 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-emerald-600">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-emerald-600">
          Shop
        </Link>
        <span>/</span>
        <span className="text-emerald-700 dark:text-emerald-300">Wishlist</span>
      </nav>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            My Wishlist
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {items.length} saved {items.length === 1 ? 'item' : 'items'}
          </p>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 px-5 py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-500/40 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
        >
          Continue Shopping <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-emerald-950/40"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/70 p-16 text-center dark:border-emerald-800/50 dark:bg-[#0f1b14]/70">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-950/40">
            <Heart className="h-8 w-8" />
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Your wishlist is empty
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Save your favorite farm-fresh fruits and vegetables for quick access.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-block rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
          >
            Explore Shop
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence>
            {items.map(({ product }) => (
              <motion.div
                key={product._id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]"
              >
                <Link to={`/products/${product._id}`} className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={resolveProductImage(product.productImage)}
                    alt={product.productname}
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <Link
                    to={`/products/${product._id}`}
                    className="line-clamp-1 font-display text-lg font-bold text-slate-900 hover:text-emerald-600 dark:text-white"
                  >
                    {product.productname}
                  </Link>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-display text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
                      ₹{product.salePrice}
                    </span>
                    {product.unit && (
                      <span className="text-xs text-slate-500">/{product.unit}</span>
                    )}
                  </div>

                  <p className="mt-2 text-xs font-semibold">
                    {product.quantity > 5 ? (
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {product.quantity} {product.unit} in stock
                      </span>
                    ) : product.quantity > 0 ? (
                      <span className="text-amber-600 dark:text-amber-400">
                        Only {product.quantity} {product.unit} left
                      </span>
                    ) : (
                      <span className="text-rose-600">Out of stock</span>
                    )}
                  </p>

                  <div className="mt-auto flex gap-2 pt-4">
                    <button
                      type="button"
                      disabled={busyId === product._id || product.quantity <= 0}
                      onClick={() => handleMoveToCart(product)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" /> Add to Cart
                    </button>
                    <button
                      type="button"
                      disabled={busyId === product._id}
                      onClick={() => handleRemove(product._id)}
                      aria-label="Remove from wishlist"
                      className="flex items-center justify-center rounded-xl border border-rose-200 px-3 py-2.5 text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
