import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiHeart, FiShoppingBag, FiSearch } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import styles from '../App.module.css';

const navLinks = ['Home', 'Products', 'Men', 'Women', 'New Arrivals'];

export default function Navbar({ showSearch = false }) {
  const { cartCount } = useCart();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const categoryParam = queryParams.get('category');

  const getLinkHref = (link) => {
    if (link === 'Home') return '/';
    if (link === 'Men') return '/products?category=men';
    if (link === 'Women') return '/products?category=women';
    if (link === 'New Arrivals') return '/products?category=new';
    return '/products';
  };

  const isLinkActive = (link) => {
    const path = location.pathname;
    const cleanCategory = categoryParam ? categoryParam.toLowerCase() : '';
    if (link === 'Home') {
      return path === '/';
    }
    if (link === 'Men') {
      return path === '/products' && cleanCategory === 'men';
    }
    if (link === 'Women') {
      return path === '/products' && cleanCategory === 'women';
    }
    if (link === 'New Arrivals') {
      return path === '/products' && cleanCategory === 'new';
    }
    if (link === 'Products') {
      return path === '/products' && !cleanCategory;
    }
    return false;
  };

  return (
    <header className={styles.headerShell}>
      <motion.div
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className={styles.navbar}
      >
        <Link to="/" className={styles.brand}>
          <span>Urban</span>Wear
        </Link>

        <nav className={styles.navLinks} aria-label="Primary navigation">
          {navLinks.map((link) => (
            <Link
              key={link}
              to={getLinkHref(link)}
              className={
                isLinkActive(link)
                  ? 'text-zinc-950 font-bold border-b border-black'
                  : 'text-zinc-500 hover:text-black transition-colors'
              }
            >
              {link}
            </Link>
          ))}
        </nav>

        <div className={styles.headerTools}>
          {showSearch && (
            <div className={styles.searchBox}>
              <FiSearch />
              <input type="search" placeholder="Search styles" aria-label="Search products" />
            </div>
          )}
          <Link to="/profile" className={styles.iconButton} aria-label="Profile">
            <FiUser />
          </Link>
          <button className={styles.iconButton} aria-label="Wishlist">
            <FiHeart />
            <span className={styles.counterBubble}>3</span>
          </button>
          <Link to="/cart" className={styles.iconButton} aria-label="Cart">
            <FiShoppingBag />
            {cartCount > 0 && (
              <span className={styles.counterBubble}>{cartCount}</span>
            )}
          </Link>
        </div>
      </motion.div>
    </header>
  );
}
