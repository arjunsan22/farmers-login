import { useCallback, useEffect, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Edit3,
  ListOrdered,
  PackagePlus,
  Search,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { resolveProductImage } from '../lib/media';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/ui/Modal';
import { MultiImageCropUploader } from '../components/ui/MultiImageCropUploader';

const UNITS = ['kg', 'g', 'litre', 'ml', 'piece'];
const UNIT_STEPS = ['0.2', '0.5', '1', '2'];

const FARMER_STATUS_OPTIONS = {
  pending: ['processing', 'shipping'],
  processing: ['shipping', 'delivered'],
  shipping: ['delivered'],
  delivered: ['return request'],
  'return request': ['returned'],
  returned: [],
  cancelled: [],
  payment_pending: [],
};

export const FarmerPortalPage = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('products'); // products | add | orders
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [priceChart, setPriceChart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [priceChartOpen, setPriceChartOpen] = useState(false);

  // Add Product form
  const [addForm, setAddForm] = useState({
    productName: '',
    description: '',
    tag: '',
    category: '',
    regularPrice: '',
    salePrice: '',
    quantity: '',
    unit: 'kg',
    unitStep: '1',
  });
  const [addImages, setAddImages] = useState([]);
  const [submittingAdd, setSubmittingAdd] = useState(false);

  // Edit Product modal
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  const loadProductsData = useCallback(async () => {
    try {
      const { data } = await api.get('/farmer/products');
      setProducts(data.products || []);
      setCategories(data.categories || []);
      setPriceChart(data.priceChart || []);
      if (data.categories?.length > 0 && !addForm.category) {
        setAddForm((f) => ({ ...f, category: data.categories[0]._id }));
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load farmer products'));
    } finally {
      setLoading(false);
    }
  }, [addForm.category]);

  const loadOrders = useCallback(async (search = orderSearch) => {
    try {
      const { data } = await api.get('/farmer/orders', { params: { search } });
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load farmer orders'));
    }
  }, [orderSearch]);

  useEffect(() => {
    loadProductsData();
    loadOrders('');
  }, []);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (addImages.length === 0) {
      toast.error('Please upload at least 1 product image');
      return;
    }

    setSubmittingAdd(true);
    try {
      const fd = new FormData();
      Object.entries(addForm).forEach(([k, v]) => fd.append(k, v));
      addImages.forEach((file) => fd.append('productImage', file));

      const { data } = await api.post('/farmer/products', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(data.message);
      setAddForm((f) => ({
        ...f,
        productName: '',
        description: '',
        tag: '',
        regularPrice: '',
        salePrice: '',
        quantity: '',
      }));
      setAddImages([]);
      await loadProductsData();
      setTab('products');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to submit product'));
    } finally {
      setSubmittingAdd(false);
    }
  };

  const openEditModal = (product) => {
    setEditTarget(product);
    setEditForm({
      productName: product.productname,
      description: product.description || '',
      tag: product.tag || '',
      category: product.category?._id || product.category || '',
      quantity: String(product.quantity),
      unit: product.unit || 'kg',
      unitStep: String(product.unitStep || 1),
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    setSavingEdit(true);
    try {
      await api.put(`/farmer/products/${editTarget._id}`, editForm);
      toast.success('Product updated!');
      setEditTarget(null);
      loadProductsData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update product'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleBlock = async (productId) => {
    try {
      const { data } = await api.patch(`/farmer/products/${productId}/toggle-block`);
      toast.success(data.message);
      loadProductsData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update status'));
    }
  };

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    if (!nextStatus) return;
    try {
      const { data } = await api.patch(`/farmer/orders/${orderId}/status`, { Status: nextStatus });
      toast.success(data.message);
      loadOrders(orderSearch);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update order status'));
    }
  };

  if (!user?.isVerified) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <Sprout className="mx-auto mb-3 h-12 w-12 text-emerald-600" />
        <h1 className="font-display text-2xl font-extrabold">Farmer Verification Required</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Your farmer account is not verified yet. Apply or check your verification status in your Profile.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Farmer Seller Portal
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage your farm produce, track approval status, and fulfill buyer orders
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPriceChartOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300"
        >
          <TrendingUp className="h-4 w-4" /> View Max Price Chart
        </button>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'products', label: `My Products (${products.length})`, icon: Sprout },
          { id: 'add', label: 'Add New Product', icon: PackagePlus },
          { id: 'orders', label: `Farmer Orders (${orders.length})`, icon: ListOrdered },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                active
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 dark:border-emerald-800/60 dark:bg-[#0f1b14] dark:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" /> {item.label}
            </button>
          );
        })}
      </div>

      {/* My Products */}
      {tab === 'products' && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            [1, 2, 3].map((i) => (
              <div key={i} className="h-64 animate-pulse rounded-3xl bg-slate-200 dark:bg-emerald-950/40" />
            ))
          ) : products.length === 0 ? (
            <div className="col-span-full rounded-3xl border border-dashed border-slate-300 p-14 text-center">
              <p className="font-display text-lg font-bold">No products listed yet</p>
              <button
                type="button"
                onClick={() => setTab('add')}
                className="mt-4 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white"
              >
                Add Your First Product
              </button>
            </div>
          ) : (
            products.map((p) => {
              const status = p.adminApproval?.status || 'pending';
              return (
                <div
                  key={p._id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]"
                >
                  <img
                    src={resolveProductImage(p.productImage)}
                    alt={p.productname}
                    className="h-44 w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : status === 'rejected'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {status}
                      </span>
                      <span className="text-xs text-slate-500">{p.category?.name}</span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold">{p.productname}</h3>
                    <p className="mt-1 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                      ₹{p.salePrice} / {p.unit} &bull; Stock: {p.quantity} {p.unit}
                    </p>
                    {status === 'rejected' && p.adminApproval?.message && (
                      <p className="mt-1.5 text-xs text-rose-500">
                        Reason: {p.adminApproval.message}
                      </p>
                    )}

                    <div className="mt-auto flex gap-2 pt-4">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 py-2 text-xs font-bold hover:bg-slate-50 dark:border-emerald-800"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleBlock(p._id)}
                        className={`flex flex-1 items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold ${
                          p.isblocked
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {p.isblocked ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Unblock
                          </>
                        ) : (
                          <>
                            <Ban className="h-3.5 w-3.5" /> Block
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Add Product */}
      {tab === 'add' && (
        <form
          onSubmit={handleAddProduct}
          className="max-w-3xl space-y-4 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-emerald-800/40 dark:bg-[#0f1b14]"
        >
          <h2 className="font-display text-xl font-bold">Submit Product for Admin Approval</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Product Name"
              value={addForm.productName}
              onChange={(e) => setAddForm((f) => ({ ...f, productName: e.target.value }))}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            />
            <select
              value={addForm.category}
              onChange={(e) => setAddForm((f) => ({ ...f, category: e.target.value }))}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={3}
            required
            placeholder="Product description..."
            value={addForm.description}
            onChange={(e) => setAddForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <input
              type="number"
              required
              min="1"
              placeholder="Regular Price (₹)"
              value={addForm.regularPrice}
              onChange={(e) => setAddForm((f) => ({ ...f, regularPrice: e.target.value }))}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            />
            <input
              type="number"
              required
              min="1"
              placeholder="Your Sale Price (₹)"
              value={addForm.salePrice}
              onChange={(e) => setAddForm((f) => ({ ...f, salePrice: e.target.value }))}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            />
            <input
              type="number"
              required
              min="0"
              step="0.1"
              placeholder="Stock Quantity"
              value={addForm.quantity}
              onChange={(e) => setAddForm((f) => ({ ...f, quantity: e.target.value }))}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <select
              value={addForm.unit}
              onChange={(e) => setAddForm((f) => ({ ...f, unit: e.target.value }))}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  Unit: {u}
                </option>
              ))}
            </select>
            <select
              value={addForm.unitStep}
              onChange={(e) => setAddForm((f) => ({ ...f, unitStep: e.target.value }))}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            >
              {UNIT_STEPS.map((s) => (
                <option key={s} value={s}>
                  Step Size: {s}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Tags (e.g. organic, fresh)"
              value={addForm.tag}
              onChange={(e) => setAddForm((f) => ({ ...f, tag: e.target.value }))}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
            />
          </div>

          <MultiImageCropUploader
            files={addImages}
            onChange={setAddImages}
            maxImages={4}
            label="Product Images (1–4 Photos, with Preview & Crop)"
          />

          <button
            type="submit"
            disabled={submittingAdd}
            className="rounded-2xl bg-emerald-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 hover:bg-emerald-700 disabled:opacity-60"
          >
            {submittingAdd ? 'Submitting...' : 'Submit Product'}
          </button>
        </form>
      )}

      {/* Farmer Orders */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadOrders(orderSearch);
            }}
            className="flex max-w-md gap-2"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order ID or buyer name..."
                className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none dark:border-emerald-800/60 dark:bg-[#0f1b14]"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-emerald-600 px-5 text-xs font-bold text-white"
            >
              Search
            </button>
          </form>

          {orders.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500">
              No orders found for your products.
            </p>
          ) : (
            orders.map((order) => {
              const nextOptions = FARMER_STATUS_OPTIONS[order.Status] || [];
              return (
                <div
                  key={order._id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-emerald-900/50">
                    <div>
                      <p className="font-mono text-sm font-bold">
                        Order #{order.orderId.slice(-8).toUpperCase()}
                      </p>
                      <p className="text-xs text-slate-500">
                        Buyer: {order.userId?.firstname} {order.userId?.lastname} &bull;{' '}
                        {new Date(order.createdOn).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {order.Status}
                      </span>
                      {nextOptions.length > 0 && (
                        <select
                          defaultValue=""
                          onChange={(e) => handleOrderStatusChange(order._id, e.target.value)}
                          className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold outline-none dark:border-emerald-800 dark:bg-[#09120d]"
                        >
                          <option value="" disabled>
                            Update Status...
                          </option>
                          {nextOptions.map((st) => (
                            <option key={st} value={st}>
                              Mark as {st}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-sm">
                    {order.orderedItems.map((item, i) => (
                      <div key={i} className="flex justify-between">
                        <span>
                          {item.product?.productname} &times; {item.quantity} {item.unit || ''}
                        </span>
                        <span className="font-bold">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Edit Product Modal */}
      <Modal
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title={`Edit ${editTarget?.productname || ''}`}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <input
            type="text"
            required
            value={editForm.productName || ''}
            onChange={(e) => setEditForm((f) => ({ ...f, productName: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-emerald-800/60 dark:bg-[#09120d]"
          />
          <textarea
            rows={3}
            required
            value={editForm.description || ''}
            onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-emerald-800/60 dark:bg-[#09120d]"
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="number"
              min="0"
              step="0.1"
              value={editForm.quantity || ''}
              onChange={(e) => setEditForm((f) => ({ ...f, quantity: e.target.value }))}
              placeholder="Quantity"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-emerald-800/60 dark:bg-[#09120d]"
            />
            <select
              value={editForm.unit || 'kg'}
              onChange={(e) => setEditForm((f) => ({ ...f, unit: e.target.value }))}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-emerald-800/60 dark:bg-[#09120d]"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
            <select
              value={editForm.unitStep || '1'}
              onChange={(e) => setEditForm((f) => ({ ...f, unitStep: e.target.value }))}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-emerald-800/60 dark:bg-[#09120d]"
            >
              {UNIT_STEPS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={savingEdit}
            className="w-full rounded-2xl bg-emerald-600 py-3 text-sm font-bold text-white"
          >
            {savingEdit ? 'Saving...' : 'Save Product'}
          </button>
        </form>
      </Modal>

      {/* Price Chart Modal */}
      <Modal
        isOpen={priceChartOpen}
        onClose={() => setPriceChartOpen(false)}
        title="Maximum Allowed Farmer Price Chart"
        maxWidth="max-w-2xl"
      >
        {priceChart.length === 0 ? (
          <p className="text-sm text-slate-500">No price chart entries configured yet.</p>
        ) : (
          <div className="max-h-96 overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-400 dark:border-emerald-900">
                <tr>
                  <th className="py-2">Category</th>
                  <th className="py-2">Product</th>
                  <th className="py-2 text-right">Max Farmer Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-emerald-900/40">
                {priceChart.map((row) => (
                  <tr key={row._id}>
                    <td className="py-2.5">{row.category}</td>
                    <td className="py-2.5 font-semibold">{row.product}</td>
                    <td className="py-2.5 text-right font-bold text-emerald-600">
                      ₹{row.minPrice}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
};
