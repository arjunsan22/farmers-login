import { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, FolderTree, Percent, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../../lib/api';
import { Modal } from '../../components/ui/Modal';

export const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [savingCat, setSavingCat] = useState(false);

  const [offerCat, setOfferCat] = useState(null);
  const [offerPct, setOfferPct] = useState('');
  const [savingOffer, setSavingOffer] = useState(false);

  const loadCategories = useCallback(async (pageNum = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/categories?page=${pageNum}&limit=10`);
      setCategories(data.categories || []);
      setPage(data.currentPage || 1);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories(1);
  }, [loadCategories]);

  const openAddModal = () => {
    setEditingCat(null);
    setCatForm({ name: '', description: '' });
    setCatModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCat(cat);
    setCatForm({ name: cat.name, description: cat.description || '' });
    setCatModalOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      if (editingCat) {
        const { data } = await api.put(`/admin/categories/${editingCat._id}`, catForm);
        toast.success(data.message);
      } else {
        const { data } = await api.post('/admin/categories', catForm);
        toast.success(data.message);
      }
      setCatModalOpen(false);
      loadCategories(page);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingCat(false);
    }
  };

  const handleToggleList = async (cat) => {
    try {
      const { data } = await api.patch(`/admin/categories/${cat._id}/toggle-list`);
      toast.success(data.message);
      loadCategories(page);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleApplyOffer = async (e) => {
    e.preventDefault();
    if (!offerCat) return;
    setSavingOffer(true);
    try {
      const { data } = await api.post(`/admin/categories/${offerCat._id}/offer`, {
        percentage: Number(offerPct),
      });
      toast.success(data.message);
      setOfferCat(null);
      setOfferPct('');
      loadCategories(page);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingOffer(false);
    }
  };

  const handleRemoveOffer = async (cat) => {
    try {
      const { data } = await api.delete(`/admin/categories/${cat._id}/offer`);
      toast.success(data.message);
      loadCategories(page);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Store Taxonomy
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold">Category & Offer Control</h1>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.35)] transition hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 shadow-sm dark:border-emerald-500/15 dark:bg-[#0a1810]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-400 dark:border-emerald-500/15">
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Offer</th>
                <th className="px-5 py-3.5">Visibility</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-400">
                    Loading categories...
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-400">
                    <FolderTree className="mx-auto mb-2 h-6 w-6 opacity-50" />
                    No categories found.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr
                    key={cat._id}
                    className="border-b border-slate-100 last:border-0 dark:border-white/5"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-bold">{cat.name}</p>
                      <p className="line-clamp-1 text-xs text-slate-400">{cat.description}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      {cat.categoryOffer > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-0.5 text-xs font-extrabold text-amber-700 dark:text-amber-300">
                          {cat.categoryOffer}% OFF
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">None</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                          cat.isListed
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-400'
                        }`}
                      >
                        {cat.isListed ? 'Listed' : 'Unlisted'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        {cat.categoryOffer > 0 ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveOffer(cat)}
                            className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-600 hover:bg-rose-500 hover:text-white dark:text-rose-400"
                          >
                            <Trash2 className="h-3 w-3" /> Remove Offer
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setOfferCat(cat);
                              setOfferPct('');
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-700 hover:bg-amber-500 hover:text-slate-950 dark:text-amber-300"
                          >
                            <Percent className="h-3 w-3" /> Add Offer
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleList(cat)}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-bold hover:border-emerald-400 dark:border-white/15"
                        >
                          {cat.isListed ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          {cat.isListed ? 'Unlist' : 'List'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(cat)}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-500 hover:text-slate-950 dark:text-emerald-300"
                        >
                          <Edit2 className="h-3 w-3" /> Edit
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

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => loadCategories(page - 1)}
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
            onClick={() => loadCategories(page + 1)}
            className="rounded-full border border-slate-200 px-4 py-1.5 text-xs font-bold disabled:opacity-40 dark:border-emerald-500/20"
          >
            Next
          </button>
        </div>
      )}

      {/* Add/Edit Category Modal */}
      <Modal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCat ? 'Edit Category' : 'Add New Category'}
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Name</label>
            <input
              type="text"
              required
              value={catForm.name}
              onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-emerald-500/25 dark:bg-[#07120c]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={catForm.description}
              onChange={(e) => setCatForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-emerald-500/25 dark:bg-[#07120c]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCatModalOpen(false)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold dark:border-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingCat}
              className="rounded-full bg-emerald-500 px-5 py-2 text-xs font-extrabold text-slate-950"
            >
              {savingCat ? 'Saving...' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Category Offer Modal */}
      <Modal
        isOpen={Boolean(offerCat)}
        onClose={() => setOfferCat(null)}
        title={`Apply Offer — ${offerCat?.name}`}
      >
        <form onSubmit={handleApplyOffer} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
              Discount Percentage (1–90%)
            </label>
            <input
              type="number"
              min="1"
              max="90"
              required
              value={offerPct}
              onChange={(e) => setOfferPct(e.target.value)}
              placeholder="e.g. 20"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-emerald-500/25 dark:bg-[#07120c]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOfferCat(null)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold dark:border-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingOffer}
              className="rounded-full bg-emerald-500 px-5 py-2 text-xs font-extrabold text-slate-950"
            >
              {savingOffer ? 'Applying...' : 'Apply Offer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
