import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  IndianRupee,
  Save,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../../lib/api';
import { resolveProductImage } from '../../lib/media';
import { Modal } from '../../components/ui/Modal';

export const AdminProductApprovalsPage = () => {
  const [activeTab, setActiveTab] = useState('pending');
  const [dataSet, setDataSet] = useState({
    pendingProducts: [],
    approvedProducts: [],
    rejectedProducts: [],
  });
  const [priceDrafts, setPriceDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectMessage, setRejectMessage] = useState('');

  const loadApprovals = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/product-approvals');
      const next = {
        pendingProducts: data.pendingProducts || [],
        approvedProducts: data.approvedProducts || [],
        rejectedProducts: data.rejectedProducts || [],
      };
      setDataSet(next);

      const drafts = {};
      [...next.pendingProducts, ...next.approvedProducts, ...next.rejectedProducts].forEach((p) => {
        const base = p.usersPrice ?? p.salePrice ?? 0;
        drafts[p._id] = String(p.adminPrice ?? base);
      });
      setPriceDrafts(drafts);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApprovals();
  }, [loadApprovals]);

  const handleApprove = async (product) => {
    const adminPrice = Number(priceDrafts[product._id]);
    const farmerBase = product.usersPrice ?? product.salePrice ?? 0;
    if (Number.isNaN(adminPrice) || adminPrice < farmerBase) {
      toast.error(`Selling price cannot be less than farmer base price (₹${farmerBase})`);
      return;
    }

    setProcessingId(product._id);
    try {
      const { data } = await api.patch(`/admin/product-approvals/${product._id}/approve`, {
        adminPrice,
      });
      toast.success(data.message);
      loadApprovals();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  };

  const handleUpdatePrice = async (product) => {
    const adminPrice = Number(priceDrafts[product._id]);
    const farmerBase = product.usersPrice ?? product.salePrice ?? 0;
    if (Number.isNaN(adminPrice) || adminPrice < farmerBase) {
      toast.error(`Selling price cannot be less than farmer base price (₹${farmerBase})`);
      return;
    }

    setProcessingId(product._id);
    try {
      const { data } = await api.patch(`/admin/product-approvals/${product._id}/price`, {
        adminPrice,
      });
      toast.success(data.message);
      loadApprovals();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setProcessingId(rejectTarget._id);
    try {
      const { data } = await api.patch(
        `/admin/product-approvals/${rejectTarget._id}/reject`,
        { message: rejectMessage.trim() }
      );
      toast.success(data.message);
      setRejectTarget(null);
      setRejectMessage('');
      loadApprovals();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  };

  const currentList =
    activeTab === 'pending'
      ? dataSet.pendingProducts
      : activeTab === 'approved'
      ? dataSet.approvedProducts
      : dataSet.rejectedProducts;

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Farmer Product Approvals
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Review farmer listings, configure selling prices & commissions, and publish to store.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setActiveTab('pending')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
              activeTab === 'pending'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Clock className="h-4 w-4" />
            Pending ({dataSet.pendingProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('approved')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
              activeTab === 'approved'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            Approved ({dataSet.approvedProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rejected')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
              activeTab === 'rejected'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <XCircle className="h-4 w-4" />
            Rejected ({dataSet.rejectedProducts.length})
          </button>
        </div>
      </div>

      {/* Product Cards */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          Loading farmer products...
        </div>
      ) : currentList.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          No {activeTab} farmer products right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {currentList.map((product) => {
            const farmerBase = Number(product.usersPrice ?? product.salePrice ?? 0);
            const draftNum = Number(priceDrafts[product._id] ?? farmerBase);
            const margin = Number.isNaN(draftNum) ? 0 : draftNum - farmerBase;

            return (
              <div
                key={product._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex gap-4">
                  <img
                    src={resolveProductImage(product.productImage?.[0])}
                    alt={product.productname}
                    className="h-24 w-24 shrink-0 rounded-xl border border-slate-200 object-cover dark:border-slate-700"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">
                        {product.productname}
                      </h3>
                      <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {product.category?.name || 'Uncategorized'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      By{' '}
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        {product.userId?.farmName ||
                          `${product.userId?.firstname || ''} ${product.userId?.lastname || ''}`.trim() ||
                          'Farmer'}
                      </span>
                      {product.userId?.district ? ` · ${product.userId.district}` : ''}
                    </p>
                    <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                      {product.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        Stock: {product.quantity} {product.unit}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Farmer Price: ₹{farmerBase.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {activeTab === 'rejected' && product.adminApproval?.message && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>Rejection reason: {product.adminApproval.message}</span>
                  </div>
                )}

                {/* Pricing & Actions Footer */}
                <div className="flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Store Selling Price (₹)
                      </label>
                      <div className="relative w-36">
                        <IndianRupee className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                          type="number"
                          min={farmerBase}
                          step="0.01"
                          value={priceDrafts[product._id] ?? ''}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [product._id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-7 pr-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                    </div>
                    <div className="pt-4 text-xs">
                      <span className="text-slate-500">Commission: </span>
                      <span
                        className={`font-bold ${
                          margin < 0
                            ? 'text-rose-600'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        ₹{margin.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {activeTab === 'approved' ? (
                      <>
                        <button
                          type="button"
                          disabled={processingId === product._id}
                          onClick={() => handleUpdatePrice(product)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <Save className="h-3.5 w-3.5" />
                          Update Price
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectTarget(product);
                            setRejectMessage('');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </>
                    ) : (
                      <>
                        {activeTab === 'pending' && (
                          <button
                            type="button"
                            onClick={() => {
                              setRejectTarget(product);
                              setRejectMessage('');
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={processingId === product._id}
                          onClick={() => handleApprove(product)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {activeTab === 'rejected' ? 'Re-Approve' : 'Approve & Publish'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reject Reason Modal */}
      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject "${rejectTarget?.productname || ''}"`}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Feedback for Farmer (required)
            </label>
            <textarea
              rows={3}
              required
              minLength={3}
              value={rejectMessage}
              onChange={(e) => setRejectMessage(e.target.value)}
              placeholder="Explain why this listing was rejected (e.g., unclear photos, pricing mismatch)..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={processingId === rejectTarget?._id}
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
