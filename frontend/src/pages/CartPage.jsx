import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { resolveProductImage } from '../lib/media';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/ui/Modal';

export const CartPage = () => {
  const { refreshCounts } = useAuth();
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [confirmRemoveItem, setConfirmRemoveItem] = useState(null);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get('/cart')
      .then((res) => {
        if (!active) return;
        setCartItems(res.data.cartItems || []);
        setCartTotal(res.data.cartTotal || 0);
      })
      .catch((err) => {
        if (active) toast.error(getErrorMessage(err, 'Failed to load cart'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUpdateQty = async (productId, action) => {
    setUpdatingId(productId);
    try {
      const { data } = await api.post('/cart/update', { productId, action });
      setCartItems(data.cartItems || []);
      setCartTotal(data.cartTotal || 0);
      await refreshCounts();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update quantity'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmRemove = async () => {
    if (!confirmRemoveItem) return;
    const productId = confirmRemoveItem.productId;
    setUpdatingId(productId);
    try {
      const { data } = await api.post('/cart/remove', { productId });
      setCartItems(data.cartItems || []);
      setCartTotal(data.cartTotal || 0);
      await refreshCounts();
      toast.success(`${confirmRemoveItem.productname} removed from cart`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to remove item'));
    } finally {
      setUpdatingId(null);
      setConfirmRemoveItem(null);
    }
  };

  const handleProceedToCheckout = async () => {
    setCheckingOut(true);
    try {
      await api.post('/cart/validate-stock');
      navigate('/checkout');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Some items are out of stock'));
    } finally {
      setCheckingOut(false);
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
        <span className="text-emerald-700 dark:text-emerald-300">Cart</span>
      </nav>

      <h1 className="mb-8 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
        Shopping Cart
      </h1>

      {loading ? (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70 lg:col-span-2 dark:bg-emerald-950/40" />
          <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-emerald-950/40" />
        </div>
      ) : cartItems.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/70 p-16 text-center dark:border-emerald-800/50 dark:bg-[#0f1b14]/70">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Your cart is empty
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Looks like you haven&apos;t added any fresh farm produce yet.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-block rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-8">
            <AnimatePresence>
              {cartItems.map((item) => {
                const isBusy = updatingId === item.productId;
                const step = item.unitStep || 1;
                return (
                  <motion.div
                    key={item.productId}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5 dark:border-emerald-800/40 dark:bg-[#0f1b14]"
                  >
                    <Link
                      to={`/products/${item.productId}`}
                      className="h-24 w-full shrink-0 overflow-hidden rounded-2xl sm:w-28"
                    >
                      <img
                        src={resolveProductImage(item.productImage)}
                        alt={item.productname}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/products/${item.productId}`}
                        className="font-display text-lg font-bold text-slate-900 hover:text-emerald-600 dark:text-white"
                      >
                        {item.productname}
                      </Link>
                      <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                        ₹{item.salePrice} per {item.unit || 'unit'}
                      </p>
                      {item.isOutOfStock && (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-rose-600">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Only {item.stock} {item.unit} available in stock
                        </p>
                      )}
                    </div>

                    {/* Quantity Stepper */}
                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 p-1 dark:border-emerald-800/60 dark:bg-[#09120d]">
                        <button
                          type="button"
                          disabled={isBusy || item.quantity - step < step}
                          onClick={() => handleUpdateQty(item.productId, 'decrease')}
                          aria-label="Decrease quantity"
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition hover:bg-emerald-600 hover:text-white disabled:opacity-40 dark:bg-[#101e16] dark:text-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[4rem] text-center font-display text-sm font-bold text-slate-900 dark:text-white">
                          {Number(item.quantity)} {item.unit}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy || item.quantity + step > item.stock}
                          onClick={() => handleUpdateQty(item.productId, 'increase')}
                          aria-label="Increase quantity"
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition hover:bg-emerald-600 hover:text-white disabled:opacity-40 dark:bg-[#101e16] dark:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="min-w-[4.5rem] text-right">
                        <p className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                          ₹{item.totalPrice.toLocaleString()}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmRemoveItem(item)}
                        aria-label="Remove item"
                        className="rounded-full p-2 text-rose-500 transition hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]">
              <h2 className="border-b border-slate-100 pb-4 font-display text-xl font-bold text-slate-900 dark:border-emerald-900/50 dark:text-white">
                Order Summary
              </h2>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Items ({cartItems.length})</span>
                  <span className="font-semibold">₹{cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Delivery</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">Free</span>
                </div>
                <div className="border-t border-slate-100 pt-3 dark:border-emerald-900/50">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Total
                    </span>
                    <span className="font-display text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
                      ₹{cartTotal.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={checkingOut || cartItems.some((i) => i.isOutOfStock)}
                onClick={handleProceedToCheckout}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {checkingOut ? 'Checking Stock...' : 'Proceed to Checkout'}
                {!checkingOut && <ArrowRight className="h-4 w-4" />}
              </button>

              <Link
                to="/shop"
                className="mt-3 block text-center text-xs font-semibold text-slate-500 hover:text-emerald-600 dark:text-slate-400"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Remove Item Confirmation Modal */}
      <Modal
        isOpen={Boolean(confirmRemoveItem)}
        onClose={() => setConfirmRemoveItem(null)}
        title="Remove Item?"
        maxWidth="max-w-sm"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Remove <strong>{confirmRemoveItem?.productname}</strong> from your shopping cart?
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={handleConfirmRemove}
            className="flex-1 rounded-full bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
          >
            Yes, Remove
          </button>
          <button
            type="button"
            onClick={() => setConfirmRemoveItem(null)}
            className="flex-1 rounded-full border border-slate-200 py-2.5 text-sm font-semibold dark:border-emerald-800"
          >
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
};
