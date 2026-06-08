import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import { formatPrice } from '../utils/format';
import { useCart } from '../context/CartContext';

// Icons
import {
  FiHeart,
  FiShoppingBag,
  FiArrowLeft,
  FiPlus,
  FiMinus,
  FiCheck,
  FiTruck,
  FiRotateCcw,
  FiShield,
  FiChevronLeft,
  FiChevronRight,
  FiShare2,
  FiUser,
} from 'react-icons/fi';
import {
  AiFillStar,
  AiOutlineFacebook,
  AiOutlineTwitter,
  AiOutlineInstagram,
  AiOutlineYoutube,
} from 'react-icons/ai';

// Components
import ProductImage from '../components/ProductImage';
import ProductCard from '../components/ProductCard';
import Navbar from '../components/Navbar';

// Reusable styles
import styles from '../App.module.css';

const navLinks = ['Home', 'Products', 'Men', 'Women', 'New Arrivals'];

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const COLORS = [
  { name: 'Black', hex: '#000000', border: 'border-zinc-300' },
  { name: 'White', hex: '#FFFFFF', border: 'border-zinc-300' },
  { name: 'Blue', hex: '#2563EB', border: 'border-blue-200' },
  { name: 'Green', hex: '#16A34A', border: 'border-green-200' },
  { name: 'Red', hex: '#DC2626', border: 'border-red-200' },
];

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cartCount } = useCart();

  // Fetch product details from Convex
  const product = useQuery(api.products.getById, { id: id || '' });

  // Fetch related products (same category)
  const relatedRaw = useQuery(
    api.products.getRelated,
    product ? { category: product.category, limit: 5 } : undefined
  );

  // States
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('Black');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('Description');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);

  // Filter out the current product from related products
  const relatedProducts = useMemo(() => {
    if (!relatedRaw || !product) return [];
    return relatedRaw.filter((p) => p._id !== product._id).slice(0, 4);
  }, [relatedRaw, product]);

  // Generate 4-photo gallery from the single main image
  const galleryImages = useMemo(() => {
    if (!product) return [];
    const main = product.image || product.imageUrl || (Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : null) || product.thumbnail || "";
    if (!main) return [];
    if (main.includes('images.unsplash.com')) {
      return [
        main,
        main.replace('w=900', 'w=901').replace('fit=crop', 'fit=face'),
        main.replace('w=900', 'w=902').replace('fit=crop', 'fit=center'),
        main.replace('w=900', 'w=903'),
      ];
    }
    return [main, main, main, main];
  }, [product]);

  // Prices calculation
  const discountedPrice = useMemo(() => {
    if (!product) return 0;
    return Math.round(product.price * (1 - product.discountPercent / 100));
  }, [product]);

  // Dynamic SEO Page Title
  useEffect(() => {
    if (product) {
      document.title = `${product.name} | UrbanWear Premium`;
    } else if (product === null) {
      document.title = 'Product Not Found | UrbanWear';
    } else {
      document.title = 'Loading Product... | UrbanWear';
    }
  }, [product]);

  // Reset states when product changes
  useEffect(() => {
    setActiveImageIndex(0);
    setSelectedSize('M');
    setSelectedColor('Black');
    setQuantity(1);
    setIsWishlisted(false);
  }, [id]);

  // If Convex returned null, this is an invalid ID
  if (product === null) {
    return <NavigateToNotFound />;
  }

  // Loading skeleton state
  if (product === undefined) {
    return <DetailsSkeleton />;
  }

  const handleQuantityIncrement = () => {
    if (quantity < product.stock) {
      setQuantity(prev => prev + 1);
    } else {
      toast.error(`Only ${product.stock} items left in stock.`, {
        style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
      });
    }
  };

  const handleQuantityDecrement = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleWishlistToggle = () => {
    setIsWishlisted(!isWishlisted);
    if (!isWishlisted) {
      toast.success(`${product.name} added to wishlist!`, {
        icon: '❤️',
        style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
      });
    } else {
      toast.error(`${product.name} removed from wishlist.`, {
        style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
      });
    }
  };

  const handleAddToCart = async () => {
    if (product.stock === 0) return;
    setIsAddingToCart(true);
    await addToCart(product._id, quantity, selectedSize, selectedColor);
    setIsAddingToCart(false);
    toast.success(`Added ${quantity} × ${product.name} (${selectedSize} / ${selectedColor}) to cart!`, {
      icon: '🛍️',
      style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
    });
  };

  const handleBuyNow = async () => {
    if (product.stock === 0) return;
    setIsBuyingNow(true);
    const success = await addToCart(product._id, quantity, selectedSize, selectedColor);
    setIsBuyingNow(false);
    if (success) {
      navigate('/cart');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Product link copied to clipboard!', {
      style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
    });
  };

  // Mock specs
  const specifications = {
    Material: product.category === 'Accessories' ? 'Full-grain Leather & Water-resistant Canvas' : '100% Premium Organic Heavyweight Cotton',
    Fit: product.category === 'Jackets' || product.category === 'Hoodies' ? 'Modern Oversized Silhouette' : 'Tailored Regular Fit',
    Origin: 'Crafted & Tailored in India',
    Weight: product.category === 'T-Shirts' ? '240 GSM French Terry' : product.category === 'Hoodies' ? '450 GSM Heavyweight Terry' : 'Medium-weight Blend',
    'Care Instructions': 'Hand wash or machine wash cold on delicate cycle. Lay flat to dry.',
  };

  // Mock reviews
  const reviews = [
    {
      name: 'Aria Patel',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
      rating: 5,
      date: 'June 01, 2026',
      comment: 'Absolutely love the weight of this fabric! The fit is perfect—slightly relaxed but structured. Keeps its shape beautifully even after washing. Definitely buying more in other colors.',
    },
    {
      name: 'Rohan Sharma',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
      rating: 4,
      date: 'May 28, 2026',
      comment: 'Excellent quality piece. The detailing, seams, and fit are top-notch. It feels extremely premium, comparable to high-end designer brands. Shipping took an extra day, but the packaging was outstanding.',
    },
    {
      name: 'Mira Sen',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=100&q=80',
      rating: 5,
      date: 'May 15, 2026',
      comment: 'Stunning fit and color. The shade of the product perfectly matches the catalog photos. Super soft lining and comfortable all day. UrbanWear has definitely leveled up my wardrobe.',
    },
  ];

  return (
    <div className={`${styles.pageShell} bg-zinc-50/50 min-h-screen flex flex-col font-sans`}>
      <Toaster position="top-right" reverseOrder={false} />

      {/* Header */}
      <Navbar />

      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between py-4 mt-2">
        <Link
          to="/products"
          className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-black transition-colors"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Catalog</span>
        </Link>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400">
          <Link to="/" className="hover:text-black">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-black">Products</Link>
          <span>/</span>
          <span className="text-zinc-800 line-clamp-1 max-w-[120px]">{product.name}</span>
        </div>
      </div>

      {/* Main product display */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mt-2 items-start">
        {/* Left Column: Image Gallery */}
        <section className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Thumbnails Row/Column */}
          <div className="order-2 md:order-1 md:col-span-2 flex md:flex-col gap-3 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0">
            {galleryImages.map((img, idx) => {
              const isActive = idx === activeImageIndex;
              return (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`aspect-square w-16 md:w-full bg-white rounded-xl overflow-hidden border shrink-0 transition-all ${
                    isActive ? 'border-black ring-1 ring-black scale-102' : 'border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <ProductImage src={img} alt={`${product.name} thumbnail ${idx + 1}`} category={product.category} />
                </button>
              );
            })}
          </div>

          {/* Main Display Image */}
          <div className="order-1 md:order-2 md:col-span-10 bg-white border border-zinc-200 rounded-3xl overflow-hidden relative aspect-square shadow-sm hover:shadow-2xl hover:border-zinc-300/80 hover:-translate-y-4 transition-all duration-500 ease-out group">
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="w-full h-full cursor-zoom-in"
            >
              <ProductImage
                src={galleryImages[activeImageIndex]}
                alt={product.name}
                category={product.category}
              />
            </motion.div>

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
              {product.discountPercent > 0 && (
                <span className="bg-rose-500 text-white text-xs font-extrabold uppercase px-3 py-1 rounded-full shadow-sm">
                  {product.discountPercent}% OFF
                </span>
              )}
              {product.isBestSeller && (
                <span className="bg-amber-500 text-white text-xs font-extrabold uppercase px-3 py-1 rounded-full shadow-sm">
                  Best Seller
                </span>
              )}
            </div>

            {/* Share button */}
            <button
              onClick={handleShare}
              className="absolute top-4 right-4 p-2.5 bg-white/90 hover:bg-white hover:text-black text-zinc-600 rounded-full border border-zinc-200/80 shadow-sm transition-all"
              title="Copy link"
            >
              <FiShare2 className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Right Column: Product details */}
        <section className="lg:col-span-5 flex flex-col">
          {/* Brand and category */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
              {product.category}
            </span>
            <span className="text-[11px] font-bold text-zinc-500 bg-zinc-100 border border-zinc-200/50 px-2.5 py-0.5 rounded-full">
              UrbanWear Co.
            </span>
          </div>

          {/* Title */}
          <h1 className="text-2xl md:text-3xl font-black text-zinc-900 leading-tight mb-3">
            {product.name}
          </h1>

          {/* Rating Summary */}
          <div className="flex items-center gap-3 pb-4 border-b border-zinc-200/60 mb-5">
            <div className="flex items-center gap-1">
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
              <span className="text-sm font-bold text-zinc-800 ml-1">{product.rating}</span>
            </div>
            <span className="w-1 h-1 rounded-full bg-zinc-300" />
            <button
              onClick={() => {
                setActiveTab('Reviews');
                document.getElementById('details-tabs-section').scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-xs font-bold text-zinc-500 hover:text-black transition-colors"
            >
              {reviews.length} Verified Reviews
            </button>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 mb-5">
            {product.discountPercent > 0 ? (
              <>
                <span className="text-3xl font-black text-zinc-955">
                  {formatPrice(discountedPrice)}
                </span>
                <span className="text-base text-zinc-400 line-through">
                  {formatPrice(product.price)}
                </span>
              </>
            ) : (
              <span className="text-3xl font-black text-zinc-955">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {/* Stock details */}
          <div className="mb-6">
            {product.stock === 0 ? (
              <span className="text-xs font-bold text-rose-500 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-100">
                Out of Stock
              </span>
            ) : product.stock <= 5 ? (
              <span className="text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-100">
                Low Stock (Only {product.stock} items left)
              </span>
            ) : (
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
                In Stock (Ready to Ship)
              </span>
            )}
          </div>

          {/* Colors Selection */}
          <div className="mb-5">
            <h3 className="text-xs font-bold text-zinc-800 uppercase tracking-wider mb-2.5">
              Color: <span className="text-zinc-500 font-semibold">{selectedColor}</span>
            </h3>
            <div className="flex items-center gap-3">
              {COLORS.map((col) => {
                const isActive = selectedColor === col.name;
                return (
                  <button
                    key={col.name}
                    onClick={() => setSelectedColor(col.name)}
                    style={{ backgroundColor: col.hex }}
                    className={`w-8 h-8 rounded-full border transition-all relative flex items-center justify-center cursor-pointer ${
                      isActive ? 'scale-110 shadow-md ring-2 ring-black ring-offset-2' : `hover:scale-105 ${col.border}`
                    }`}
                    title={col.name}
                  >
                    {isActive && (
                      <FiCheck
                        className={`w-3.5 h-3.5 ${
                          col.name === 'White' ? 'text-black' : 'text-white'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sizes Selection */}
          <div className="mb-6">
            <h3 className="text-xs font-bold text-zinc-800 uppercase tracking-wider mb-2.5">
              Size: <span className="text-zinc-500 font-semibold">{selectedSize}</span>
            </h3>
            <div className="flex items-center gap-2.5">
              {SIZES.map((size) => {
                const isActive = selectedSize === size;
                return (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-11 h-11 border rounded-xl font-bold text-xs flex items-center justify-center cursor-pointer transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-lg hover:scale-105 ${
                      isActive
                        ? 'bg-black border-black text-white shadow-md'
                        : 'bg-white border-zinc-200 hover:border-zinc-400 text-zinc-700'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="mb-8">
            <h3 className="text-xs font-bold text-zinc-800 uppercase tracking-wider mb-2.5">
              Quantity
            </h3>
            <div className="flex items-center bg-white border border-zinc-200 rounded-xl w-32 justify-between p-1">
              <button
                onClick={handleQuantityDecrement}
                disabled={quantity <= 1}
                className="w-8 h-8 flex items-center justify-center text-zinc-500 hover:text-black disabled:opacity-30 disabled:cursor-not-allowed rounded-lg"
              >
                <FiMinus className="w-3.5 h-3.5" />
              </button>
              <span className="font-bold text-sm text-zinc-800">{quantity}</span>
              <button
                onClick={handleQuantityIncrement}
                disabled={product.stock === 0}
                className="w-8 h-8 flex items-center justify-center text-zinc-500 hover:text-black disabled:opacity-30 disabled:cursor-not-allowed rounded-lg"
              >
                <FiPlus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Purchase Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleAddToCart}
              disabled={isAddingToCart || product.stock === 0}
              className={`flex-grow flex items-center justify-center gap-2 font-bold py-4 px-6 rounded-2xl shadow-md cursor-pointer transition-all duration-500 ease-out ${
                product.stock === 0
                  ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                  : 'bg-black text-white hover:bg-zinc-800 hover:-translate-y-1 hover:shadow-lg hover:scale-[1.015] active:scale-[0.98]'
              }`}
            >
              {isAddingToCart ? (
                <FiCheck className="w-5 h-5 animate-bounce" />
              ) : (
                <FiShoppingBag className="w-5 h-5" />
              )}
              <span>{isAddingToCart ? 'Added!' : 'Add to Cart'}</span>
            </button>

            <button
              onClick={handleBuyNow}
              disabled={isBuyingNow || product.stock === 0}
              className={`flex-grow flex items-center justify-center font-bold py-4 px-6 rounded-2xl shadow-md cursor-pointer transition-all duration-500 ease-out ${
                product.stock === 0
                  ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                  : 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200 border border-zinc-200 hover:-translate-y-1 hover:shadow-lg hover:scale-[1.015] active:scale-[0.98]'
              }`}
            >
              <span>{isBuyingNow ? 'Ordering...' : 'Buy Now'}</span>
            </button>

            <button
              onClick={handleWishlistToggle}
              className={`p-4 border rounded-2xl shadow-sm transition-all duration-300 ${
                isWishlisted
                  ? 'bg-rose-50 border-rose-100 text-rose-500 scale-105'
                  : 'bg-white hover:bg-zinc-50 border-zinc-200 text-zinc-700 hover:text-rose-500'
              }`}
              aria-label="Wishlist"
            >
              <FiHeart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3 border-t border-zinc-200/60 pt-6 mt-6">
            <div className="flex flex-col items-center text-center p-2">
              <FiTruck className="w-5 h-5 text-zinc-700 mb-1" />
              <span className="text-[10px] font-bold text-zinc-800">Free Express Delivery</span>
            </div>
            <div className="flex flex-col items-center text-center p-2">
              <FiRotateCcw className="w-5 h-5 text-zinc-700 mb-1" />
              <span className="text-[10px] font-bold text-zinc-800">30-Day Easy Returns</span>
            </div>
            <div className="flex flex-col items-center text-center p-2">
              <FiShield className="w-5 h-5 text-zinc-700 mb-1" />
              <span className="text-[10px] font-bold text-zinc-800">1-Year Brand Warranty</span>
            </div>
          </div>
        </section>
      </main>

      {/* Tabs Section (Description, Specs, Reviews) */}
      <section id="details-tabs-section" className="mt-16 bg-white border border-zinc-200 p-6 md:p-8 rounded-3xl shadow-sm">
        {/* Tab Header */}
        <div className="flex items-center gap-8 border-b border-zinc-100 pb-3 mb-6">
          {['Description', 'Specifications', 'Reviews'].map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`font-bold text-sm transition-all relative pb-3 cursor-pointer ${
                  isActive ? 'text-black' : 'text-zinc-400 hover:text-zinc-600'
                }`}
              >
                {tab}
                {isActive && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="min-h-[160px]">
          {activeTab === 'Description' && (
            <div className="prose max-w-none text-zinc-600 text-sm leading-relaxed">
              <p className="mb-4">{product.description}</p>
              <p>Designed with meticulous attention to detail, this item integrates high-quality tailoring with modern utility. Made of long-staple organic cotton, it retains structural strength and color richness even after repeated wearings. Featuring reinforced flat-lock seams and clean finishes throughout, it is built to survive seasons of wear while remaining extremely comfortable.</p>
            </div>
          )}

          {activeTab === 'Specifications' && (
            <div className="overflow-hidden border border-zinc-100 rounded-2xl max-w-xl">
              <table className="w-full text-left border-collapse text-sm">
                <tbody>
                  {Object.entries(specifications).map(([key, val], idx) => (
                    <tr key={key} className={idx % 2 === 0 ? 'bg-zinc-50/50' : 'bg-white'}>
                      <td className="p-3.5 font-bold text-zinc-500 w-1/3 border-b border-zinc-100">{key}</td>
                      <td className="p-3.5 text-zinc-800 border-b border-zinc-100 font-medium">{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'Reviews' && (
            <div className="flex flex-col gap-6">
              {reviews.map((rev, idx) => (
                <div key={idx} className="flex gap-4 pb-6 border-b border-zinc-100 last:border-0 last:pb-0">
                  <img
                    src={rev.avatar}
                    alt={rev.name}
                    className="w-10 h-10 rounded-full object-cover shadow-sm"
                  />
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="font-bold text-zinc-900 text-sm">{rev.name}</span>
                      <span className="text-[10px] font-semibold text-zinc-400">{rev.date}</span>
                    </div>
                    <div className="flex items-center gap-0.5 mb-2.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <AiFillStar
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'text-amber-400' : 'text-zinc-200'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-zinc-600 text-xs md:text-sm leading-relaxed">{rev.comment}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Related Products Slider */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1">Explore More</p>
              <h2 className="text-xl md:text-2xl font-black text-zinc-900">You May Also Like</h2>
            </div>
            <Link to="/products" className="text-xs font-bold text-zinc-500 hover:text-black border-b border-transparent hover:border-black transition-all">
              View All
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile purchase bar (Hidden on LG screens) */}
      {product.stock > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-zinc-200 p-4 flex items-center justify-between gap-4 shadow-xl">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-zinc-400 uppercase">Total Price</span>
            <span className="text-lg font-black text-zinc-950">{formatPrice(discountedPrice)}</span>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={isAddingToCart}
            className="flex-grow flex items-center justify-center gap-2 bg-black hover:bg-zinc-800 text-white font-bold text-xs py-3 px-6 rounded-xl transition-all shadow-md"
          >
            <FiShoppingBag className="w-4 h-4" />
            <span>{isAddingToCart ? 'Added' : 'Add to Cart'}</span>
          </button>
        </div>
      )}

      {/* Space spacer for sticky footer on mobile */}
      <div className="h-24 lg:hidden" />

      {/* Footer */}
      <footer className={`${styles.footer} border-t border-zinc-200/80 mt-16`}>
        <div className={styles.footerTop}>
          <div>
            <h2 className="font-extrabold text-zinc-950">UrbanWear</h2>
            <p className="text-zinc-500">Luxury fashion for modern wardrobes, curated for every season.</p>
          </div>
          <div className={styles.footerLinks}>
            <div>
              <h3 className="font-bold text-zinc-900 text-sm">Quick links</h3>
              <Link to="/products" className="text-zinc-500 hover:text-black">Products</Link>
              <Link to="/products?category=men" className="text-zinc-500 hover:text-black">Men</Link>
              <Link to="/products?category=women" className="text-zinc-500 hover:text-black">Women</Link>
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-sm">Categories</h3>
              <Link to="/products?category=jackets" className="text-zinc-500 hover:text-black">Jackets</Link>
              <Link to="/products?category=accessories" className="text-zinc-500 hover:text-black">Accessories</Link>
              <Link to="/products?category=new" className="text-zinc-500 hover:text-black">New Arrivals</Link>
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-sm">Contact</h3>
              <p className="text-zinc-500">hello@urbanwear.com</p>
              <p className="text-zinc-500">+1 800 326 467</p>
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p className="text-xs text-zinc-400">© 2026 UrbanWear. All rights reserved.</p>
          <div className={styles.socialIcons}>
            <AiOutlineFacebook className="w-5 h-5 text-zinc-700 hover:text-black cursor-pointer" />
            <AiOutlineTwitter className="w-5 h-5 text-zinc-700 hover:text-black cursor-pointer" />
            <AiOutlineInstagram className="w-5 h-5 text-zinc-700 hover:text-black cursor-pointer" />
            <AiOutlineYoutube className="w-5 h-5 text-zinc-700 hover:text-black cursor-pointer" />
          </div>
        </div>
      </footer>
    </div>
  );
}

// Navigate helper to handle 404 cleanly
function NavigateToNotFound() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/product-not-found', { replace: true });
  }, [navigate]);
  return null;
}

// Details Loading Skeleton component
function DetailsSkeleton() {
  return (
    <div className={`${styles.pageShell} bg-zinc-50/50 min-h-screen flex flex-col font-sans animate-pulse`}>
      <header className="py-6 border-b border-zinc-200 bg-white">
        <div className="flex justify-between items-center h-8">
          <div className="h-6 w-28 bg-zinc-200 rounded" />
          <div className="h-4 w-60 bg-zinc-200 rounded hidden md:block" />
          <div className="h-8 w-24 bg-zinc-200 rounded" />
        </div>
      </header>
      <div className="h-4 w-48 bg-zinc-200 rounded mt-6 mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start flex-grow">
        {/* Left Image gallery Skeleton */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="order-2 md:order-1 md:col-span-2 flex md:flex-col gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="aspect-square w-16 md:w-full bg-zinc-200 rounded-xl" />
            ))}
          </div>
          <div className="order-1 md:order-2 md:col-span-10 aspect-square bg-zinc-200 rounded-3xl" />
        </div>
        {/* Right Info Skeleton */}
        <div className="lg:col-span-5 flex flex-col gap-4 p-2">
          <div className="h-4 w-20 bg-zinc-200 rounded" />
          <div className="h-8 w-3/4 bg-zinc-200 rounded" />
          <div className="h-4 w-40 bg-zinc-200 rounded" />
          <div className="h-8 w-32 bg-zinc-200 rounded mt-2" />
          <div className="h-10 w-24 bg-zinc-200 rounded mt-2" />
          <div className="h-14 w-full bg-zinc-200 rounded mt-4" />
        </div>
      </div>
    </div>
  );
}
