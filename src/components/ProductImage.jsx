import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

// Premium high-quality Unsplash fallbacks for each category
const CATEGORY_FALLBACKS = {
  't-shirts': 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
  'shirts': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
  'jackets': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
  'hoodies': 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80',
  'accessories': 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80',
  'default': 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80'
};

// Simple URL validation helper
const isValidUrl = (string) => {
  if (!string || typeof string !== 'string') return false;
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
};

// Optimizes Unsplash URLs for size and quality
const optimizeImageUrl = (url, width = 600) => {
  if (!url) return '';
  if (url.includes('images.unsplash.com')) {
    try {
      const urlObj = new URL(url);
      urlObj.searchParams.set('w', width.toString());
      urlObj.searchParams.set('q', '80');
      urlObj.searchParams.set('auto', 'format');
      urlObj.searchParams.set('fit', 'crop');
      return urlObj.toString();
    } catch (_) {
      return url;
    }
  }
  return url;
};

export default function ProductImage({ src, alt, category, className = '' }) {
  const [imgSrc, setImgSrc] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const getFallback = () => {
    const key = category ? category.toLowerCase().trim() : 'default';
    return CATEGORY_FALLBACKS[key] || CATEGORY_FALLBACKS['default'];
  };

  useEffect(() => {
    setIsLoading(true);
    setHasError(false);

    if (!src || !isValidUrl(src)) {
      setImgSrc(optimizeImageUrl(getFallback()));
    } else {
      setImgSrc(optimizeImageUrl(src));
    }
  }, [src, category]);

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc("https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800");
    } else {
      setIsLoading(false);
    }
  };

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {/* Loading Skeleton */}
      {isLoading && (
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-100 via-zinc-200 to-zinc-100 bg-[length:200%_100%] animate-pulse z-10" />
      )}

      {/* Render the Image */}
      {imgSrc && (
        <motion.img
          src={imgSrc}
          alt={alt || 'Product Image'}
          loading="lazy"
          onLoad={handleLoad}
          onError={(e) => {
            e.target.src = "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800";
            handleError();
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: isLoading ? 0 : 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="w-full h-full object-cover object-center"
        />
      )}
    </div>
  );
}
