import { useCallback, useEffect, useState } from 'react';
import { Eye, Search, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../../lib/api';
import { Modal } from '../../components/ui/Modal';

const NEXT_STATUSES = {
  pending: ['processing', 'cancelled'],
  processing: ['shipping', 'cancelled'],
  shipping: ['delivered', 'cancelled'],
  delivered: ['returned'],
  'return request': ['returned'],
  payment_pending: ['pending', 'cancelled'],
  cancelled: [],
  returned: [],
};

const STATUS_BADGE = {
  pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  processing: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  shipping: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  delivered: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  cancelled: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
  returned: 'bg-purple-500/15 text-purple-700 dark:text-purple-300',
  'return request': 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
  payment_pending: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
};

export const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [scopeFilter, setScopeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [detailOrder, setDetailOrder] = useState(null);

  const loadOrders = useCallback(async (pageNum = 1, q = search, st = statusFilter, sc = scopeFilter) => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/admin/orders?page=${pageNum}&limit=10&search=${encodeURIComponent(q)}&status=${encodeURIComponent(st)}&scope=${sc}`
      );
      setOrders(data.orders || []);
      setPage(data.currentPage || 1);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [scopeFilter, search, statusFilter]);

  useEffect(() => {
    loadOrders(1, search, statusFilter, scopeFilter);
  }, [statusFilter, scopeFilter]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const { data } = await api.patch(`/admin/orders/${orderId}/status`, { Status: nextStatus });
      toast.success(data.message);
      loadOrders(page, search, statusFilter, scopeFilter);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Fulfillment Pipeline
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold">Orders Management</h1>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadOrders(1, search, statusFilter, scopeFilter);
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Order ID or customer..."
              className="rounded-full border border-slate-200 bg-white py-2 pl-10 pr-4 text-xs outline-none focus:border-emerald-500 dark:border-emerald-500/25 dark:bg-[#0a1810]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold dark:border-emerald-500/25 dark:bg-[#0a1810]"
          >
            <option value="all">All Statuses</option>
            {['pending', 'processing', 'shipping', 'delivered', 'return request', 'returned', 'cancelled', 'payment_pending'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value)}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold dark:border-emerald-500/25 dark:bg-[#0a1810]"
          >
            <option value="all">All Sellers</option>
            <option value="admin">Admin Catalog</option>
            <option value="farmer">Farmer Harvests</option>
          </select>
          <button
            type="submit"
            className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950"
          >
            Search
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 shadow-sm dark:border-emerald-500/15 dark:bg-[#0a1810]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-400 dark:border-emerald-500/15">
                <th className="px-5 py-3.5">Order ID</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Payment</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Update</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                    <ShoppingCart className="mx-auto mb-2 h-6 w-6 opacity-50" />
                    No orders found matching filters.
                  </td>
                </tr>
              ) : (
                orders.map((o) => {
                  const nextOpts = NEXT_STATUSES[o.Status] || [];
                  return (
                    <tr
                      key={o._id}
                      className="border-b border-slate-100 last:border-0 dark:border-white/5"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-bold">
                        #{o.orderId?.slice(-8)}
                        <p className="font-sans text-[11px] font-normal text-slate-400">
                          {new Date(o.createdOn).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold">
                          {o.userId ? `${o.userId.firstname} ${o.userId.lastname}` : 'Customer'}
                        </p>
                        <p className="text-xs text-slate-400">{o.userId?.email}</p>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-emerald-600 dark:text-emerald-400">
                        ₹{Math.round(o.finalAmount || 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-xs uppercase">
                        <span className="font-bold">{o.paymentMethod}</span>
                        <span className="block text-[11px] text-slate-400">{o.paymentStatus}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold capitalize ${
                            STATUS_BADGE[o.Status] || 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {o.Status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailOrder(o)}
                            className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-bold dark:border-white/15"
                          >
                            <Eye className="h-3 w-3" /> View
                          </button>
                          {nextOpts.length > 0 && (
                            <select
                              value=""
                              onChange={(e) => {
                                if (e.target.value) handleStatusChange(o._id, e.target.value);
                              }}
                              className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 outline-none dark:text-emerald-300"
                            >
                              <option value="">Move to...</option>
                              {nextOpts.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => loadOrders(page - 1)}
            className="rounded-full border border-slate-200 px-4 py-1.5 text-xs font-bold disabled:opacity-40 dark:border-emerald-500/20"
          >
            Prev
          </button>
          <span className="text-xs font-bold text-slate-500">
            Page {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => loadOrders(page + 1)}
            className="rounded-full border border-slate-200 px-4 py-1.5 text-xs font-bold disabled:opacity-40 dark:border-emerald-500/20"
          >
            Next
          </button>
        </div>
      )}

      <Modal
        isOpen={Boolean(detailOrder)}
        onClose={() => setDetailOrder(null)}
        title={`Order #${detailOrder?.orderId?.slice(-8)}`}
        maxWidth="max-w-xl"
      >
        {detailOrder && (
          <div className="space-y-4 text-sm">
            <div className="rounded-2xl bg-slate-50 p-3.5 dark:bg-white/5">
              <p className="text-xs font-bold uppercase text-slate-400">Delivery Address</p>
              {detailOrder.address ? (
                <p className="mt-1 text-xs">
                  {detailOrder.address.name} — {detailOrder.address.Houseno},{' '}
                  {detailOrder.address.city}, {detailOrder.address.state} ({detailOrder.address.pincode})
                  <br />
                  Ph: {detailOrder.address.Phone}
                </p>
              ) : (
                <p className="text-xs text-slate-400">N/A</p>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase text-slate-400">Items Ordered</p>
              {detailOrder.orderedItems?.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-2xl border border-slate-100 px-3 py-2 dark:border-white/5"
                >
                  <div>
                    <p className="font-semibold">{item.product?.productname || 'Product'}</p>
                    <p className="text-xs text-slate-400">
                      Qty: {item.quantity} • Seller:{' '}
                      {item.product?.userId ? item.product.userId.firstname : 'Admin'}
                    </p>
                  </div>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    ₹{Math.round((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
