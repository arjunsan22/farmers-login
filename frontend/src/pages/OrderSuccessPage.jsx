import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Package, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';

export const OrderSuccessPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get(`/checkout/order-success/${orderId}`)
      .then((res) => {
        if (active) setOrder(res.data.order);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Could not load order details')))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="h-80 animate-pulse rounded-3xl bg-slate-200 dark:bg-emerald-950/40" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-20 text-center">
        <p className="font-display text-xl font-bold">Order not found</p>
        <Link to="/orders" className="mt-4 inline-block text-emerald-600 underline">
          View Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-[2rem] border border-emerald-200 bg-white p-8 shadow-xl sm:p-10 dark:border-emerald-800/40 dark:bg-[#0f1b14]"
      >
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 className="h-11 w-11" />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Order Placed Successfully!
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Order ID: <strong className="font-mono">#{order.orderId.slice(-8).toUpperCase()}</strong>
          </p>
        </div>

        <div className="mt-8 grid gap-4 rounded-2xl bg-slate-50 p-5 text-sm sm:grid-cols-2 dark:bg-[#09120d]">
          <div>
            <p className="text-xs font-bold uppercase text-slate-400">Delivery To</p>
            <p className="mt-1 font-bold text-slate-900 dark:text-white">{order.address?.name}</p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {order.address?.Houseno}, {order.address?.city}, {order.address?.state} -{' '}
              {order.address?.pincode}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-slate-400">Payment</p>
            <p className="mt-1 font-bold uppercase text-emerald-700 dark:text-emerald-300">
              {order.paymentMethod}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Total Paid: <strong>₹{order.finalAmount?.toLocaleString()}</strong>
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-2 border-t border-slate-100 pt-5 dark:border-emerald-900/50">
          {order.orderedItems.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm">
              <span className="text-slate-700 dark:text-slate-200">
                {item.product?.productname || 'Product'} &times; {item.quantity} {item.unit || ''}
              </span>
              <span className="font-bold">₹{(item.price * item.quantity).toLocaleString()}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/orders"
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <Package className="h-4 w-4" /> View Order History
          </Link>
          <Link
            to="/shop"
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-emerald-800 dark:text-slate-200"
          >
            <ShoppingBag className="h-4 w-4" /> Continue Shopping
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
