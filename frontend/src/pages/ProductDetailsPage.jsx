import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeCheck,
  Gift,
  Heart,
  MapPin,
  Minus,
  Plus,
  ShoppingCart,
  Sparkles,
  Sprout,
  Star,
  Trash2,
  ZoomIn,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { resolveMediaUrl, resolveProfileImage } from '../lib/media';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/products/ProductCard';
import { Modal } from '../components/ui/Modal';

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshCounts } = useAuth();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [cartQuantity, setCartQuantity] = useState(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedImageIdx(0);

    api
      .get(`/products/${id}`)
      .then((res) => {
        if (!active) return;
        const d = res.data;
        setProduct(d.product);
        setRelatedProducts(d.relatedProducts || []);
        setHasPurchased(Boolean(d.hasPurchased));
        setInWishlist(Boolean(d.inWishlist));
        setCartQuantity(Number(d.cartQuantity || 0));
        setQuantity(Number(d.product?.unitStep || 1));
      })
      .catch((err) => {
        if (active) toast.error(getErrorMessage(err, 'Product not found'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, user]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="h-[420px] animate-pulse rounded-3xl bg-slate-200 dark:bg-emerald-950/40" />
          <div className="h-[420px] animate-pulse rounded-3xl bg-slate-200 dark:bg-emerald-950/40" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-24 text-center">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Product Not Found
        </h2>
        <Link
          to="/shop"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Shop
        </Link>
      </div>
    );
  }

  const images =
    product.productImage?.length > 0
      ? product.productImage.map((img) => resolveMediaUrl(img, 'product-images', '/images/vegees.jpg'))
      : ['/images/vegees.jpg'];

  const step = Number(product.unitStep || 1);
  const maxAddable = Math.max(0, round2(product.quantity - cartQuantity));

  const handleIncreaseQty = () => {
    const next = round2(quantity + step);
    if (next > maxAddable) {
      toast.warning(`Maximum available to add is ${maxAddable} ${product.unit || ''}`);
      return;
    }
    setQuantity(next);
  };

  const handleDecreaseQty = () => {
    const next = round2(quantity - step);
    if (next >= step) {
      setQuantity(next);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      toast.info('Please log in to add products to your cart');
      navigate('/login');
      return;
    }
    if (product.quantity <= 0 || maxAddable < step) {
      toast.error('Product stock limit reached');
      return;
    }

    setAddingToCart(true);
    try {
      await api.post('/cart/add', { productId: product._id, quantity });
      setCartQuantity((prev) => round2(prev + quantity));
      await refreshCounts();
      toast.success('Added to cart!', {
        action: {
          label: 'View Cart',
          onClick: () => navigate('/cart'),
        },
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to add to cart'));
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      toast.info('Please log in to manage your wishlist');
      navigate('/login');
      return;
    }

    try {
      if (inWishlist) {
        await api.post('/wishlist/remove', { productId: product._id });
        setInWishlist(false);
        toast.success('Removed from wishlist');
      } else {
        await api.post('/wishlist/add', { productId: product._id });
        setInWishlist(true);
        toast.success('Added to wishlist!');
      }
      refreshCounts();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update wishlist'));
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!comment.trim() || comment.trim().length < 3) {
      toast.error('Please write at least 3 characters for your review');
      return;
    }

    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, {
        rating,
        comment: comment.trim(),
      });
      setProduct((prev) => ({
        ...prev,
        reviews: data.reviews,
        averageRating: data.averageRating,
        reviewCount: data.reviewCount,
      }));
      setComment('');
      setRating(5);
      toast.success('Review submitted!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to submit review'));
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleConfirmDeleteReview = async () => {
    if (!reviewToDelete) return;
    try {
      const { data } = await api.delete(`/reviews/${reviewToDelete}`);
      setProduct((prev) => ({
        ...prev,
        reviews: data.reviews,
        averageRating: data.averageRating,
        reviewCount: data.reviewCount,
      }));
      toast.success('Review removed');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to remove review'));
    } finally {
      setReviewToDelete(null);
    }
  };

  const userAlreadyReviewed = Boolean(
    user && product.reviews?.some((r) => r.userId?._id === user._id || r.userId === user._id)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-emerald-600">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-emerald-600">
          Shop
        </Link>
        <span>/</span>
        <span className="text-emerald-700 dark:text-emerald-300">{product.productname}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <div className="group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]">
            <motion.img
              key={images[selectedImageIdx]}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              src={images[selectedImageIdx]}
              alt={product.productname}
              onClick={() => setZoomOpen(true)}
              className="aspect-[4/3] w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-103"
            />
            {product.categoryOffer > 0 && (
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 px-4 py-1.5 text-xs font-bold text-white shadow-lg">
                <Sparkles className="h-3.5 w-3.5" /> {product.categoryOffer}% HOT OFF
              </span>
            )}
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom image"
              className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-md backdrop-blur transition hover:bg-emerald-600 hover:text-white dark:bg-[#09120d]/85 dark:text-slate-200"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
              {images.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                    idx === selectedImageIdx
                      ? 'border-emerald-600 ring-2 ring-emerald-500/30'
                      : 'border-slate-200 opacity-70 hover:opacity-100 dark:border-emerald-900/50'
                  }`}
                >
                  <img src={src} alt={`Thumbnail ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Column */}
        <div className="space-y-6 lg:col-span-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {product.category?.name}
              </span>
              <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
                {product.productname}
              </h1>
              <div className="mt-2 flex items-center gap-2 text-sm">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${s <= Math.round(product.averageRating) ? 'fill-current' : 'text-slate-300 dark:text-slate-700'}`}
                    />
                  ))}
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {product.averageRating}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  ({product.reviewCount} reviews)
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleWishlistToggle}
              aria-label="Toggle wishlist"
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition ${
                inWishlist
                  ? 'border-rose-500 bg-rose-500 text-white shadow-lg shadow-rose-500/25'
                  : 'border-slate-200 bg-white text-rose-500 hover:bg-rose-50 dark:border-emerald-800/60 dark:bg-[#0f1b14]'
              }`}
            >
              <Heart className={`h-5 w-5 ${inWishlist ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Pricing */}
          <div className="flex flex-wrap items-baseline gap-3 rounded-2xl bg-emerald-50/70 p-4 dark:bg-emerald-950/40">
            <span className="font-display text-4xl font-extrabold text-emerald-700 dark:text-emerald-300">
              ₹{product.salePrice}
            </span>
            {product.unit && (
              <span className="text-base font-semibold text-amber-600 dark:text-amber-400">
                / {product.unit}
              </span>
            )}
            {product.mainPrice > product.salePrice && (
              <>
                <span className="text-lg text-slate-400 line-through">₹{product.mainPrice}</span>
                <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                  Save ₹{round2(product.mainPrice - product.salePrice)}
                </span>
              </>
            )}
          </div>

          {/* Specs */}
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white px-5 dark:divide-emerald-900/40 dark:border-emerald-800/40 dark:bg-[#0f1b14]">
            <div className="py-3 text-sm">
              <span className="font-bold text-slate-500 dark:text-slate-400">Description: </span>
              <span className="text-slate-800 dark:text-slate-200">
                {product.description || 'Farm-fresh organic produce.'}
              </span>
            </div>
            {product.tag && (
              <div className="py-3 text-sm">
                <span className="font-bold text-slate-500 dark:text-slate-400">Tags: </span>
                <span className="text-slate-800 dark:text-slate-200">{product.tag}</span>
              </div>
            )}
            <div className="flex items-center justify-between py-3 text-sm">
              <span className="font-bold text-slate-500 dark:text-slate-400">Availability</span>
              {product.quantity >= 5 ? (
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {product.quantity} {product.unit} in stock
                </span>
              ) : product.quantity > 0 ? (
                <span className="font-bold text-amber-600 dark:text-amber-400">
                  Only {product.quantity} {product.unit} left — Buy soon!
                </span>
              ) : (
                <span className="font-bold text-rose-600">Out of stock</span>
              )}
            </div>
          </div>

          {/* Farmer Info Card */}
          {product.farmer && (
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5 dark:border-emerald-800/40 dark:from-[#0d1c14] dark:to-[#0f1b14]">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                  <Sprout className="h-5 w-5 text-emerald-600" /> Farm &amp; Farmer Details
                </h3>
                {product.farmer.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified Farmer
                  </span>
                )}
              </div>
              <div className="grid gap-2 text-xs sm:grid-cols-2">
                <p className="text-slate-700 dark:text-slate-300">
                  <strong>Farm:</strong> {product.farmer.farmName || 'Local Farm'}
                </p>
                <p className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                  <MapPin className="h-3.5 w-3.5 text-rose-500" />
                  <strong>Location:</strong> {product.farmer.location || 'Kerala'}
                  {product.farmer.district ? `, ${product.farmer.district}` : ''}
                </p>
                <p className="text-slate-700 dark:text-slate-300">
                  <strong>Experience:</strong>{' '}
                  {product.farmer.yearsOfExperience
                    ? `${product.farmer.yearsOfExperience} years`
                    : 'Experienced Grower'}
                </p>
              </div>
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-emerald-800/40 dark:bg-[#0f1b14]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Select Quantity ({product.unit || 'unit'})
                </span>
                {cartQuantity > 0 && (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Already {cartQuantity} {product.unit} in your cart
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 p-1 dark:border-emerald-800/60 dark:bg-[#09120d]">
                <button
                  type="button"
                  onClick={handleDecreaseQty}
                  disabled={quantity <= step}
                  aria-label="Decrease quantity"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition hover:bg-emerald-600 hover:text-white disabled:opacity-40 dark:bg-[#101e16] dark:text-white"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[4.5rem] text-center font-display text-base font-bold text-slate-900 dark:text-white">
                  {quantity} {product.unit}
                </span>
                <button
                  type="button"
                  onClick={handleIncreaseQty}
                  disabled={quantity + step > maxAddable}
                  aria-label="Increase quantity"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition hover:bg-emerald-600 hover:text-white disabled:opacity-40 dark:bg-[#101e16] dark:text-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={addingToCart || product.quantity <= 0 || maxAddable < step}
              onClick={handleAddToCart}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart className="h-5 w-5" />
              {product.quantity <= 0
                ? 'Out of Stock'
                : maxAddable < step
                  ? 'Max Stock Reached in Cart'
                  : addingToCart
                    ? 'Adding to Cart...'
                    : `Add to Cart • ₹${round2(quantity * product.salePrice)}`}
            </button>
          </div>

          {/* Promo Callout */}
          <div className="flex items-center gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
            <Gift className="h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              Check active coupons on the <Link to="/" className="font-bold text-emerald-700 underline dark:text-emerald-300">Home page</Link> and apply them at checkout for extra harvest discounts!
            </p>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 rounded-[2rem] border border-slate-200/80 bg-white p-6 sm:p-10 dark:border-emerald-800/40 dark:bg-[#0f1b14]">
        <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          Customer Reviews ({product.reviewCount})
        </h2>

        {/* Review Form */}
        <div className="mt-6">
          {!user ? (
            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-[#09120d] dark:text-slate-300">
              Please{' '}
              <Link to="/login" className="font-bold text-emerald-600 underline dark:text-emerald-400">
                log in
              </Link>{' '}
              to post a verified review.
            </div>
          ) : !hasPurchased ? (
            <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
              Only verified buyers who purchased this product can write a review.
            </div>
          ) : userAlreadyReviewed ? (
            <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
              You have already reviewed this product. Thank you for your feedback!
            </div>
          ) : (
            <form
              onSubmit={handleSubmitReview}
              className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-emerald-900/50 dark:bg-[#09120d]"
            >
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Your Rating
                </label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 transition hover:scale-110"
                    >
                      <Star
                        className={`h-7 w-7 ${
                          star <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Your Review
                </label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share freshness, taste, and delivery experience..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 dark:border-emerald-800/60 dark:bg-[#101e16] dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>

        {/* Reviews Grid */}
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {product.reviews?.length > 0 ? (
            product.reviews.map((review) => {
              const isAuthor =
                user && (review.userId?._id === user._id || review.userId === user._id);
              return (
                <div
                  key={review._id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/80 p-5 dark:border-emerald-900/40 dark:bg-[#09120d]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveProfileImage(review.userId?.userImage)}
                        alt={review.userId?.firstname || 'User'}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {review.userId?.firstname} {review.userId?.lastname}
                        </h4>
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`h-3.5 w-3.5 ${
                                s <= review.rating
                                  ? 'fill-current'
                                  : 'text-slate-300 dark:text-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {isAuthor && (
                      <button
                        type="button"
                        onClick={() => setReviewToDelete(review._id)}
                        aria-label="Delete your review"
                        className="rounded-full p-2 text-rose-500 transition hover:bg-rose-100 dark:hover:bg-rose-950/50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {review.comment}
                  </p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    {new Date(review.createdOn).toLocaleDateString()}
                  </p>
                </div>
              );
            })
          ) : (
            <p className="col-span-2 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No reviews yet. Be the first verified buyer to review!
            </p>
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            Related Products &amp; Variants
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rp, idx) => (
              <ProductCard key={rp._id} product={rp} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* Image Zoom Lightbox Modal */}
      <Modal
        isOpen={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={product.productname}
        maxWidth="max-w-3xl"
      >
        <img
          src={images[selectedImageIdx]}
          alt={product.productname}
          className="max-h-[75vh] w-full rounded-2xl object-contain"
        />
      </Modal>

      {/* Delete Review Confirmation Modal */}
      <Modal
        isOpen={Boolean(reviewToDelete)}
        onClose={() => setReviewToDelete(null)}
        title="Delete Review?"
        maxWidth="max-w-sm"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to delete your review? This action cannot be undone.
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={handleConfirmDeleteReview}
            className="flex-1 rounded-full bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={() => setReviewToDelete(null)}
            className="flex-1 rounded-full border border-slate-200 py-2.5 text-sm font-semibold dark:border-emerald-800"
          >
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
};
