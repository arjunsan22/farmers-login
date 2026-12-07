import { useCallback, useEffect, useState } from 'react';
import { Ban, CheckCircle2, Edit2, Package, Percent, Plus, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../../lib/api';
import { resolveProductImage } from '../../lib/media';
import { Modal } from '../../components/ui/Modal';
import { MultiImageCropUploader } from '../../components/ui/MultiImageCropUploader';

const EMPTY_FORM = {
  productName: '',
  description: '',
  tag: '',
  category: '',
  regularPrice: '',
  salePrice: '',
  quantity: '',
  unit: 'kg',
  unitStep: '1',
};

export const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const [offerProduct, setOfferProduct] = useState(null);
  const [offerPct, setOfferPct] = useState('');

  const loadProducts = useCallback(async (pageNum = 1, q = search, o = ownerFilter) => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/admin/products?page=${pageNum}&limit=10&search=${encodeURIComponent(q)}&owner=${o}`
      );
      setProducts(data.products || []);
      setCategories(data.categories || []);
      setPage(data.currentPage || 1);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [ownerFilter, search]);

  useEffect(() => {
    loadProducts(1, search, ownerFilter);
  }, [ownerFilter]);

  const openAdd = () => {
    setEditingProduct(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setSelectedFiles([]);
    setFormOpen(true);
  };

  const openEdit = (p) => {
    setEditingProduct(p);
    setForm({
      productName: p.productname,
      description: p.description || '',
      tag: p.tag || '',
      category: p.category?._id || '',
      regularPrice: p.mainPrice,
      salePrice: p.salePrice,
      quantity: p.quantity,
      unit: p.unit || 'kg',
      unitStep: p.unitStep || 1,
    });
    setSelectedFiles([]);
    setFormOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct && selectedFiles.length === 0) {
      toast.error('Please upload at least 1 product image');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      selectedFiles.forEach((file) => fd.append('images', file));

      if (editingProduct) {
        const { data } = await api.put(`/admin/products/${editingProduct._id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(data.message);
      } else {
        const { data } = await api.post('/admin/products', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(data.message);
      }
      setFormOpen(false);
      loadProducts(page, search, ownerFilter);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExistingImage = async (productId, imageUrl) => {
    try {
      const { data } = await api.delete(`/admin/products/${productId}/image`, {
        data: { imageUrl },
      });
      setEditingProduct(data.product);
      toast.success('Image removed');
      loadProducts(page, search, ownerFilter);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleToggleBlock = async (p) => {
    try {
      const { data } = await api.patch(`/admin/products/${p._id}/toggle-block`);
      toast.success(data.message);
      loadProducts(page, search, ownerFilter);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleApplyOffer = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/admin/products/${offerProduct._id}/offer`, {
        percentage: Number(offerPct),
      });
      toast.success(data.message);
      setOfferProduct(null);
      setOfferPct('');
      loadProducts(page, search, ownerFilter);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRemoveOffer = async (p) => {
    try {
      const { data } = await api.delete(`/admin/products/${p._id}/offer`);
      toast.success(data.message);
      loadProducts(page, search, ownerFilter);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Inventory Catalog
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold">Products Management</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadProducts(1, search, ownerFilter);
            }}
            className="flex items-center gap-2"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="rounded-full border border-slate-200 bg-white py-2 pl-10 pr-4 text-xs outline-none focus:border-emerald-500 dark:border-emerald-500/25 dark:bg-[#0a1810]"
              />
            </div>
            <button
              type="submit"
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold dark:border-emerald-500/25"
            >
              Find
            </button>
          </form>

          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.35)] transition hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" /> Add Product
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        {[
          { key: 'all', label: 'All Products' },
          { key: 'admin', label: 'Admin Store' },
          { key: 'farmer', label: 'Farmer Harvests' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setOwnerFilter(t.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              ownerFilter === t.key
                ? 'bg-emerald-500 text-slate-950'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-emerald-500/20 dark:bg-white/5 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 shadow-sm dark:border-emerald-500/15 dark:bg-[#0a1810]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-400 dark:border-emerald-500/15">
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                    <Package className="mx-auto mb-2 h-6 w-6 opacity-50" />
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr
                    key={p._id}
                    className="border-b border-slate-100 last:border-0 dark:border-white/5"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveProductImage(p.productImage)}
                          alt={p.productname}
                          className="h-11 w-11 rounded-xl object-cover"
                        />
                        <div>
                          <p className="font-bold">{p.productname}</p>
                          <p className="text-xs text-slate-400">
                            {p.userId ? `Farmer: ${p.userId.firstname}` : 'Admin Catalog'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold">
                      {p.category?.name || 'Uncategorized'}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-emerald-600 dark:text-emerald-400">
                        ₹{p.salePrice} / {p.unit}
                      </p>
                      {p.mainPrice > p.salePrice && (
                        <p className="text-[11px] text-slate-400 line-through">₹{p.mainPrice}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold">
                      {p.quantity} {p.unit}
                    </td>
                    <td className="px-5 py-3.5">
                      {p.isblocked ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-600 dark:text-rose-400">
                          <Ban className="h-3 w-3" /> Blocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" /> Active
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        {p.productOffer > 0 ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveOffer(p)}
                            className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-600 dark:text-rose-400"
                          >
                            <Trash2 className="h-3 w-3" /> {p.productOffer}% OFF
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setOfferProduct(p);
                              setOfferPct('');
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300"
                          >
                            <Percent className="h-3 w-3" /> Offer
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleBlock(p)}
                          className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-bold dark:border-white/15"
                        >
                          {p.isblocked ? 'Unblock' : 'Block'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300"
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
            onClick={() => loadProducts(page - 1)}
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
            onClick={() => loadProducts(page + 1)}
            className="rounded-full border border-slate-200 px-4 py-1.5 text-xs font-bold disabled:opacity-40 dark:border-emerald-500/20"
          >
            Next
          </button>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingProduct ? `Edit — ${editingProduct.productname}` : 'Add New Product'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveProduct} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Product Name
              </label>
              <input
                type="text"
                required
                value={form.productName}
                onChange={(e) => setForm((p) => ({ ...p, productName: e.target.value }))}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-emerald-500/25 dark:bg-[#07120c]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Category
              </label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-emerald-500/25 dark:bg-[#07120c]"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Regular Price (₹)
              </label>
              <input
                type="number"
                required
                min="1"
                value={form.regularPrice}
                onChange={(e) => setForm((p) => ({ ...p, regularPrice: e.target.value }))}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-emerald-500/25 dark:bg-[#07120c]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Sale Price (₹)
              </label>
              <input
                type="number"
                required
                min="1"
                value={form.salePrice}
                onChange={(e) => setForm((p) => ({ ...p, salePrice: e.target.value }))}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-emerald-500/25 dark:bg-[#07120c]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Quantity
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.1"
                value={form.quantity}
                onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-emerald-500/25 dark:bg-[#07120c]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Unit</label>
                <select
                  value={form.unit}
                  onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-emerald-500/25 dark:bg-[#07120c]"
                >
                  {['kg', 'g', 'litre', 'ml', 'piece'].map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                  Min Step
                </label>
                <input
                  type="number"
                  required
                  min="0.1"
                  step="0.1"
                  value={form.unitStep}
                  onChange={(e) => setForm((p) => ({ ...p, unitStep: e.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-emerald-500/25 dark:bg-[#07120c]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
              Tag (optional)
            </label>
            <input
              type="text"
              value={form.tag}
              onChange={(e) => setForm((p) => ({ ...p, tag: e.target.value }))}
              placeholder="e.g. Organic, Fresh Harvest"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-emerald-500/25 dark:bg-[#07120c]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-emerald-500/25 dark:bg-[#07120c]"
            />
          </div>

          {editingProduct?.productImage?.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-bold uppercase text-slate-500">Existing Images</p>
              <div className="flex flex-wrap gap-3">
                {editingProduct.productImage.map((img) => (
                  <div key={img} className="relative">
                    <img
                      src={resolveProductImage([img])}
                      alt="Product"
                      className="h-16 w-16 rounded-xl object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteExistingImage(editingProduct._id, img)}
                      className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white shadow"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <MultiImageCropUploader
            files={selectedFiles}
            onChange={setSelectedFiles}
            maxImages={4}
            existingCount={editingProduct?.productImage?.length || 0}
            label={editingProduct ? 'Add More Product Images' : 'Upload Product Images (1–4)'}
          />

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold dark:border-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-emerald-500 px-5 py-2 text-xs font-extrabold text-slate-950"
            >
              {saving ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Product Offer Modal */}
      <Modal
        isOpen={Boolean(offerProduct)}
        onClose={() => setOfferProduct(null)}
        title={`Add Offer — ${offerProduct?.productname}`}
      >
        <form onSubmit={handleApplyOffer} className="space-y-4">
          <input
            type="number"
            min="1"
            max="90"
            required
            value={offerPct}
            onChange={(e) => setOfferPct(e.target.value)}
            placeholder="Discount % (1-90)"
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm dark:border-emerald-500/25 dark:bg-[#07120c]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOfferProduct(null)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold dark:border-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-emerald-500 px-5 py-2 text-xs font-extrabold text-slate-950"
            >
              Apply Product Offer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
