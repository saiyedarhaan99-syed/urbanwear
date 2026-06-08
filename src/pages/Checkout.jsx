import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/format';
import ProductImage from '../components/ProductImage';
import Navbar from '../components/Navbar';
import { Toaster, toast } from 'react-hot-toast';
import {
  FiLock,
  FiCreditCard,
  FiUser,
  FiMapPin,
  FiMail,
  FiPhone,
  FiCheckCircle,
  FiShoppingBag,
  FiArrowRight,
  FiArrowLeft,
  FiFileText,
  FiSmartphone,
  FiTruck,
} from 'react-icons/fi';
import styles from '../App.module.css';

export default function Checkout() {
  const { cartItems, cartCount, clearAllCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Form States
  const [shippingInfo, setShippingInfo] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: '',
    zip: '',
  });

  const [paymentInfo, setPaymentInfo] = useState({
    cardName: user?.name || '',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('razorpay'); // 'razorpay' | 'gpay' | 'cod'
  const [finalPaymentMethod, setFinalPaymentMethod] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [orderId, setOrderId] = useState('');

  // Calculations
  const subtotal = useMemo(() => {
    return cartItems.reduce((acc, item) => {
      const finalPrice = Math.round(item.product.price * (1 - item.product.discountPercent / 100));
      return acc + finalPrice * item.quantity;
    }, 0);
  }, [cartItems]);

  const shipping = subtotal >= 999 ? 0 : 99;
  const gst = Math.round(subtotal * 0.18);
  const grandTotal = subtotal > 0 ? subtotal + shipping + gst : 0;

  // Final summary copies for receipt (in case cart clears)
  const [finalOrderSummary, setFinalOrderSummary] = useState({
    items: [],
    subtotal: 0,
    shipping: 0,
    gst: 0,
    grandTotal: 0,
  });

  const handleInputChange = (e, formType) => {
    const { name, value } = e.target;
    if (formType === 'shipping') {
      setShippingInfo((prev) => ({ ...prev, [name]: value }));
    } else {
      setPaymentInfo((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }

    // Basic validation
    if (!shippingInfo.name || !shippingInfo.address || !shippingInfo.city || !shippingInfo.zip) {
      toast.error('Please complete all shipping address fields.');
      return;
    }

    if (paymentMethod === 'razorpay') {
      if (!paymentInfo.cardNumber || !paymentInfo.cardExpiry || !paymentInfo.cardCvc) {
        toast.error('Please complete your credit card payment details.');
        return;
      }
    }

    setIsProcessing(true);

    // Save summary details to display on the receipt
    setFinalOrderSummary({
      items: [...cartItems],
      subtotal,
      shipping,
      gst,
      grandTotal,
    });
    setFinalPaymentMethod(paymentMethod);

    // Simulate secure network transaction
    setTimeout(() => {
      const generatedOrderId = 'UW-' + Math.floor(100000 + Math.random() * 900000);
      setOrderId(generatedOrderId);
      setIsProcessing(false);
      setIsCompleted(true);
      clearAllCart();
      toast.success('Payment verified! Order placed successfully.', {
        icon: '🎉',
        style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
      });
    }, 2500);
  };

  // Redirect to products if checkout is visited with an empty cart and not completed
  if (cartItems.length === 0 && !isCompleted && !isProcessing) {
    return (
      <div className={`${styles.pageShell} min-h-screen flex flex-col font-sans justify-center items-center`}>
        <Navbar />
        <div className="text-center py-20">
          <FiShoppingBag className="w-16 h-16 text-zinc-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-zinc-800 mb-2">Checkout is Unavailable</h2>
          <p className="text-zinc-550 text-sm mb-6">Your cart is currently empty. Add products to get started.</p>
          <Link to="/products" className="bg-black hover:bg-zinc-800 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md">
            Go to Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.pageShell} bg-zinc-50/50 min-h-screen flex flex-col font-sans`}>
      <Toaster position="top-right" reverseOrder={false} />
      <Navbar />

      {/* Header Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 py-4 mt-2">
        <Link to="/" className="hover:text-black">Home</Link>
        <span>/</span>
        <Link to="/cart" className="hover:text-black">Shopping Cart</Link>
        <span>/</span>
        <span className="text-zinc-800">Checkout</span>
      </div>

      <AnimatePresence mode="wait">
        {!isCompleted ? (
          <motion.div
            key="checkout-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16"
          >
            {/* Left Column: Checkout Forms */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              {/* Shipping Address Card */}
              <div className="bg-white border border-zinc-200 rounded-3xl p-6 md:p-8 shadow-sm">
                <h2 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
                  <FiMapPin className="text-zinc-500" />
                  <span>Shipping Address</span>
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Full Name</label>
                    <div className="relative">
                      <FiUser className="absolute left-3.5 top-3.5 text-zinc-400" />
                      <input
                        type="text"
                        name="name"
                        required
                        value={shippingInfo.name}
                        onChange={(e) => handleInputChange(e, 'shipping')}
                        placeholder="John Doe"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-4 py-3 text-xs font-medium text-zinc-800 focus:border-black focus:bg-white outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <FiMail className="absolute left-3.5 top-3.5 text-zinc-400" />
                      <input
                        type="email"
                        name="email"
                        required
                        value={shippingInfo.email}
                        onChange={(e) => handleInputChange(e, 'shipping')}
                        placeholder="john@example.com"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-4 py-3 text-xs font-medium text-zinc-800 focus:border-black focus:bg-white outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Street Address</label>
                    <input
                      type="text"
                      name="address"
                      required
                      value={shippingInfo.address}
                      onChange={(e) => handleInputChange(e, 'shipping')}
                      placeholder="123 Luxury Avenue, Suite 101"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs font-medium text-zinc-800 focus:border-black focus:bg-white outline-none transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">City</label>
                    <input
                      type="text"
                      name="city"
                      required
                      value={shippingInfo.city}
                      onChange={(e) => handleInputChange(e, 'shipping')}
                      placeholder="Mumbai"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs font-medium text-zinc-800 focus:border-black focus:bg-white outline-none transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">ZIP / Postal Code</label>
                    <input
                      type="text"
                      name="zip"
                      required
                      value={shippingInfo.zip}
                      onChange={(e) => handleInputChange(e, 'shipping')}
                      placeholder="400001"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs font-medium text-zinc-800 focus:border-black focus:bg-white outline-none transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Phone Number</label>
                    <div className="relative">
                      <FiPhone className="absolute left-3.5 top-3.5 text-zinc-400" />
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={shippingInfo.phone}
                        onChange={(e) => handleInputChange(e, 'shipping')}
                        placeholder="+91 98765 43210"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-4 py-3 text-xs font-medium text-zinc-800 focus:border-black focus:bg-white outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method Selector & Interactive Option Cards */}
              <div className="bg-white border border-zinc-200 rounded-3xl p-6 md:p-8 shadow-sm">
                <h2 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
                  <FiCreditCard className="text-zinc-500" />
                  <span>Choose Payment Method</span>
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  {/* Option Card: Razorpay */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('razorpay')}
                    className={`text-left cursor-pointer border-2 rounded-2xl p-5 flex flex-col gap-3.5 transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-xl outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 ${
                      paymentMethod === 'razorpay'
                        ? 'border-black bg-zinc-50/50 shadow-xl -translate-y-1.5'
                        : 'border-zinc-200 bg-white hover:border-zinc-350 shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
                        <FiCreditCard className="w-5 h-5" />
                      </div>
                      <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'razorpay' ? 'border-black bg-black' : 'border-zinc-300'
                      }`}>
                        {paymentMethod === 'razorpay' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900 text-sm">Razorpay</h4>
                      <p className="text-[10px] text-zinc-500 font-semibold mt-0.5">Cards, UPI, NetBanking</p>
                    </div>
                  </button>

                  {/* Option Card: Google Pay */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('gpay')}
                    className={`text-left cursor-pointer border-2 rounded-2xl p-5 flex flex-col gap-3.5 transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-xl outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 ${
                      paymentMethod === 'gpay'
                        ? 'border-black bg-zinc-50/50 shadow-xl -translate-y-1.5'
                        : 'border-zinc-200 bg-white hover:border-zinc-350 shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
                        <FiSmartphone className="w-5 h-5" />
                      </div>
                      <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'gpay' ? 'border-black bg-black' : 'border-zinc-300'
                      }`}>
                        {paymentMethod === 'gpay' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900 text-sm">Google Pay</h4>
                      <p className="text-[10px] text-zinc-500 font-semibold mt-0.5">Fast & Secure UPI</p>
                    </div>
                  </button>

                  {/* Option Card: Cash on Delivery */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`text-left cursor-pointer border-2 rounded-2xl p-5 flex flex-col gap-3.5 transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-xl outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 ${
                      paymentMethod === 'cod'
                        ? 'border-black bg-zinc-50/50 shadow-xl -translate-y-1.5'
                        : 'border-zinc-200 bg-white hover:border-zinc-350 shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                        <FiTruck className="w-5 h-5" />
                      </div>
                      <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'cod' ? 'border-black bg-black' : 'border-zinc-300'
                      }`}>
                        {paymentMethod === 'cod' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900 text-sm">Cash on Delivery</h4>
                      <p className="text-[10px] text-zinc-500 font-semibold mt-0.5">Pay in cash on delivery</p>
                    </div>
                  </button>
                </div>

                {/* Conditional Payment Input / Message Forms */}
                <AnimatePresence mode="wait">
                  {paymentMethod === 'razorpay' && (
                    <motion.div
                      key="razorpay-form"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-zinc-100 pt-6">
                        <p className="text-xs text-zinc-400 font-semibold mb-5 flex items-center gap-1.5">
                          <FiLock className="text-emerald-500 shrink-0" />
                          <span>Pay securely with your credit/debit card via Razorpay.</span>
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
                          <div className="flex flex-col gap-1.5 md:col-span-2">
                            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Cardholder Name</label>
                            <input
                              type="text"
                              name="cardName"
                              required
                              value={paymentInfo.cardName}
                              onChange={(e) => handleInputChange(e, 'payment')}
                              placeholder="John Doe"
                              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs font-medium text-zinc-800 focus:border-black focus:bg-white outline-none transition-all"
                            />
                          </div>

                          <div className="flex flex-col gap-1.5 md:col-span-2">
                            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Card Number</label>
                            <input
                              type="text"
                              name="cardNumber"
                              required
                              maxLength="19"
                              value={paymentInfo.cardNumber}
                              onChange={(e) => handleInputChange(e, 'payment')}
                              placeholder="4111 2222 3333 4444"
                              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs font-medium text-zinc-800 focus:border-black focus:bg-white outline-none transition-all"
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Expiration Date</label>
                            <input
                              type="text"
                              name="cardExpiry"
                              required
                              maxLength="5"
                              value={paymentInfo.cardExpiry}
                              onChange={(e) => handleInputChange(e, 'payment')}
                              placeholder="MM/YY"
                              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs font-medium text-zinc-800 focus:border-black focus:bg-white outline-none transition-all"
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">CVC / CVV</label>
                            <input
                              type="password"
                              name="cardCvc"
                              required
                              maxLength="4"
                              value={paymentInfo.cardCvc}
                              onChange={(e) => handleInputChange(e, 'payment')}
                              placeholder="•••"
                              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs font-medium text-zinc-800 focus:border-black focus:bg-white outline-none transition-all"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {paymentMethod === 'gpay' && (
                    <motion.div
                      key="gpay-form"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-zinc-100 pt-6 text-center py-6 bg-zinc-50/50 rounded-2xl border border-dashed border-zinc-200 px-4">
                        <FiSmartphone className="w-10 h-10 text-zinc-400 mx-auto mb-3 animate-bounce" />
                        <h4 className="font-bold text-sm text-zinc-800 mb-1">Google Pay Selected</h4>
                        <p className="text-xs text-zinc-550 max-w-sm mx-auto leading-relaxed">
                          Pay instantly using your saved cards and GPay account. Press the CTA button on the right to initiate the secure payment popup.
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {paymentMethod === 'cod' && (
                    <motion.div
                      key="cod-form"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-zinc-100 pt-6 text-center py-6 bg-zinc-50/50 rounded-2xl border border-dashed border-zinc-200 px-4">
                        <FiTruck className="w-10 h-10 text-zinc-400 mx-auto mb-3" />
                        <h4 className="font-bold text-sm text-zinc-800 mb-1">Cash on Delivery (COD)</h4>
                        <p className="text-xs text-zinc-550 max-w-sm mx-auto leading-relaxed">
                          No pre-payment required! You can pay in cash or via QR scan once the package is delivered to your shipping address.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right Column: STICKY CART SUMMARY CONTAINER (Anti-gravity hover Y-axis liftoff) */}
            <section className="lg:col-span-4 sticky top-24">
              <div
                className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm flex flex-col gap-4.5 transition-all duration-500 ease-out hover:-translate-y-1.5 hover:scale-[1.015] hover:shadow-2xl hover:border-zinc-300/80 cursor-default"
              >
                <h3 className="font-extrabold text-zinc-900 text-sm border-b border-zinc-100 pb-3">
                  Summary & Order Details
                </h3>

                {/* Items preview list */}
                <div className="flex flex-col gap-4 max-h-[200px] overflow-y-auto pr-1">
                  {cartItems.map((item) => {
                    const finalPrice = Math.round(item.product.price * (1 - item.product.discountPercent / 100));
                    return (
                      <div key={item._id} className="flex gap-3 items-center">
                        <div className="w-12 h-12 bg-zinc-50 border border-zinc-100 rounded-xl overflow-hidden shrink-0">
                          <ProductImage src={item.product.image} alt={item.product.name} category={item.product.category} />
                        </div>
                        <div className="flex-grow min-w-0">
                          <p className="text-[11px] font-bold text-zinc-900 truncate">{item.product.name}</p>
                          <p className="text-[10px] text-zinc-400 font-semibold">Qty: {item.quantity} · {item.size} · {item.color}</p>
                        </div>
                        <span className="text-[11px] font-extrabold text-zinc-950 text-right">
                          {formatPrice(finalPrice * item.quantity)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-zinc-100 pt-3.5 flex flex-col gap-2.5 text-xs text-zinc-500 font-medium">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-zinc-800 font-bold">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (18%)</span>
                    <span className="text-zinc-800 font-bold">{formatPrice(gst)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="text-zinc-800 font-bold">
                      {shipping === 0 ? <span className="text-emerald-600 font-extrabold uppercase">Free</span> : formatPrice(shipping)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-zinc-100 pt-3.5 flex items-baseline justify-between">
                  <span className="text-sm font-extrabold text-zinc-900">Total Price</span>
                  <span className="text-lg font-black text-zinc-900">{formatPrice(grandTotal)}</span>
                </div>

                {/* DYNAMIC CTA SUBMISSION BUTTON (Fluid spring-like curve focus/hover elevation) */}
                <button
                  type="submit"
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                  className="w-full bg-black hover:bg-zinc-850 text-white font-bold text-xs py-4 rounded-2xl shadow-md cursor-pointer hover:shadow-xl active:scale-[0.98] transition-all duration-500 ease-out hover:-translate-y-1 focus:-translate-y-1 focus:shadow-xl outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 flex items-center justify-center gap-2 mt-2"
                >
                  {isProcessing ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-zinc-400 border-t-white rounded-full animate-spin" />
                      <span>
                        {paymentMethod === 'razorpay'
                          ? 'Verifying Card...'
                          : paymentMethod === 'gpay'
                          ? 'Connecting GPay...'
                          : 'Placing COD Order...'}
                      </span>
                    </span>
                  ) : (
                    <>
                      {paymentMethod === 'razorpay' && (
                        <>
                          <FiCreditCard className="w-4 h-4" />
                          <span>Pay with Razorpay</span>
                        </>
                      )}
                      {paymentMethod === 'gpay' && (
                        <>
                          <FiSmartphone className="w-4 h-4" />
                          <span>Pay with Google Pay</span>
                        </>
                      )}
                      {paymentMethod === 'cod' && (
                        <>
                          <FiTruck className="w-4 h-4" />
                          <span>Confirm COD Order</span>
                        </>
                      )}
                    </>
                  )}
                </button>
              </div>
            </section>
          </motion.div>
        ) : (
          /* Success Post-Payment state: RECEIPT / INVOICE CARD (Anti-gravity Hover Interaction) */
          <motion.div
            key="success-receipt"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="flex flex-col items-center justify-center py-10 px-4 max-w-2xl mx-auto mb-16"
          >
            <div
              className="w-full bg-white border border-zinc-200 rounded-[32px] p-6 md:p-8 shadow-sm flex flex-col gap-6 items-center text-center transition-all duration-500 ease-out hover:-translate-y-1.5 hover:scale-[1.015] hover:shadow-2xl hover:border-zinc-300/80 cursor-default"
            >
              {/* Success Badge */}
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500 mb-2">
                <FiCheckCircle className="w-9 h-9" />
              </div>

              <div>
                <h2 className="text-xl md:text-2xl font-black text-zinc-900 mb-1.5">Order Verified</h2>
                <p className="text-xs text-zinc-400 font-semibold tracking-wider uppercase">Order Reference: {orderId}</p>
              </div>

              <p className="text-xs md:text-sm text-zinc-550 leading-relaxed max-w-md">
                Thank you for choosing <strong>UrbanWear</strong>. A digital copy of your invoice, along with tracking updates, has been sent to <strong>{shippingInfo.email}</strong>.
              </p>

              {/* Receipt / Invoice Details Grid */}
              <div className="w-full border-t border-b border-dashed border-zinc-200 py-5 my-2 flex flex-col gap-4 text-left">
                <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-widest flex items-center gap-1.5">
                  <FiFileText className="text-zinc-500" />
                  <span>Invoice Details</span>
                </h4>

                {/* Items Purchased */}
                <div className="flex flex-col gap-2.5">
                  {finalOrderSummary.items.map((item, idx) => {
                    const finalPrice = Math.round(item.product.price * (1 - item.product.discountPercent / 100));
                    return (
                      <div key={idx} className="flex justify-between items-center text-xs">
                        <span className="text-zinc-650 truncate max-w-[280px]">
                          {item.product.name} <strong className="text-zinc-400 font-medium">×{item.quantity}</strong>
                        </span>
                        <span className="text-zinc-900 font-bold">{formatPrice(finalPrice * item.quantity)}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Shipping & Bill Address summary */}
                <div className="border-t border-zinc-100 pt-4 grid grid-cols-2 gap-4 text-xs font-semibold">
                  <div>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-1">Shipping To</p>
                    <p className="text-zinc-800">{shippingInfo.name}</p>
                    <p className="text-zinc-550 font-medium leading-relaxed mt-0.5">{shippingInfo.address}, {shippingInfo.city} - {shippingInfo.zip}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-1">Billing Summary</p>
                    <div className="flex flex-col gap-1 text-[11px] text-zinc-550 font-medium">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span className="text-zinc-750 font-bold">{formatPrice(finalOrderSummary.subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>GST:</span>
                        <span className="text-zinc-750 font-bold">{formatPrice(finalOrderSummary.gst)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shipping:</span>
                        <span className="text-zinc-750 font-bold">
                          {finalOrderSummary.shipping === 0 ? 'Free' : formatPrice(finalOrderSummary.shipping)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Method & Status */}
                <div className="border-t border-zinc-100 pt-4 grid grid-cols-2 gap-4 text-xs font-semibold">
                  <div>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-1">Payment Method</p>
                    <p className="text-zinc-800 font-bold capitalize">
                      {finalPaymentMethod === 'razorpay' ? 'Razorpay (Card)' : finalPaymentMethod === 'gpay' ? 'Google Pay' : 'Cash on Delivery'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-1">Payment Status</p>
                    <p className={`font-bold ${finalPaymentMethod === 'cod' ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {finalPaymentMethod === 'cod' ? 'Pay on Delivery' : 'Paid & Verified'}
                    </p>
                  </div>
                </div>

                {/* Grand Total Row */}
                <div className="border-t border-zinc-100 pt-4 flex justify-between items-baseline">
                  <span className="text-xs font-black text-zinc-900 uppercase tracking-widest">Total Amount Paid</span>
                  <span className="text-lg font-black text-zinc-950">{formatPrice(finalOrderSummary.grandTotal)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 w-full mt-2">
                <Link
                  to="/products"
                  className="flex-grow flex items-center justify-center gap-2 bg-black hover:bg-zinc-850 text-white font-bold text-xs py-3.5 px-6 rounded-2xl shadow-md transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-lg active:scale-[0.98]"
                >
                  <FiShoppingBag />
                  <span>Continue Shopping</span>
                </Link>
                <button
                  onClick={() => window.print()}
                  className="flex-grow flex items-center justify-center gap-2 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-zinc-800 font-bold text-xs py-3.5 px-6 rounded-2xl transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-lg active:scale-[0.98]"
                >
                  <span>Print Receipt</span>
                </button>
              </div>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-zinc-500 hover:text-black transition-colors mt-6"
            >
              <FiArrowLeft className="w-4 h-4" />
              <span>Back to Home Page</span>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
