import React from 'react';
import { FiFilter, FiRefreshCw, FiChevronRight } from 'react-icons/fi';

export const CATEGORIES = ['All', 'Women', 'T-Shirts', 'Shirts', 'Jackets', 'Hoodies', 'Accessories'];

export const PRICE_RANGES = [
  { label: 'All Prices', id: 'all' },
  { label: 'Under ₹500', id: 'under-500', min: 0, max: 499 },
  { label: '₹500 – ₹1000', id: '500-1000', min: 500, max: 1000 },
  { label: '₹1000 – ₹2000', id: '1000-2000', min: 1000, max: 2000 },
  { label: 'Above ₹2000', id: 'above-2000', min: 2000, max: Infinity },
];

export const SORT_OPTIONS = [
  { label: 'Newest', id: 'newest' },
  { label: 'Price: Low to High', id: 'price_asc' },
  { label: 'Price: High to Low', id: 'price_desc' },
  { label: 'Best Selling', id: 'best_selling' },
];

export default function ProductFilters({
  selectedCategory,
  onCategoryChange,
  selectedPriceRange,
  onPriceRangeChange,
  sortBy,
  onSortByChange,
  onClearFilters,
  totalResults,
}) {
  const isFilterActive = selectedCategory !== 'All' || selectedPriceRange !== 'all' || sortBy !== 'newest';

  return (
    <div className="flex flex-col gap-6 bg-white border border-zinc-200 p-5 rounded-2xl shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
        <div className="flex items-center gap-2">
          <FiFilter className="text-zinc-800" />
          <h3 className="font-semibold text-zinc-900 text-base">Filters</h3>
          {totalResults !== undefined && (
            <span className="text-xs text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded-full font-medium">
              {totalResults}
            </span>
          )}
        </div>
        {isFilterActive && (
          <button
            onClick={onClearFilters}
            className="flex items-center gap-1.5 text-xs text-rose-500 hover:text-rose-600 transition-colors font-semibold"
          >
            <FiRefreshCw className="w-3 h-3" />
            Reset
          </button>
        )}
      </div>

      {/* Sort Section */}
      <div>
        <h4 className="font-medium text-zinc-800 text-sm mb-3">Sort By</h4>
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-sm text-zinc-800 focus:border-black focus:bg-white outline-none transition-all appearance-none cursor-pointer font-medium"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div>
        <h4 className="font-medium text-zinc-800 text-sm mb-3">Categories</h4>
        <div className="flex flex-col gap-1.5">
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => onCategoryChange(category)}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-left text-sm font-medium transition-all group ${
                  isSelected
                    ? 'bg-black text-white'
                    : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950'
                }`}
              >
                <span>{category}</span>
                <FiChevronRight
                  className={`w-4 h-4 transition-transform ${
                    isSelected ? 'text-white translate-x-0.5' : 'text-zinc-300 group-hover:text-zinc-500 group-hover:translate-x-0.5'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="font-medium text-zinc-800 text-sm mb-3">Price Range</h4>
        <div className="flex flex-col gap-2.5">
          {PRICE_RANGES.map((range) => {
            const isSelected = selectedPriceRange === range.id;
            return (
              <label
                key={range.id}
                className="flex items-center gap-3 cursor-pointer group select-none"
              >
                <div className="relative flex items-center justify-center">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={isSelected}
                    onChange={() => onPriceRangeChange(range.id)}
                    className="sr-only"
                  />
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                      isSelected
                        ? 'border-black bg-black scale-105 shadow-sm shadow-black/20'
                        : 'border-zinc-300 group-hover:border-zinc-400 bg-white'
                    }`}
                  >
                    {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                </div>
                <span
                  className={`text-sm transition-colors font-medium ${
                    isSelected ? 'text-zinc-950 font-semibold' : 'text-zinc-600 group-hover:text-zinc-950'
                  }`}
                >
                  {range.label}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
