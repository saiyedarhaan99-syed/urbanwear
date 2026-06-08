import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHeart, FiEye, FiShoppingBag, FiX, FiCheck } from 'react-icons/fi';
import { AiFillStar } from 'react-icons/ai';
import toast from 'react-hot-toast';
import ProductImage from './ProductImage';
import { formatPrice } from '../utils/format';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const discountedPrice = Math.round(product.price * (1 - product.discountPercent / 100));
  const originalPrice = product.price;

  // Normalize product image references to handle schema differences
  const imageSrc = product.image || product.imageUrl || (Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : null) || product.thumbnail || "";

  // Toggle wishlist
  const handleWishlistToggle = (e) => {
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
    if (!isWishlisted) {
      toast.success(`${product.name} added to wishlist!`, {
        icon: '❤️',
        style: {
          borderRadius: '12px',
          background: '#18181b',
          color: '#fff',
        },
      });
    } else {
      toast.error(`${product.name} removed from wishlist.`, {
        style: {
          borderRadius: '12px',
          background: '#18181b',
          color: '#fff',
        },
      });
    }
  };

  // Add to cart helper
  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) {
      toast.error('Sorry, this product is out of stock.', {
        style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
      });
      return;
    }
    setIsAdding(true);
    await addToCart(product, 'M', undefined, undefined, true);
    setIsAdding(false);
  };

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="group relative flex flex-col bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm hover:-translate-y-2 hover:shadow-2xl hover:shadow-zinc-950/10 transition-all duration-500 ease-out h-full"
      >
        {/* Image wrapper */}
        <div className="relative overflow-hidden bg-zinc-50 aspect-square cursor-pointer" onClick={() => navigate(`/product/${product._id}`)}>
          {/* Floating shadow under the product image */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[80%] h-2.5 bg-zinc-950/15 rounded-full blur-[4px] opacity-0 transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:opacity-100 group-hover:scale-x-75 group-hover:scale-y-50 group-hover:blur-[8px] group-hover:translate-y-2 z-0" />
          
          <div
            className="w-full h-full transform transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:-translate-y-4 group-hover:scale-[1.03] relative z-10"
          >
            <ProductImage
              src={imageSrc}
              alt={product.name}
              category={product.category}
            />
          </div>

          {/* Badges */}
          <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 z-10">
            {product.discountPercent > 0 && (
              <span className="bg-rose-500 text-white text-[11px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-full shadow-sm">
                {product.discountPercent}% OFF
              </span>
            )}
            {product.isBestSeller && (
              <span className="bg-amber-500 text-white text-[11px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-full shadow-sm">
                Best Seller
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <button
            onClick={handleWishlistToggle}
            className={`absolute top-3.5 right-3.5 z-10 p-2.5 rounded-full border transition-all duration-300 shadow-sm backdrop-blur-md ${
              isWishlisted
                ? 'bg-rose-50 border-rose-100 text-rose-500 scale-110'
                : 'bg-white/80 border-zinc-200 text-zinc-600 hover:text-rose-500 hover:bg-white hover:scale-105'
            }`}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <FiHeart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          {/* Hover Overlay Quick Actions */}
          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
            <button
              onClick={() => setIsQuickViewOpen(true)}
              className="p-3 bg-white hover:bg-black hover:text-white text-zinc-800 rounded-full shadow-lg transition-all duration-200 transform translate-y-4 group-hover:translate-y-0 duration-300 hover:scale-105"
              title="Quick View"
            >
              <FiEye className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-4 flex flex-col flex-grow">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              {product.category}
            </span>
            {/* Rating */}
            <div className="flex items-center gap-1">
              <AiFillStar className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs font-bold text-zinc-700">{product.rating}</span>
            </div>
          </div>

          <h3
            onClick={() => navigate(`/product/${product._id}`)}
            className="text-sm font-semibold text-zinc-800 line-clamp-1 hover:text-black cursor-pointer transition-colors mb-2"
          >
            {product.name}
          </h3>

          {/* Stock Status */}
          <div className="mb-4">
            {product.stock === 0 ? (
              <span className="text-[11px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md">
                Out of Stock
              </span>
            ) : product.stock <= 5 ? (
              <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                Only {product.stock} left
              </span>
            ) : (
              <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                In Stock
              </span>
            )}
          </div>

          {/* Pricing & Add To Cart */}
          <div className="mt-auto pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              {product.discountPercent > 0 ? (
                <>
                  <span className="text-base font-extrabold text-zinc-900">
                    {formatPrice(discountedPrice)}
                  </span>
                  <span className="text-xs text-zinc-400 line-through">
                    {formatPrice(originalPrice)}
                  </span>
                </>
              ) : (
                <span className="text-base font-extrabold text-zinc-900">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isAdding || product.stock === 0}
              className={`flex items-center justify-center gap-1.5 text-xs font-bold py-2 px-3.5 rounded-xl transition-all ${
                product.stock === 0
                  ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                  : 'bg-black hover:bg-zinc-800 text-white cursor-pointer active:scale-95'
              }`}
            >
              {isAdding ? (
                <FiCheck className="w-4 h-4 animate-bounce" />
              ) : (
                <FiShoppingBag className="w-4 h-4" />
              )}
              <span>{isAdding ? 'Adding...' : 'Add'}</span>
            </button>
          </div>
        </div>
      </motion.article>

      {/* Quick View Modal */}
      <AnimatePresence>
        {isQuickViewOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsQuickViewOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="relative w-full max-w-3xl bg-white rounded-3xl overflow-hidden shadow-2xl z-10 flex flex-col md:flex-row max-h-[90vh] md:max-h-none overflow-y-auto"
            >
              {/* Close Button */}
              <button
                onClick={() => setIsQuickViewOpen(false)}
                className="absolute top-4 right-4 z-20 p-2 bg-white/90 hover:bg-black hover:text-white rounded-full border border-zinc-200 text-zinc-600 shadow-md transition-colors"
                aria-label="Close modal"
              >
                <FiX className="w-5 h-5" />
              </button>

              {/* Product Image Area */}
              <div className="md:w-1/2 bg-zinc-50 relative flex items-center justify-center p-6 aspect-square md:aspect-auto">
                <ProductImage
                  src={imageSrc}
                  alt={product.name}
                  category={product.category}
                  className="max-h-[350px] md:max-h-none rounded-2xl"
                />
                {product.discountPercent > 0 && (
                  <span className="absolute top-4 left-4 bg-rose-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {product.discountPercent}% OFF
                  </span>
                )}
              </div>

              {/* Product Details Area */}
              <div className="md:w-1/2 p-6 md:p-8 flex flex-col">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
                  {product.category}
                </span>
                <h2 className="text-2xl font-extrabold text-zinc-900 leading-tight mb-2.5">
                  {product.name}
                </h2>

                {/* Rating & Reviews */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <AiFillStar
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.round(product.rating) ? 'text-amber-400' : 'text-zinc-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-zinc-700 bg-zinc-100 px-2 py-0.5 rounded">
                    {product.rating} / 5.0
                  </span>
                </div>

                {/* Pricing */}
                <div className="flex items-baseline gap-2.5 mb-5">
                  {product.discountPercent > 0 ? (
                    <>
                      <span className="text-3xl font-black text-zinc-900">
                        {formatPrice(discountedPrice)}
                      </span>
                      <span className="text-base text-zinc-400 line-through">
                        {formatPrice(originalPrice)}
                      </span>
                    </>
                  ) : (
                    <span className="text-3xl font-black text-zinc-900">
                      {formatPrice(originalPrice)}
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-sm text-zinc-500 leading-relaxed mb-6">
                  {product.description}
                </p>

                {/* Stock Status */}
                <div className="mb-6 flex items-center gap-2 text-xs font-semibold">
                  <span>Status:</span>
                  {product.stock === 0 ? (
                    <span className="text-rose-500 bg-rose-50 px-2.5 py-0.5 rounded-full">
                      Out of Stock
                    </span>
                  ) : product.stock <= 5 ? (
                    <span className="text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">
                      Low Stock ({product.stock} left)
                    </span>
                  ) : (
                    <span className="text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      In Stock ({product.stock} available)
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-auto flex items-center gap-3">
                  <button
                    onClick={handleAddToCart}
                    disabled={isAdding || product.stock === 0}
                    className={`flex-grow flex items-center justify-center gap-2 font-bold py-3.5 px-6 rounded-2xl transition-all shadow-md ${
                      product.stock === 0
                        ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                        : 'bg-black hover:bg-zinc-800 text-white active:scale-[0.98]'
                    }`}
                  >
                    {isAdding ? (
                      <FiCheck className="w-5 h-5 animate-bounce" />
                    ) : (
                      <FiShoppingBag className="w-5 h-5" />
                    )}
                    <span>{isAdding ? 'Adding to Cart...' : 'Add to Cart'}</span>
                  </button>

                  <button
                    onClick={handleWishlistToggle}
                    className={`p-3.5 rounded-2xl border transition-all duration-300 shadow-sm ${
                      isWishlisted
                        ? 'bg-rose-50 border-rose-100 text-rose-500 scale-105'
                        : 'bg-white hover:bg-zinc-50 border-zinc-200 text-zinc-700 hover:text-rose-500'
                    }`}
                    aria-label="Wishlist"
                  >
                    <FiHeart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
