import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  MessageCircle,
  Package,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { resolveProductImage } from '../lib/media';
import { loadRazorpayScript } from '../lib/razorpay';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/ui/Modal';

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  processing: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  shipping: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
  delivered: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  cancelled: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  'return request': 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300',
  returned: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
  payment_pending: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
};

export const OrderHistoryPage = () => {
  const { user, refreshCounts } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [razorpayKeyId, setRazorpayKeyId] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [returnTarget, setReturnTarget] = useState(null);
  const [returnReason, setReturnReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchOrders = useCallback(async (pageNum = page) => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders', { params: { page: pageNum, limit: 5 } });
      setOrders(data.orders || []);
      setTotalPages(data.totalPages || 1);
      setRazorpayKeyId(data.razorpayKeyId || '');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load orders'));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchOrders(page);
  }, [page, fetchOrders]);

  const handleDownloadInvoice = async (order) => {
    try {
      const res = await api.get(`/orders/${order._id}/invoice`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${order.orderId.slice(-8)}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Invoice downloaded');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to download invoice'));
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/orders/${cancelTarget._id}/cancel`);
      toast.success(data.message);
      setCancelTarget(null);
      fetchOrders(page);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to cancel order'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReturn = async (e) => {
    e.preventDefault();
    if (!returnTarget) return;
    if (returnReason.trim().length < 5) {
      toast.error('Please enter a return reason (at least 5 characters)');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post(`/orders/${returnTarget._id}/return`, {
        returnReason: returnReason.trim(),
      });
      toast.success(data.message);
      setReturnTarget(null);
      setReturnReason('');
      fetchOrders(page);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to submit return request'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetryPayment = async (order) => {
    try {
      await api.get(`/orders/${order._id}/check-stock`);
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        toast.error('Could not load Razorpay checkout');
        return;
      }

      const { data: rpData } = await api.post(`/orders/${order._id}/razorpay-create`);
      const rzp = new window.Razorpay({
        key: razorpayKeyId,
        amount: rpData.amount,
        currency: rpData.currency || 'INR',
        name: 'Farmers Login',
        description: `Retry Payment #${order.orderId.slice(-6)}`,
        order_id: rpData.orderId,
        prefill: {
          name: `${user?.firstname || ''} ${user?.lastname || ''}`.trim(),
          email: user?.email || '',
        },
        theme: { color: '#059669' },
        handler: async (response) => {
          try {
            await api.post(`/orders/${order._id}/razorpay-verify`, response);
            await refreshCounts();
            toast.success('Payment verified and order confirmed!');
            fetchOrders(page);
          } catch (err) {
            toast.error(getErrorMessage(err, 'Payment verification failed'));
          }
        },
      });
      rzp.open();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Cannot retry payment right now'));
    }
  };

  const handleChatWithFarmer = async (orderId) => {
    try {
      const { data } = await api.post(`/chats/order/${orderId}`);
      navigate(`/chats/${data.chatId}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to open chat'));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Order History
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track deliveries, download invoices, and chat with farmers
          </p>
        </div>
        <Link
          to="/profile"
          className="rounded-full border border-slate-200 px-5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-emerald-800 dark:text-slate-200"
        >
          Back to Profile
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-3xl bg-slate-200 dark:bg-emerald-950/40" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-slate-300 p-16 text-center dark:border-emerald-800/50">
          <Package className="mx-auto mb-3 h-10 w-10 text-emerald-600" />
          <p className="font-display text-xl font-bold">No orders yet</p>
          <Link
            to="/shop"
            className="mt-5 inline-block rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const hasFarmer = order.orderedItems.some((item) => item.product?.userId);
            const canCancel = ['pending', 'processing', 'shipping', 'payment_pending'].includes(
              order.Status
            );

            return (
              <div
                key={order._id}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-emerald-900/50 dark:bg-[#09120d]">
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div>
                      <span className="text-slate-400">ORDER ID</span>
                      <p className="font-mono font-bold text-slate-900 dark:text-white">
                        #{order.orderId.slice(-8).toUpperCase()}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">DATE</span>
                      <p className="font-semibold text-slate-700 dark:text-slate-300">
                        {new Date(order.createdOn).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">TOTAL</span>
                      <p className="font-display text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                        ₹{order.finalAmount?.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">PAYMENT</span>
                      <p className="font-semibold uppercase text-slate-700 dark:text-slate-300">
                        {order.paymentMethod}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase ${
                      STATUS_BADGE[order.Status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {order.Status}
                  </span>
                </div>

                <div className="space-y-3 p-6">
                  {order.orderedItems.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveProductImage(item.product?.productImage)}
                          alt={item.product?.productname || 'Product'}
                          className="h-14 w-14 rounded-xl object-cover"
                        />
                        <div>
                          <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                            {item.product?.productname || 'Product unavailable'}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Qty: {item.quantity} {item.unit || item.product?.unit || ''} &bull; ₹{item.price}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                        ₹{((item.price || 0) * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2.5 border-t border-slate-100 pt-4 dark:border-emerald-900/50">
                    {order.Status === 'delivered' && (
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(order)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950"
                      >
                        <Download className="h-3.5 w-3.5" /> Invoice PDF
                      </button>
                    )}

                    {order.Status === 'payment_pending' && (
                      <button
                        type="button"
                        onClick={() => handleRetryPayment(order)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Retry Payment
                      </button>
                    )}

                    {hasFarmer && (
                      <button
                        type="button"
                        onClick={() => handleChatWithFarmer(order._id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-4 py-2 text-xs font-bold text-sky-700 hover:bg-sky-100 dark:bg-sky-950/50 dark:text-sky-300"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> Chat with Farmer
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(order)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Cancel Order
                      </button>
                    )}

                    {order.Status === 'delivered' && (
                      <button
                        type="button"
                        onClick={() => setReturnTarget(order)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 px-4 py-2 text-xs font-bold text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Return Order
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="flex h-10 items-center gap-1 rounded-full border border-slate-200 px-4 text-sm font-semibold disabled:opacity-40 dark:border-emerald-800"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <span className="text-sm font-bold">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="flex h-10 items-center gap-1 rounded-full border border-slate-200 px-4 text-sm font-semibold disabled:opacity-40 dark:border-emerald-800"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Cancel Modal */}
      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Order?"
        maxWidth="max-w-sm"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to cancel order{' '}
          <strong>#{cancelTarget?.orderId.slice(-8).toUpperCase()}</strong>? Any paid amount will be refunded to your wallet.
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirmCancel}
            className="flex-1 rounded-full bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {submitting ? 'Cancelling...' : 'Yes, Cancel'}
          </button>
          <button
            type="button"
            onClick={() => setCancelTarget(null)}
            className="flex-1 rounded-full border border-slate-200 py-2.5 text-sm font-semibold dark:border-emerald-800"
          >
            Keep Order
          </button>
        </div>
      </Modal>

      {/* Return Modal */}
      <Modal
        isOpen={Boolean(returnTarget)}
        onClose={() => setReturnTarget(null)}
        title="Request Order Return"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConfirmReturn} className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Please describe why you would like to return order{' '}
            <strong>#{returnTarget?.orderId.slice(-8).toUpperCase()}</strong>.
          </p>
          <textarea
            rows={3}
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            placeholder="Damaged produce, wrong item, quality issue..."
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-emerald-500 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
          />
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-full bg-amber-600 py-2.5 text-sm font-bold text-white hover:bg-amber-700 disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Return'}
            </button>
            <button
              type="button"
              onClick={() => setReturnTarget(null)}
              className="flex-1 rounded-full border border-slate-200 py-2.5 text-sm font-semibold dark:border-emerald-800"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
