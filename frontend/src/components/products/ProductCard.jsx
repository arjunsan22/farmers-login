import { motion } from 'framer-motion';
import { Eye, Heart, Star, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { resolveProductImage } from '../../lib/media';

export const ProductCard = ({
  product,
  isWishlisted = false,
  onQuickView,
  onWishlistClick,
  index = 0,
}) => {
  const imageUrl = resolveProductImage(product.productImage);
  const hasOffer = (product.categoryOffer || 0) > 0;
  const stockQty = Number(product.quantity || 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
      whileHover={{ y: -6 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-emerald-950/10 dark:border-emerald-800/40 dark:bg-[#0f1b14] dark:hover:shadow-emerald-950/50"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-[#13231a]">
        <Link to={`/products/${product._id}`} className="block h-full w-full">
          <img
            src={imageUrl}
            alt={product.productname}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
          />
        </Link>

        {hasOffer && (
          <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 px-3 py-1 text-xs font-bold text-white shadow-md">
            <Sparkles className="h-3 w-3" /> {product.categoryOffer}% OFF
          </div>
        )}

        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onWishlistClick?.(product);
            }}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`flex h-9 w-9 items-center justify-center rounded-full shadow-md backdrop-blur transition hover:scale-110 ${
              isWishlisted
                ? 'bg-rose-500 text-white'
                : 'bg-white/90 text-rose-500 hover:bg-rose-500 hover:text-white dark:bg-[#09120d]/85'
            }`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onQuickView?.(product);
            }}
            aria-label="Quick view product"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-md backdrop-blur transition hover:scale-110 hover:bg-emerald-600 hover:text-white dark:bg-[#09120d]/85 dark:text-slate-200"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {product.category?.name || 'Farm Fresh'}
          </span>
          {stockQty >= 5 ? (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              {stockQty} {product.unit || ''} left
            </span>
          ) : stockQty > 0 ? (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
              {stockQty} {product.unit || ''} — Hurry!
            </span>
          ) : (
            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              Out of stock
            </span>
          )}
        </div>

        <Link
          to={`/products/${product._id}`}
          className="mb-2 line-clamp-1 font-display text-base font-bold text-slate-900 transition hover:text-emerald-600 dark:text-white dark:hover:text-emerald-300"
        >
          {product.productname}
        </Link>

        <div className="mt-auto flex items-end justify-between pt-2">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
              ₹{product.salePrice}
            </span>
            {product.mainPrice > product.salePrice && (
              <span className="text-xs text-slate-400 line-through">₹{product.mainPrice}</span>
            )}
            {product.unit && (
              <span className="text-xs text-slate-500 dark:text-slate-400">/{product.unit}</span>
            )}
          </div>

          <div className="flex items-center gap-1 text-xs font-semibold">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-slate-800 dark:text-slate-200">{product.averageRating || 0}</span>
            <span className="text-slate-400">({product.reviewCount || 0})</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
