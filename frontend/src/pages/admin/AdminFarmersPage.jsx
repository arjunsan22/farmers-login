import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit2,
  Eye,
  FileText,
  IndianRupee,
  Plus,
  Sprout,
  Trash2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../../lib/api';
import { resolveMediaUrl } from '../../lib/media';
import { Modal } from '../../components/ui/Modal';

export const AdminFarmersPage = () => {
  const [farmers, setFarmers] = useState([]);
  const [charts, setCharts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('farmers');
  const [processingId, setProcessingId] = useState(null);

  const [selectedFarmer, setSelectedFarmer] = useState(null);

  const [chartModalOpen, setChartModalOpen] = useState(false);
  const [editingChart, setEditingChart] = useState(null);
  const [chartForm, setChartForm] = useState({ category: '', product: '', minPrice: '' });
  const [savingChart, setSavingChart] = useState(false);
  const [deleteChartTarget, setDeleteChartTarget] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/farmers');
      setFarmers(data.farmers || []);
      setCharts(data.charts || []);
      setCategories(data.categories || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleApproveFarmer = async (farmer) => {
    setProcessingId(farmer._id);
    try {
      const { data } = await api.patch(`/admin/farmers/${farmer._id}/approve`);
      toast.success(data.message);
      setFarmers((prev) =>
        prev.map((f) => (f._id === farmer._id ? { ...f, isVerified: true } : f))
      );
      if (selectedFarmer?._id === farmer._id) {
        setSelectedFarmer((prev) => ({ ...prev, isVerified: true }));
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectFarmer = async (farmer) => {
    setProcessingId(farmer._id);
    try {
      const { data } = await api.patch(`/admin/farmers/${farmer._id}/reject`);
      toast.success(data.message);
      setFarmers((prev) =>
        prev.map((f) => (f._id === farmer._id ? { ...f, isVerified: false } : f))
      );
      if (selectedFarmer?._id === farmer._id) {
        setSelectedFarmer((prev) => ({ ...prev, isVerified: false }));
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  };

  const openAddChartModal = () => {
    setEditingChart(null);
    setChartForm({
      category: categories[0]?.name || '',
      product: '',
      minPrice: '',
    });
    setChartModalOpen(true);
  };

  const openEditChartModal = (chart) => {
    setEditingChart(chart);
    setChartForm({
      category: chart.category || '',
      product: chart.product || '',
      minPrice: String(chart.minPrice ?? ''),
    });
    setChartModalOpen(true);
  };

  const handleSaveChart = async (e) => {
    e.preventDefault();
    setSavingChart(true);
    try {
      const payload = {
        category: chartForm.category.trim(),
        product: chartForm.product.trim(),
        minPrice: Number(chartForm.minPrice),
      };
      if (editingChart) {
        const { data } = await api.put(`/admin/price-chart/${editingChart._id}`, payload);
        toast.success(data.message);
      } else {
        const { data } = await api.post('/admin/price-chart', payload);
        toast.success(data.message);
      }
      setChartModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingChart(false);
    }
  };

  const handleDeleteChart = async () => {
    if (!deleteChartTarget) return;
    try {
      const { data } = await api.delete(`/admin/price-chart/${deleteChartTarget._id}`);
      toast.success(data.message);
      setCharts((prev) => prev.filter((c) => c._id !== deleteChartTarget._id));
      setDeleteChartTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const certUrl = selectedFarmer?.certificate
    ? resolveMediaUrl(selectedFarmer.certificate, 'certificates', '')
    : '';
  const isPdfCert = certUrl.toLowerCase().includes('.pdf');

  const pendingCount = farmers.filter((f) => !f.isVerified).length;

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Farmers & Price Chart
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Verify farmer certificate applications and manage minimum farm price charts.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setActiveTab('farmers')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === 'farmers'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Sprout className="h-4 w-4" />
            Applications ({farmers.length})
            {pendingCount > 0 && (
              <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[11px] font-bold text-slate-950">
                {pendingCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('charts')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === 'charts'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <IndianRupee className="h-4 w-4" />
            Price Charts ({charts.length})
          </button>
        </div>
      </div>

      {activeTab === 'farmers' ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Farmer & Farm</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Certificate</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                      Loading farmer applications...
                    </td>
                  </tr>
                ) : farmers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                      No farmer applications submitted yet.
                    </td>
                  </tr>
                ) : (
                  farmers.map((farmer) => (
                    <tr
                      key={farmer._id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {farmer.firstname} {farmer.lastname}
                        </p>
                        <p className="text-xs text-emerald-600 dark:text-emerald-400">
                          {farmer.farmName || 'Unnamed Farm'}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-slate-700 dark:text-slate-200">{farmer.email}</p>
                        <p className="text-xs text-slate-500">{farmer.phone || '—'}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-slate-700 dark:text-slate-200">
                          {farmer.district || '—'}
                        </p>
                        <p className="line-clamp-1 max-w-[200px] text-xs text-slate-500">
                          {farmer.farmLocation || farmer.address || '—'}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        {farmer.certificate ? (
                          <button
                            type="button"
                            onClick={() => setSelectedFarmer(farmer)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View Doc
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Not uploaded</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {farmer.isVerified ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            Pending Review
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {!farmer.isVerified ? (
                            <button
                              type="button"
                              disabled={processingId === farmer._id}
                              onClick={() => handleApproveFarmer(farmer)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={processingId === farmer._id}
                              onClick={() => handleRejectFarmer(farmer)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Revoke
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={openAddChartModal}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Add Price Chart Entry
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/70 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-5 py-3.5">Minimum Base Price</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {charts.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-12 text-center text-slate-500">
                        No price chart entries configured yet.
                      </td>
                    </tr>
                  ) : (
                    charts.map((chart) => (
                      <tr
                        key={chart._id}
                        className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                      >
                        <td className="px-5 py-3.5 font-medium text-slate-700 dark:text-slate-200">
                          {chart.category}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                          {chart.product}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-emerald-600 dark:text-emerald-400">
                          ₹{Number(chart.minPrice || 0).toFixed(2)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditChartModal(chart)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                              title="Edit"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteChartTarget(chart)}
                              className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Farmer Details & Certificate Modal */}
      <Modal
        isOpen={Boolean(selectedFarmer)}
        onClose={() => setSelectedFarmer(null)}
        title="Farmer Application Details"
        maxWidth="max-w-2xl"
      >
        {selectedFarmer && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/50 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Applicant</p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {selectedFarmer.firstname} {selectedFarmer.lastname}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Farm Name</p>
                <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {selectedFarmer.farmName || '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">District & Location</p>
                <p className="text-slate-800 dark:text-slate-200">
                  {[selectedFarmer.farmLocation, selectedFarmer.district].filter(Boolean).join(', ') || '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Contact</p>
                <p className="text-slate-800 dark:text-slate-200">
                  {selectedFarmer.email} · {selectedFarmer.phone || '—'}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Verification Certificate
              </p>
              {certUrl ? (
                isPdfCert ? (
                  <div className="space-y-3">
                    <iframe
                      title="Farmer Certificate PDF"
                      src={certUrl}
                      className="h-72 w-full rounded-xl border border-slate-200 dark:border-slate-700"
                    />
                    <a
                      href={certUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      <FileText className="h-4 w-4" />
                      Open Certificate in New Tab
                    </a>
                  </div>
                ) : (
                  <img
                    src={certUrl}
                    alt="Farmer certificate"
                    className="max-h-80 w-full rounded-xl border border-slate-200 object-contain dark:border-slate-700"
                  />
                )
              ) : (
                <p className="text-sm text-slate-500">No certificate document uploaded.</p>
              )}
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              {selectedFarmer.isVerified ? (
                <button
                  type="button"
                  disabled={processingId === selectedFarmer._id}
                  onClick={() => handleRejectFarmer(selectedFarmer)}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4" />
                  Revoke Verification
                </button>
              ) : (
                <button
                  type="button"
                  disabled={processingId === selectedFarmer._id}
                  onClick={() => handleApproveFarmer(selectedFarmer)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve Farmer
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Price Chart Modal */}
      <Modal
        isOpen={chartModalOpen}
        onClose={() => setChartModalOpen(false)}
        title={editingChart ? 'Edit Price Chart Entry' : 'Add Price Chart Entry'}
      >
        <form onSubmit={handleSaveChart} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Category
            </label>
            <input
              type="text"
              required
              list="admin-price-chart-categories"
              value={chartForm.category}
              onChange={(e) => setChartForm((p) => ({ ...p, category: e.target.value }))}
              placeholder="e.g., Vegetables"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <datalist id="admin-price-chart-categories">
              {categories.map((c) => (
                <option key={c._id} value={c.name} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Product Name
            </label>
            <input
              type="text"
              required
              value={chartForm.product}
              onChange={(e) => setChartForm((p) => ({ ...p, product: e.target.value }))}
              placeholder="e.g., Organic Tomatoes"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Minimum Farmer Price (₹)
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              required
              value={chartForm.minPrice}
              onChange={(e) => setChartForm((p) => ({ ...p, minPrice: e.target.value }))}
              placeholder="40"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setChartModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingChart}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {savingChart ? 'Saving...' : editingChart ? 'Save Changes' : 'Add Entry'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Price Chart Confirmation */}
      <Modal
        isOpen={Boolean(deleteChartTarget)}
        onClose={() => setDeleteChartTarget(null)}
        title="Delete Price Chart Entry"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Delete minimum price entry for{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {deleteChartTarget?.product}
            </span>
            ?
          </p>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setDeleteChartTarget(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteChart}
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
