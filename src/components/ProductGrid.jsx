import React from 'react';
import ProductCard from './ProductCard';
import { FiInbox, FiRefreshCw } from 'react-icons/fi';

export default function ProductGrid({ products, isLoading, onResetFilters }) {
  // Skeleton Loader for premium UX
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col bg-white border border-zinc-200 rounded-2xl overflow-hidden p-4 gap-4 animate-pulse shadow-sm"
          >
            {/* Image Skeleton */}
            <div className="aspect-square w-full bg-zinc-200 rounded-xl" />
            {/* Tag & Rating */}
            <div className="flex justify-between items-center">
              <div className="h-3 w-16 bg-zinc-200 rounded" />
              <div className="h-3 w-10 bg-zinc-200 rounded" />
            </div>
            {/* Title */}
            <div className="h-4 w-3/4 bg-zinc-200 rounded" />
            {/* Stock status */}
            <div className="h-3.5 w-20 bg-zinc-200 rounded" />
            {/* Footer */}
            <div className="flex justify-between items-center mt-auto pt-3 border-t border-zinc-100">
              <div className="h-5 w-16 bg-zinc-200 rounded" />
              <div className="h-8 w-16 bg-zinc-200 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Empty State
  if (!products || products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white border border-zinc-200 rounded-2xl shadow-sm">
        <div className="p-4 bg-zinc-50 rounded-full text-zinc-400 mb-4 border border-zinc-100">
          <FiInbox className="w-10 h-10" />
        </div>
        <h3 className="text-lg font-bold text-zinc-900 mb-1">No products found</h3>
        <p className="text-sm text-zinc-500 max-w-sm mb-6">
          We couldn't find any products matching your current filters. Try resetting them or looking for another keyword.
        </p>
        {onResetFilters && (
          <button
            onClick={onResetFilters}
            className="flex items-center gap-2 bg-black hover:bg-zinc-800 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <FiRefreshCw className="w-4 h-4" />
            Clear Filters
          </button>
        )}
      </div>
    );
  }

  // Grid
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <div key={product._id} className="h-full">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
