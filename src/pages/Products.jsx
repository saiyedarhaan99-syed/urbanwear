import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';

// Icons
import {
  FiSearch,
  FiUser,
  FiHeart,
  FiShoppingBag,
  FiSliders,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiArrowUpRight,
} from 'react-icons/fi';
import {
  AiOutlineFacebook,
  AiOutlineTwitter,
  AiOutlineInstagram,
  AiOutlineYoutube,
} from 'react-icons/ai';

// Components
import SearchBar from '../components/SearchBar';
import ProductFilters, { PRICE_RANGES } from '../components/ProductFilters';
import ProductGrid from '../components/ProductGrid';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';

// Reusable styles matching index.css / App.module.css
import styles from '../App.module.css';

const navLinks = ['Home', 'Products', 'Men', 'Women', 'New Arrivals'];
const itemsPerPage = 8;

export default function Products() {
  const products = useQuery(api.products.getAll);
  const [searchParams, setSearchParams] = useSearchParams();
  const { cartCount } = useCart();

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const location = useLocation();

  // Sync Category from URL query parameter (e.g., /products?category=shirts)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const categoryParam = params.get('category');
    if (categoryParam) {
      const categoryMapping = {
        men: 'jackets', // Map gender tags to category types in our seed data
        women: 'women', // Map women directly to women category filter
        shirts: 'shirts',
        tshirts: 't-shirts',
        jackets: 'jackets',
        accessories: 'accessories',
        hoodies: 'hoodies',
      };
      const mapped = categoryMapping[categoryParam.toLowerCase()];
      const searchVal = mapped || categoryParam;
      
      const originalCategory = ['All', 'Women', 'T-Shirts', 'Shirts', 'Jackets', 'Hoodies', 'Accessories'].find(
        (cat) => cat.toLowerCase() === searchVal.toLowerCase()
      );
      setSelectedCategory(originalCategory || 'All');
    } else {
      setSelectedCategory('All');
    }
  }, [location.search]);

  const handleCategoryChange = (category) => {
    const newParams = new URLSearchParams(location.search);
    if (category === 'All') {
      newParams.delete('category');
    } else {
      newParams.set('category', category.toLowerCase());
    }
    setSearchParams(newParams);
  };

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedPriceRange, sortBy]);

  // Filter and Sort logic
  const filteredAndSortedProducts = useMemo(() => {
    if (!products) return [];

    let result = [...products];

    // 1. Search term filter
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)
      );
    }

    // 2. Category filter
    if (selectedCategory !== 'All') {
      result = result.filter(
        (p) => p.category.toLowerCase().includes(selectedCategory.toLowerCase())
      );
    }

    // 3. Price range filter
    if (selectedPriceRange !== 'all') {
      const range = PRICE_RANGES.find((r) => r.id === selectedPriceRange);
      if (range) {
        result = result.filter((p) => {
          const finalPrice = Math.round(p.price * (1 - p.discountPercent / 100));
          return finalPrice >= range.min && finalPrice <= range.max;
        });
      }
    }

    // 4. Sorting logic
    if (sortBy === 'newest') {
      result.sort((a, b) => b._creationTime - a._creationTime);
    } else if (sortBy === 'price_asc') {
      result.sort((a, b) => {
        const priceA = Math.round(a.price * (1 - a.discountPercent / 100));
        const priceB = Math.round(b.price * (1 - b.discountPercent / 100));
        return priceA - priceB;
      });
    } else if (sortBy === 'price_desc') {
      result.sort((a, b) => {
        const priceA = Math.round(a.price * (1 - a.discountPercent / 100));
        const priceB = Math.round(b.price * (1 - b.discountPercent / 100));
        return priceB - priceA;
      });
    } else if (sortBy === 'best_selling') {
      result.sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0));
    }

    return result;
  }, [products, searchTerm, selectedCategory, selectedPriceRange, sortBy]);

  // Pagination calculations
  const totalItems = filteredAndSortedProducts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedProducts.slice(start, start + itemsPerPage);
  }, [filteredAndSortedProducts, currentPage]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedPriceRange('all');
    setSortBy('newest');
    setCurrentPage(1);
    setSearchParams({});
  };

  const handlePageChange = (pageNum) => {
    if (pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
      window.scrollTo({ top: 300, behavior: 'smooth' });
    }
  };

  return (
    <div className={`${styles.pageShell} bg-zinc-50/50 min-h-screen flex flex-col font-sans`}>
      {/* Toast Notification Container */}
      <Toaster position="top-right" reverseOrder={false} />

      {/* Header */}
      <Navbar />

      {/* Hero Banner Section */}
      <section className="bg-black text-white rounded-3xl overflow-hidden mt-6 mb-8 py-12 px-8 md:px-12 relative flex flex-col justify-center min-h-[180px] md:min-h-[220px]">
        {/* Subtle geometric design elements in background */}
        <div className="absolute inset-0 bg-radial-gradient(circle at top right, rgba(255,255,255,0.06), transparent 60%)" />
        <div className="relative z-10">
          <p className="text-amber-400 text-xs font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
            <span>UrbanWear Premium</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">
            The Premium Collection
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm max-w-lg leading-relaxed">
            Elevated essentials and signature silhouettes crafted with top-tier fabrics and timeless designs.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col gap-6">
        {/* Top Controls: Search Bar & Count Summary */}
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between pb-2">
          {/* Breadcrumbs & Count */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
              <Link to="/" className="hover:text-black transition-colors">Home</Link>
              <span>/</span>
              <span className="text-zinc-800">Products</span>
            </div>
            <p className="text-xs text-zinc-500 font-semibold">
              Showing <span className="text-black">{totalItems > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to{' '}
              <span className="text-black">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of{' '}
              <span className="text-black">{totalItems}</span> styles
            </p>
          </div>

          {/* SearchBar and Mobile Filters Trigger */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              onClear={() => setSearchTerm('')}
            />

            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setIsMobileFiltersOpen(true)}
              className="lg:hidden flex items-center justify-center gap-2 bg-white border border-zinc-200 px-4 py-3 rounded-xl text-zinc-700 hover:text-black font-semibold text-sm shadow-sm transition-all active:scale-95 shrink-0"
            >
              <FiSliders className="w-4 h-4" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Layout Grid: Sidebar (Desktop Filters) & Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Desktop Filters Sidebar */}
          <aside className="hidden lg:block lg:col-span-1 sticky top-24 z-20">
            <ProductFilters
              selectedCategory={selectedCategory}
              onCategoryChange={handleCategoryChange}
              selectedPriceRange={selectedPriceRange}
              onPriceRangeChange={setSelectedPriceRange}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              onClearFilters={handleResetFilters}
              totalResults={totalItems}
            />
          </aside>

          {/* Product Cards Container */}
          <div className="lg:col-span-3 flex flex-col gap-8">
            <ProductGrid
              products={paginatedProducts}
              isLoading={products === undefined}
              onResetFilters={handleResetFilters}
            />

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <nav className="flex items-center justify-center gap-2 mt-4 pt-6 border-t border-zinc-200/60" aria-label="Pagination">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`p-2.5 rounded-xl border transition-all ${
                    currentPage === 1
                      ? 'border-zinc-100 text-zinc-300 cursor-not-allowed'
                      : 'border-zinc-200 hover:bg-black hover:text-white text-zinc-700 active:scale-95'
                  }`}
                  aria-label="Previous Page"
                >
                  <FiChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }).map((_, i) => {
                  const pageNum = i + 1;
                  const isCurrent = pageNum === currentPage;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-10 h-10 rounded-xl border font-bold text-xs transition-all ${
                        isCurrent
                          ? 'bg-black border-black text-white shadow-sm'
                          : 'border-zinc-200 hover:bg-zinc-100 text-zinc-700 active:scale-95'
                      }`}
                      aria-current={isCurrent ? 'page' : undefined}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`p-2.5 rounded-xl border transition-all ${
                    currentPage === totalPages
                      ? 'border-zinc-100 text-zinc-300 cursor-not-allowed'
                      : 'border-zinc-200 hover:bg-black hover:text-white text-zinc-700 active:scale-95'
                  }`}
                  aria-label="Next Page"
                >
                  <FiChevronRight className="w-4 h-4" />
                </button>
              </nav>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Filters Drawer Modal */}
      <AnimatePresence>
        {isMobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex items-end justify-center">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileFiltersOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />

            {/* Sliding Panel */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-full max-h-[85vh] bg-white rounded-t-3xl overflow-y-auto p-5 z-10 shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-100">
                <span className="font-bold text-zinc-900 text-base">Filter & Sort</span>
                <button
                  onClick={() => setIsMobileFiltersOpen(false)}
                  className="p-1.5 bg-zinc-100 hover:bg-zinc-200 rounded-full text-zinc-600 transition-colors"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>

              {/* Filters content inside drawer */}
              <div className="flex-grow">
                <ProductFilters
                  selectedCategory={selectedCategory}
                  onCategoryChange={handleCategoryChange}
                  selectedPriceRange={selectedPriceRange}
                  onPriceRangeChange={setSelectedPriceRange}
                  sortBy={sortBy}
                  onSortByChange={setSortBy}
                  onClearFilters={handleResetFilters}
                  totalResults={totalItems}
                />
              </div>

              <div className="mt-6 pt-4 border-t border-zinc-100 flex items-center justify-center">
                <button
                  onClick={() => setIsMobileFiltersOpen(false)}
                  className="w-full bg-black text-white font-bold text-sm py-3.5 rounded-xl shadow-md cursor-pointer hover:bg-zinc-800 transition-all active:scale-95"
                >
                  Apply & Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer (identical to home page for brand coherence) */}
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
