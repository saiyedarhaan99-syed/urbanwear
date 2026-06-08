import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiAlertTriangle, FiArrowLeft, FiShoppingBag } from 'react-icons/fi';
import styles from '../App.module.css';

export default function ProductNotFound() {
  return (
    <div className={`${styles.pageShell} bg-zinc-50 min-h-screen flex flex-col justify-between font-sans`}>
      {/* Header (Simplified) */}
      <header className={styles.headerShell}>
        <div className={styles.navbar}>
          <Link to="/" className={styles.brand}>
            <span>Urban</span>Wear
          </Link>
          <Link to="/products" className="flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-black transition-colors">
            <FiArrowLeft /> Back to Catalog
          </Link>
        </div>
      </header>

      {/* Main 404 block */}
      <main className="flex-grow flex flex-col items-center justify-center py-20 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="max-w-md w-full bg-white border border-zinc-200 p-8 rounded-3xl shadow-xl flex flex-col items-center"
        >
          <div className="p-4 bg-amber-50 rounded-full text-amber-500 mb-5 border border-amber-100 animate-bounce">
            <FiAlertTriangle className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-black text-zinc-900 mb-2">Product Not Found</h1>
          <p className="text-sm text-zinc-500 mb-8 leading-relaxed">
            The style you are looking for might have been discontinued, renamed, or is temporarily unavailable. Let's find you something else!
          </p>

          <div className="w-full flex flex-col gap-3">
            <Link
              to="/products"
              className="flex items-center justify-center gap-2 bg-black hover:bg-zinc-800 text-white font-bold text-sm py-3.5 px-6 rounded-xl transition-all shadow-md active:scale-[0.98]"
            >
              <FiShoppingBag />
              <span>Explore Products</span>
            </Link>
            <Link
              to="/"
              className="flex items-center justify-center gap-2 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-sm py-3.5 px-6 rounded-xl transition-all active:scale-[0.98]"
            >
              <span>Go to Home</span>
            </Link>
          </div>
        </motion.div>
      </main>

      {/* Footer (Simplified) */}
      <footer className="py-6 border-t border-zinc-200 text-center">
        <p className="text-xs text-zinc-400">© 2026 UrbanWear. All rights reserved.</p>
      </footer>
    </div>
  );
}
