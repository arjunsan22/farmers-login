import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Copy,
  Gift,
  Tag,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { resolveProductImage } from '../lib/media';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/products/ProductCard';
import { Modal } from '../components/ui/Modal';
import { Hero3DSection } from '../components/home/Hero3DSection';
import { Highlights3DShowcase } from '../components/home/Highlights3DShowcase';
import { Categories3DShowcase } from '../components/home/Categories3DShowcase';

export const HomePage = () => {
  const { user, refreshCounts } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [data, setData] = useState({ categories: [], products: [], coupons: [] });
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [referralModalOpen, setReferralModalOpen] = useState(Boolean(location.state?.referralSuccess));
  const couponToastShown = useRef(false);

  useEffect(() => {
    if (location.state?.referralSuccess) {
      setReferralModalOpen(true);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    let active = true;
    const fetchHome = async () => {
      try {
        const res = await api.get('/home');
        if (!active) return;
        const payload = res.data;
        setData({
          categories: payload.categories || [],
          products: payload.products || [],
          coupons: payload.coupons || [],
        });
        setWishlistIds(payload.wishlistIds || []);

        if (payload.coupons?.length > 0 && !couponToastShown.current) {
          couponToastShown.current = true;
          const topCoupon = payload.coupons[0];
          toast.info(`Use coupon ${topCoupon.couponCode} for ₹${topCoupon.offerPrice} OFF!`, {
            duration: 5000,
          });
        }
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load marketplace data'));
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchHome();
    return () => {
      active = false;
    };
  }, []);

  const handleCopyCoupon = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Coupon code copied: ${code}`);
    } catch {
      toast.info(`Coupon code: ${code}`);
    }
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

  const villageProducts = data.products.slice(0, 8);
  const newArrivals = data.products.slice(0, 4);
  const hotDeals = data.products.filter((p) => (p.categoryOffer || 0) > 0 || p.mainPrice > p.salePrice);
  const displayedHotDeals = (hotDeals.length > 0 ? hotDeals : data.products).slice(0, 8);

  return (
    <div className="min-h-screen">
      {/* 3D Interactive Hero Section (Crate + Exploded Macro + HUD + Bento Cards) */}
      <Hero3DSection />

      {/* 3D Interactive Highlights Strip (Three.js + GSAP) */}
      <Highlights3DShowcase />

      {/* 3D Spatial Glassmorphism Categories Showcase */}
      <Categories3DShowcase categories={data.categories} />

      {/* Exclusive Coupons */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="rounded-[2rem] border border-emerald-200/70 bg-gradient-to-br from-emerald-50 via-white to-amber-50/70 p-6 sm:p-10 dark:border-emerald-800/40 dark:from-[#0c1c14] dark:via-[#0b1510] dark:to-[#171b0e]">
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              <Tag className="h-3.5 w-3.5" /> Exclusive Offers
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
              Active Harvest Coupons
            </h2>
          </div>

          {data.coupons.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {data.coupons.map((coupon, idx) => (
                <motion.div
                  key={coupon._id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.06 }}
                  whileHover={{ y: -4 }}
                  className="coupon-shine relative overflow-hidden rounded-3xl border-2 border-dashed border-emerald-500/50 bg-white p-6 text-center shadow-sm dark:bg-[#101e16]"
                >
                  <div className="font-display text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    ₹{coupon.offerPrice} <span className="text-base font-bold">OFF</span>
                  </div>
                  <p className="mt-2 min-h-[2.5rem] text-sm text-slate-600 dark:text-slate-300">
                    {coupon.description || `Min purchase ₹${coupon.minimumPrice}`}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(coupon.couponCode)}
                    className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-50 px-5 py-2 font-mono text-sm font-bold text-emerald-800 transition hover:bg-emerald-600 hover:text-white dark:bg-emerald-950/70 dark:text-emerald-300 dark:hover:bg-emerald-500 dark:hover:text-slate-950"
                  >
                    {coupon.couponCode} <Copy className="h-3.5 w-3.5" />
                  </button>
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    Valid till {new Date(coupon.expireOn).toLocaleDateString()}
                  </p>
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              No active coupons available at the moment.
            </p>
          )}
        </div>
      </section>

      {/* Product Sections */}
      <ProductGridSection
        title="Straight From The Village"
        subtitle="Fresh Produce"
        products={villageProducts}
        wishlistIds={wishlistIds}
        loading={loading}
        onQuickView={setQuickViewProduct}
        onWishlistClick={handleWishlistClick}
      />

      <ProductGridSection
        title="New Arrivals"
        subtitle="Just Harvested"
        products={newArrivals}
        wishlistIds={wishlistIds}
        loading={loading}
        onQuickView={setQuickViewProduct}
        onWishlistClick={handleWishlistClick}
      />

      <ProductGridSection
        title="Hot Deals"
        subtitle="Best Value"
        products={displayedHotDeals}
        wishlistIds={wishlistIds}
        loading={loading}
        onQuickView={setQuickViewProduct}
        onWishlistClick={handleWishlistClick}
      />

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
                  ? `${quickViewProduct.quantity} ${quickViewProduct.unit || ''} available`
                  : 'Out of Stock'}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {quickViewProduct.description || 'Freshly sourced produce directly from our verified farmers.'}
            </p>
            <div className="flex gap-3 pt-2">
              <Link
                to={`/products/${quickViewProduct._id}`}
                onClick={() => setQuickViewProduct(null)}
                className="flex-1 rounded-full bg-emerald-600 py-2.5 text-center text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                View Full Details
              </Link>
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:border-emerald-800 dark:text-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Referral Success Modal */}
      <Modal
        isOpen={referralModalOpen}
        onClose={() => setReferralModalOpen(false)}
        title="Congratulations!"
      >
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
            <Gift className="h-8 w-8" />
          </div>
          <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Your referral code has been applied successfully!
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            <strong className="text-emerald-600 dark:text-emerald-400">₹200</strong> has been credited to your wallet.
          </p>
          <button
            type="button"
            onClick={() => setReferralModalOpen(false)}
            className="w-full rounded-full bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
          >
            Start Shopping
          </button>
        </div>
      </Modal>
    </div>
  );
};

const ProductGridSection = ({
  title,
  subtitle,
  products,
  wishlistIds = [],
  loading,
  onQuickView,
  onWishlistClick,
}) => (
  <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
          {subtitle}
        </span>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          {title}
        </h2>
      </div>
      <Link
        to="/shop"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:underline dark:text-emerald-300"
      >
        See More <ArrowRight className="h-4 w-4" />
      </Link>
    </div>

    {loading ? (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-72 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-emerald-950/40"
          />
        ))}
      </div>
    ) : products.length > 0 ? (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product, idx) => (
          <ProductCard
            key={product._id}
            product={product}
            index={idx}
            isWishlisted={wishlistIds.includes(product._id)}
            onQuickView={onQuickView}
            onWishlistClick={onWishlistClick}
          />
        ))}
      </div>
    ) : (
      <div className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-emerald-800/50 dark:text-slate-400">
        No products available right now.
      </div>
    )}
  </section>
);
