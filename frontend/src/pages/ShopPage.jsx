import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { resolveProductImage } from '../lib/media';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/products/ProductCard';
import { Modal } from '../components/ui/Modal';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'popularity', label: 'Most Popular' },
  { value: 'topRated', label: 'Top Rated' },
  { value: 'priceLowToHigh', label: 'Price: Low to High' },
  { value: 'priceHighToLow', label: 'Price: High to Low' },
  { value: 'newArrivals', label: 'New Arrivals' },
  { value: 'aToZ', label: 'Name: A to Z' },
  { value: 'zToA', label: 'Name: Z to A' },
];

const FilterPanel = ({
  searchInput,
  setSearchInput,
  onSearchSubmit,
  categories,
  categoryParam,
  sortByParam,
  searchQuery,
  updateParams,
  onCloseMobile,
  onClearAll,
}) => (
  <div className="space-y-6">
    {/* Search */}
    <div>
      <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Search Produce
      </h3>
      <form onSubmit={onSearchSubmit} className="relative flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tomato, mango..."
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white dark:focus:border-emerald-400 dark:focus:bg-[#0d1912]"
          />
        </div>
        <button
          type="submit"
          className="rounded-2xl bg-emerald-600 px-4 text-xs font-bold text-white transition hover:bg-emerald-700"
        >
          Go
        </button>
      </form>
    </div>

    {/* Categories */}
    <div>
      <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Categories
      </h3>
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => {
            updateParams({ category: '', page: 1 });
            onCloseMobile();
          }}
          className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
            !categoryParam
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-700 hover:bg-emerald-50 dark:text-slate-200 dark:hover:bg-emerald-950/60'
          }`}
        >
          <span>All Categories</span>
        </button>

        {categories.map((cat) => {
          const active = categoryParam.toLowerCase() === cat.name.toLowerCase();
          return (
            <button
              key={cat._id}
              type="button"
              onClick={() => {
                updateParams({ category: cat.name, page: 1 });
                onCloseMobile();
              }}
              className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-emerald-50 dark:text-slate-200 dark:hover:bg-emerald-950/60'
              }`}
            >
              <span>{cat.name}</span>
              {cat.categoryOffer > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                  }`}
                >
                  {cat.categoryOffer}% OFF
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>

    {/* Sort */}
    <div>
      <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Sort By
      </h3>
      <select
        value={sortByParam}
        onChange={(e) => {
          updateParams({ sortBy: e.target.value, page: 1 });
          onCloseMobile();
        }}
        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-emerald-500 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>

    {(categoryParam || searchQuery || sortByParam !== 'featured') && (
      <button
        type="button"
        onClick={onClearAll}
        className="w-full rounded-2xl border border-rose-200 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
      >
        Reset All Filters
      </button>
    )}
  </div>
);

export const ShopPage = () => {
  const { user, refreshCounts } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam = searchParams.get('category') || '';
  const sortByParam = searchParams.get('sortBy') || 'featured';
  const searchQuery = searchParams.get('search') || '';
  const pageParam = Math.max(parseInt(searchParams.get('page') || '1', 10) || 1, 1);

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [addingId, setAddingId] = useState(null);

  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    api
      .get('/products', {
        params: {
          category: categoryParam,
          sortBy: sortByParam,
          search: searchQuery,
          page: pageParam,
          limit: 9,
        },
      })
      .then((res) => {
        if (!active) return;
        const d = res.data;
        setProducts(d.products || []);
        setCategories(d.categories || []);
        setWishlistIds(d.wishlistIds || []);
        setTotalPages(d.totalPages || 0);
        setTotalProducts(d.totalProducts || 0);
      })
      .catch((err) => {
        if (active) toast.error(getErrorMessage(err, 'Failed to load products'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [categoryParam, sortByParam, searchQuery, pageParam]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || (key === 'page' && val === 1)) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim(), page: 1 });
    setMobileFilterOpen(false);
  };

  const clearAllFilters = () => {
    setSearchInput('');
    setSearchParams({});
    setMobileFilterOpen(false);
  };

  const handleWishlistClick = async (product) => {
    if (!user) {
      toast.info('Please log in to save products to your wishlist');
      navigate('/login');
      return;
    }

    const isSaved = wishlistIds.includes(product._id);
    try {
      if (isSaved) {
        await api.post('/wishlist/remove', { productId: product._id });
        setWishlistIds((prev) => prev.filter((id) => id !== product._id));
        toast.success('Removed from wishlist');
      } else {
        await api.post('/wishlist/add', { productId: product._id });
        setWishlistIds((prev) => [...prev, product._id]);
        toast.success('Added to wishlist!');
      }
      refreshCounts();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update wishlist'));
    }
  };

  const handleQuickAddToCart = async (product) => {
    if (!user) {
      toast.info('Please log in to add items to your cart');
      navigate('/login');
      return;
    }
    setAddingId(product._id);
    try {
      await api.post('/cart/add', {
        productId: product._id,
        quantity: product.unitStep || 1,
      });
      await refreshCounts();
      toast.success(`${product.productname} added to cart!`);
      setQuickViewProduct(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not add to cart'));
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Breadcrumb & Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <nav className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Link to="/" className="hover:text-emerald-600">
              Home
            </Link>
            <span>/</span>
            <span className="text-emerald-700 dark:text-emerald-300">Shop</span>
          </nav>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Farm Fresh Marketplace
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Showing {totalProducts} {totalProducts === 1 ? 'product' : 'products'}
            {categoryParam ? ` in ${categoryParam}` : ''}
            {searchQuery ? ` matching "${searchQuery}"` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMobileFilterOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm lg:hidden dark:border-emerald-800/60 dark:bg-[#0f1b14] dark:text-slate-200"
        >
          <SlidersHorizontal className="h-4 w-4 text-emerald-600" /> Filters &amp; Sort
        </button>
      </div>

      {/* Active filter pills */}
      {(categoryParam || searchQuery) && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {categoryParam && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Category: {categoryParam}
              <button
                type="button"
                onClick={() => updateParams({ category: '', page: 1 })}
                aria-label="Clear category filter"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          {searchQuery && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              Search: &ldquo;{searchQuery}&rdquo;
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  updateParams({ search: '', page: 1 });
                }}
                aria-label="Clear search filter"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]">
            <div className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-emerald-900/50">
              <Filter className="h-4 w-4 text-emerald-600" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Filters
              </h2>
            </div>
            <FilterPanel
              searchInput={searchInput}
              setSearchInput={setSearchInput}
              onSearchSubmit={handleSearchSubmit}
              categories={categories}
              categoryParam={categoryParam}
              sortByParam={sortByParam}
              searchQuery={searchQuery}
              updateParams={updateParams}
              onCloseMobile={() => setMobileFilterOpen(false)}
              onClearAll={clearAllFilters}
            />
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-emerald-950/40"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-3xl border border-dashed border-slate-300 bg-white/60 p-14 text-center dark:border-emerald-800/50 dark:bg-[#0f1b14]/60"
            >
              <p className="font-display text-xl font-bold text-slate-800 dark:text-white">
                No matching products found
              </p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Try clearing your search or switching categories.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                Show All Products
              </button>
            </motion.div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product, idx) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    index={idx}
                    isWishlisted={wishlistIds.includes(product._id)}
                    onQuickView={setQuickViewProduct}
                    onWishlistClick={handleWishlistClick}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={pageParam <= 1}
                    onClick={() => updateParams({ page: pageParam - 1 })}
                    className="flex h-10 items-center gap-1 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-emerald-800/60 dark:bg-[#0f1b14] dark:text-slate-200"
                  >
                    <ChevronLeft className="h-4 w-4" /> Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => updateParams({ page: p })}
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition ${
                        p === pageParam
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 dark:border-emerald-800/60 dark:bg-[#0f1b14] dark:text-slate-200'
                      }`}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={pageParam >= totalPages}
                    onClick={() => updateParams({ page: pageParam + 1 })}
                    className="flex h-10 items-center gap-1 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-emerald-800/60 dark:bg-[#0f1b14] dark:text-slate-200"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Modal */}
      <Modal
        isOpen={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filters & Sort"
      >
        <FilterPanel
          searchInput={searchInput}
          setSearchInput={setSearchInput}
          onSearchSubmit={handleSearchSubmit}
          categories={categories}
          categoryParam={categoryParam}
          sortByParam={sortByParam}
          searchQuery={searchQuery}
          updateParams={updateParams}
          onCloseMobile={() => setMobileFilterOpen(false)}
          onClearAll={clearAllFilters}
        />
      </Modal>

      {/* Quick View Modal */}
      <Modal
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
        title={quickViewProduct?.productname}
      >
        {quickViewProduct && (
          <div className="space-y-4">
            <img
              src={resolveProductImage(quickViewProduct.productImage)}
              alt={quickViewProduct.productname}
              className="h-56 w-full rounded-2xl object-cover"
            />
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
                  ₹{quickViewProduct.salePrice}
                </span>
                {quickViewProduct.mainPrice > quickViewProduct.salePrice && (
                  <span className="text-sm text-slate-400 line-through">
                    ₹{quickViewProduct.mainPrice}
                  </span>
                )}
                {quickViewProduct.unit && (
                  <span className="text-xs text-slate-500">/ {quickViewProduct.unit}</span>
                )}
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {quickViewProduct.quantity > 0
                  ? `${quickViewProduct.quantity} ${quickViewProduct.unit || ''} left`
                  : 'Out of Stock'}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {quickViewProduct.description || 'Freshly harvested direct from local farms.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                disabled={quickViewProduct.quantity <= 0 || addingId === quickViewProduct._id}
                onClick={() => handleQuickAddToCart(quickViewProduct)}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-600 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                <ShoppingCart className="h-4 w-4" />
                {addingId === quickViewProduct._id ? 'Adding...' : 'Add to Cart'}
              </button>
              <Link
                to={`/products/${quickViewProduct._id}`}
                onClick={() => setQuickViewProduct(null)}
                className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-emerald-800 dark:text-slate-200"
              >
                Full Details
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
