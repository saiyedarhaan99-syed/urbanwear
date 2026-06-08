import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { motion } from 'framer-motion'
import { formatPrice } from './utils/format'
import {
  AiFillStar,
  AiOutlineFacebook,
  AiOutlineInstagram,
  AiOutlineShoppingCart,
  AiOutlineTwitter,
  AiOutlineYoutube,
} from 'react-icons/ai'
import {
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiHeart,
  FiSearch,
  FiShoppingBag,
  FiUser,
} from 'react-icons/fi'
import styles from './App.module.css'
import Navbar from './components/Navbar'

const categoryCards = [
  {
    title: 'Men',
    image:
      'https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=900&q=80',
    href: '/products?category=men',
  },
  {
    title: 'Women',
    image:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80',
    href: '/products?category=women',
  },
  {
    title: 'Shirts',
    image:
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
    href: '/products?category=shirts',
  },
  {
    title: 'T-Shirts',
    image:
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
    href: '/products?category=tshirts',
  },
  {
    title: 'Jackets',
    image:
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
    href: '/products?category=jackets',
  },
  {
    title: 'Hoodies',
    image:
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80',
    href: '/products?category=hoodies',
  },
  {
    title: 'Accessories',
    image:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80',
    href: '/products?category=accessories',
  },
]

const featuredProducts = [
  {
    name: 'Noir Tailored Jacket',
    category: 'Men',
    price: 2999,
    discount: '25% OFF',
    rating: 4.8,
    image:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Silk Essence Dress',
    category: 'Women',
    price: 2199,
    discount: '30% OFF',
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1520975886137-846fae13ab85?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Premium Knit Shirt',
    category: 'Shirts',
    price: 1299,
    discount: '20% OFF',
    rating: 4.7,
    image:
      'https://images.unsplash.com/photo-1542060742-251a1f8ddc8a?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Monochrome T-Shirt',
    category: 'T-Shirts',
    price: 799,
    discount: '15% OFF',
    rating: 4.6,
    image:
      'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Luxe Leather Jacket',
    category: 'Jackets',
    price: 3499,
    discount: '40% OFF',
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1495121605193-b116b5b9c5d5?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Essential Tote Bag',
    category: 'Accessories',
    price: 899,
    discount: '10% OFF',
    rating: 4.5,
    image:
      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Sophisticated Blazer',
    category: 'Men',
    price: 2799,
    discount: '35% OFF',
    rating: 4.8,
    image:
      'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Minimalist Sneakers',
    category: 'Women',
    price: 1599,
    discount: '18% OFF',
    rating: 4.6,
    image:
      'https://images.unsplash.com/photo-1528701800486-2d0048a687d4?auto=format&fit=crop&w=900&q=80',
  },
]

const arrivals = [
  {
    name: 'Urban Suiting',
    price: 4499,
    image:
      'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Couture Shirt',
    price: 1199,
    image:
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Flow Satin Dress',
    price: 1999,
    image:
      'https://images.unsplash.com/photo-1521334884684-d80222895322?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Contrast Bomber',
    price: 2899,
    image:
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Elegant Slip-On',
    price: 1399,
    image:
      'https://images.unsplash.com/photo-1542293787938-c9e299b880b2?auto=format&fit=crop&w=900&q=80',
  },
]

const testimonials = [
  {
    name: 'Aria Collins',
    text: 'UrbanWear redefined my wardrobe with bold silhouettes and effortless luxury.',
    rating: 5,
    avatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
  },
  {
    name: 'Mason Reed',
    text: 'The fit, finish, and premium feel make every piece a joy to wear.',
    rating: 4,
    avatar:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
  },
  {
    name: 'Lena Hart',
    text: 'A polished shopping experience with bold styles and luxe details.',
    rating: 5,
    avatar:
      'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?auto=format&fit=crop&w=200&q=80',
  },
]

const instagramImages = [
  'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80',
]

function CategoryImage({ src, title }) {
  const [isLoading, setIsLoading] = useState(true)

  return (
    <div className="relative w-full h-full bg-zinc-100 overflow-hidden">
      {isLoading && (
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-100 via-zinc-200 to-zinc-100 bg-[length:200%_100%] animate-pulse z-10" />
      )}
      <img
        src={src}
        alt={title}
        loading="lazy"
        onLoad={() => setIsLoading(false)}
        onError={(e) => {
          e.target.src = "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=1200";
          setIsLoading(false);
        }}
        className="w-full h-full object-cover object-center"
      />
    </div>
  )
}

function AnimatedStars({ count }) {
  return (
    <div className={styles.rating} aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <AiFillStar
          key={index}
          className={index < count ? styles.starActive : styles.starInactive}
        />
      ))}
    </div>
  )
}

function CountdownTimer() {
  const calculateTime = () => {
    const target = new Date()
    target.setDate(target.getDate() + 12)
    target.setHours(23, 59, 59)
    const now = new Date()
    const diff = Math.max(target - now, 0)
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    }
  }

  const [timeLeft, setTimeLeft] = useState(calculateTime())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(calculateTime())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className={styles.countdown}>
      {Object.entries(timeLeft).map(([label, value]) => (
        <div key={label} className={styles.countdownSegment}>
          <span>{String(value).padStart(2, '0')}</span>
          <small>{label}</small>
        </div>
      ))}
    </div>
  )
}

function ProductCard({ product }) {
  const imageSrc = product.image || product.imageUrl || (Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : null) || product.thumbnail || "";
  
  return (
    <motion.article
      className={`${styles.productCard} transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-2xl hover:shadow-zinc-950/10 hover:border-zinc-300/80`}
      tabIndex={0}
    >
      <div className={styles.productImageWrap}>
        <img
          src={imageSrc}
          alt={product.name}
          className={styles.productImage}
          onError={(e) => {
            e.target.src = "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800";
          }}
        />
        <span className={styles.discountBadge}>{product.discount}</span>
        <button className={styles.wishlistButton} aria-label="Add to wishlist">
          <FiHeart />
        </button>
      </div>
      <div className={styles.productInfo}>
        <p className={styles.productCategory}>{product.category}</p>
        <h3 className={styles.productName}>{product.name}</h3>
        <div className={styles.productMeta}>
          <strong>{formatPrice(product.price)}</strong>
          <AnimatedStars count={Math.round(product.rating)} />
        </div>
        <div className={styles.productActions}>
          <button className={styles.quickViewButton}>Quick View</button>
          <button className={styles.cartButton} aria-label="Add to cart">
            <FiShoppingBag /> Add to Cart
          </button>
        </div>
      </div>
    </motion.article>
  )
}

function HomePage() {
  const [activeArrival, setActiveArrival] = useState(0)
  const [activeReview, setActiveReview] = useState(0)
  const { cartCount } = useCart()

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveReview((current) => (current + 1) % testimonials.length)
    }, 5000)
    return () => window.clearInterval(interval)
  }, [])

  const visibleArrivals = useMemo(
    () => arrivals.slice(activeArrival, activeArrival + 3),
    [activeArrival],
  )

  const slideLeft = () => {
    setActiveArrival((prev) => (prev - 1 + arrivals.length) % arrivals.length)
  }

  const slideRight = () => {
    setActiveArrival((prev) => (prev + 1) % arrivals.length)
  }

  return (
    <main className={styles.pageShell}>
      <Navbar showSearch={true} />

      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className={styles.heroLabel}
          >
            Luxury Fashion
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
          >
            Premium Fashion Collection 2026
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className={styles.heroSubtitle}
          >
            Discover the latest trends in fashion with elevated silhouettes and timeless essentials.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35 }}
            className={styles.heroActions}
          >
            <Link to="/products" className={styles.ctaPrimary}>
              Shop Now <FiArrowRight />
            </Link>
            <button className={styles.ctaSecondary} type="button">
              Explore Collection
            </button>
          </motion.div>
        </div>
      </section>

      <section className={styles.section}> 
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionLabel}>Shop by category</p>
            <h2>Explore curated collections</h2>
          </div>
          <Link to="/products" className={styles.sectionLink}>
            View all
          </Link>
        </div>
        <div className={styles.categoryGrid}>
          {categoryCards.map((card) => (
            <motion.a
              whileHover={{ scale: 1.02 }}
              key={card.title}
              href={card.href}
              className={`${styles.categoryCard} aspect-[4/5] w-full`}
            >
              <CategoryImage src={card.image} title={card.title} />
              <div className={styles.categoryOverlay}>
                <span>{card.title}</span>
              </div>
            </motion.a>
          ))}
        </div>
      </section>

      <section className={styles.section}> 
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionLabel}>Featured selection</p>
            <h2>Signature pieces for every wardrobe</h2>
          </div>
          <Link to="/products" className={styles.sectionLink}>
            Browse all
          </Link>
        </div>
        <div className={styles.featuredGrid}>
          {featuredProducts.map((product) => (
            <ProductCard key={product.name} product={product} />
          ))}
        </div>
      </section>

      <section className={styles.offerSection}>
        <div className={styles.offerDetails}>
          <p className={styles.offerTag}>Summer Sale Up To 50% OFF</p>
          <h2>Refresh your style with luxe essentials.</h2>
          <p className={styles.offerText}>
            Save on elevated pieces from our premium collection before summer ends.
          </p>
          <CountdownTimer />
          <button className={styles.ctaPrimary}>Shop Now</button>
        </div>
        <div className={styles.offerVisual}>
          <img
            src="https://images.unsplash.com/photo-1518459031867-a89b944bffe4?auto=format&fit=crop&w=1000&q=80"
            alt="Summer promo"
          />
        </div>
      </section>

      <section className={styles.section}> 
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionLabel}>Just landed</p>
            <h2>New arrivals in motion</h2>
          </div>
          <div className={styles.sliderControls}>
            <button onClick={slideLeft} aria-label="Previous arrivals">
              <FiChevronLeft />
            </button>
            <button onClick={slideRight} aria-label="Next arrivals">
              <FiChevronRight />
            </button>
          </div>
        </div>
        <div className={styles.arrivalsTrack}>
          {visibleArrivals.map((item) => (
            <motion.article
              whileHover={{ scale: 1.02 }}
              key={item.name}
              className={styles.arrivalCard}
            >
              <img src={item.image} alt={item.name} />
              <div>
                <p>{item.name}</p>
                <strong>{formatPrice(item.price)}</strong>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className={styles.benefitSection}>
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionLabel}>Why choose UrbanWear</p>
            <h2>Premium service, modern luxury.</h2>
          </div>
        </div>
        <div className={styles.benefitsGrid}>
          {[
            { title: 'Premium Quality', detail: 'Crafted with fine materials and precise tailoring.' },
            { title: 'Fast Delivery', detail: 'Express shipping for the season’s best pieces.' },
            { title: 'Secure Payments', detail: 'Trusted checkout with encrypted payments.' },
            { title: 'Easy Returns', detail: 'Flexible returns for a stress-free shopping experience.' },
          ].map((item) => (
            <motion.div
              key={item.title}
              whileHover={{ y: -6 }}
              className={styles.benefitCard}
            >
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionLabel}>Testimonials</p>
            <h2>What our customers love</h2>
          </div>
        </div>
        <div className={styles.testimonialSlider}>
          {testimonials.map((review, index) => (
            <motion.article
              key={review.name}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: index === activeReview ? 1 : 0.35, y: index === activeReview ? 0 : 24 }}
              transition={{ duration: 0.6 }}
              className={
                index === activeReview
                  ? styles.testimonialCardActive
                  : styles.testimonialCard
              }
              aria-hidden={index !== activeReview}
            >
              <div className={styles.testimonialHeader}>
                <img src={review.avatar} alt={review.name} />
                <div>
                  <h3>{review.name}</h3>
                  <AnimatedStars count={review.rating} />
                </div>
              </div>
              <p>{review.text}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className={styles.newsletterSection}>
        <div className={styles.newsletterContent}>
          <div>
            <p>Stay in the loop</p>
            <h2>Subscribe for exclusive offers</h2>
          </div>
          <form className={styles.newsletterForm}>
            <input type="email" placeholder="Enter your email" aria-label="Email subscription" />
            <button type="submit">Subscribe</button>
          </form>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionLabel}>Instagram</p>
            <h2>Discover styling inspiration</h2>
          </div>
          <div className={styles.socialMeta}>
            <AiOutlineInstagram />
            <span>@urbanwear</span>
          </div>
        </div>
        <div className={styles.instagramGrid}>
          {instagramImages.map((src, index) => (
            <motion.div key={index} whileHover={{ scale: 1.03 }} className={styles.instagramItem}>
              <img src={src} alt={`Instagram style ${index + 1}`} />
            </motion.div>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerTop}>
          <div>
            <h2>UrbanWear</h2>
            <p>Luxury fashion for modern wardrobes, curated for every season.</p>
          </div>
          <div className={styles.footerLinks}>
            <div>
              <h3>Quick links</h3>
              <Link to="/products">Products</Link>
              <Link to="/products?category=men">Men</Link>
              <Link to="/products?category=women">Women</Link>
            </div>
            <div>
              <h3>Categories</h3>
              <Link to="/products?category=jackets">Jackets</Link>
              <Link to="/products?category=accessories">Accessories</Link>
              <Link to="/products?category=new">New Arrivals</Link>
            </div>
            <div>
              <h3>Contact</h3>
              <p>hello@urbanwear.com</p>
              <p>+1 800 326 467</p>
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© 2026 UrbanWear. All rights reserved.</p>
          <div className={styles.socialIcons}>
            <AiOutlineFacebook />
            <AiOutlineTwitter />
            <AiOutlineInstagram />
            <AiOutlineYoutube />
          </div>
        </div>
      </footer>
    </main>
  )
}

import Products from './pages/Products'
import ProductDetails from './pages/ProductDetails'
import ProductNotFound from './pages/ProductNotFound'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'

import { AuthProvider } from './context/AuthContext'
import { CartProvider, useCart } from './context/CartContext'
import ProtectedRoute from './components/ProtectedRoute'
import GuestRoute from './components/GuestRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import Profile from './pages/Profile'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/product-not-found" element={<ProductNotFound />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
            
            {/* Guest Auth Routes */}
            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
            <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
            
            {/* Protected Customer Routes */}
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

            <Route path="*" element={<HomePage />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
