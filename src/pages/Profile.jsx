import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  LogOut,
  Edit,
  Key,
  Camera,
  ArrowLeft,
  Settings,
  ShoppingBag,
  Plus,
  Trash2,
  Home,
  Briefcase,
  ChevronRight,
  Heart,
} from 'lucide-react';
import {
  AiOutlineFacebook as Facebook,
  AiOutlineTwitter as Twitter,
  AiOutlineInstagram as Instagram,
  AiOutlineYoutube as Youtube,
} from 'react-icons/ai';
import styles from '../App.module.css';
import Navbar from '../components/Navbar';

const navLinks = ['Home', 'Products', 'Men', 'Women', 'New Arrivals'];

// Preset Avatars
const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
];

// Validation Schemas
const profileSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  phone: z.string().min(10, { message: 'Phone number must be at least 10 digits.' }),
  address: z.string().min(5, { message: 'Address must be at least 5 characters.' }).optional().or(z.literal('')),
  avatar: z.string().optional().or(z.literal('')),
});

const passwordSchema = z
  .object({
    oldPassword: z.string().min(1, { message: 'Current password is required.' }),
    newPassword: z.string().min(6, { message: 'New password must be at least 6 characters.' }),
    confirmNewPassword: z.string().min(6, { message: 'Please confirm your new password.' }),
  })
  .refine(data => data.newPassword === data.confirmNewPassword, {
    message: 'New passwords do not match.',
    path: ['confirmNewPassword'],
  });

// High-quality mock data for Orders
const MOCK_ORDERS = [
  {
    orderId: 'UW-98273',
    date: 'June 02, 2026',
    status: 'Delivered',
    total: 3798,
    items: [
      { name: 'Noir Tailored Jacket', size: 'L', color: 'Black', quantity: 1, price: 2999 },
      { name: 'Monochrome T-Shirt', size: 'M', color: 'White', quantity: 1, price: 799 },
    ],
  },
  {
    orderId: 'UW-97104',
    date: 'May 20, 2026',
    status: 'In Transit',
    total: 3098,
    items: [
      { name: 'Urban Oversized Hoodie', size: 'M', color: 'Black', quantity: 1, price: 1899 },
      { name: 'Couture Shirt', size: 'M', color: 'Blue', quantity: 1, price: 1199 },
    ],
  },
];

// High-quality mock data for Addresses
const MOCK_ADDRESSES = [
  {
    id: 1,
    tag: 'Home',
    isDefault: true,
    name: 'Arhaan Saiyed',
    street: '123 Luxury Avenue, Apartment 4B',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    phone: '+91 98765 43210',
  },
  {
    id: 2,
    tag: 'Office',
    isDefault: false,
    name: 'Arhaan Saiyed',
    street: 'Premium Tech Hub, Block C, 5th Floor',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560001',
    phone: '+91 98765 99999',
  },
];

export default function Profile() {
  const navigate = useNavigate();
  const { user, token, logout, updateUserData } = useAuth();
  const { cartCount } = useCart();

  const updateProfileMutation = useMutation(api.users.updateProfile);
  const changePasswordMutation = useMutation(api.users.changePassword);

  // Active Tab: 'profile', 'orders', 'addresses'
  const [activeTab, setActiveTab] = useState('profile');
  const [activeForm, setActiveForm] = useState('view'); // 'view', 'edit', 'password'
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || PRESET_AVATARS[0]);
  const [isSaving, setIsSaving] = useState(false);

  // Profile Form
  const {
    register: regProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors },
  } = useForm({
    resolver: zodResolver(profileSchema),
  });

  // Password Form
  const {
    register: regPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm({
    resolver: zodResolver(passwordSchema),
  });

  // Populate profile fields
  useEffect(() => {
    if (user) {
      resetProfile({
        name: user.name,
        phone: user.phone,
        address: user.address || '',
        avatar: user.avatar || '',
      });
      if (user.avatar) {
        setSelectedAvatar(user.avatar);
      }
    }
  }, [user, resetProfile]);

  const onProfileSave = async (data) => {
    setIsSaving(true);
    try {
      const result = await updateProfileMutation({
        token: token,
        name: data.name,
        phone: data.phone,
        address: data.address,
        avatar: selectedAvatar,
      });

      if (result.success) {
        toast.success('Profile updated successfully!', {
          icon: '👤',
          style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
        });
        updateUserData(result.user);
        setActiveForm('view');
      } else {
        toast.error(result.error || 'Failed to update profile.');
      }
    } catch (err) {
      toast.error('An unexpected error occurred.');
    } finally {
      setIsSaving(false);
    }
  };

  const onPasswordSave = async (data) => {
    setIsSaving(true);
    try {
      const result = await changePasswordMutation({
        token: token,
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      });

      if (result.success) {
        toast.success('Password changed successfully!', {
          icon: '🔑',
          style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
        });
        resetPassword();
        setActiveForm('view');
      } else {
        toast.error(result.error || 'Failed to change password.');
      }
    } catch (err) {
      toast.error('An unexpected error occurred.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoutClick = async () => {
    const logoutToast = toast.loading('Signing out...');
    await logout();
    toast.dismiss(logoutToast);
    navigate('/', { replace: true });
  };

  return (
    <div className={`${styles.pageShell} bg-zinc-50 min-h-screen flex flex-col font-sans`}>
      <Toaster position="top-right" reverseOrder={false} />

      {/* Header */}
      <Navbar />

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 py-4 mt-2">
        <Link to="/" className="hover:text-black">Home</Link>
        <span>/</span>
        <span className="text-zinc-800">User Account</span>
      </div>

      {/* Profile Container */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mt-2 flex-grow">
        {/* Left Side: Summary & Navigation Panel */}
        <section className="lg:col-span-4 bg-white border border-zinc-200 p-6 rounded-3xl shadow-sm text-center flex flex-col items-center">
          {/* Profile Photo */}
          <div className="relative w-24 h-24 mb-4 group">
            <img
              src={selectedAvatar}
              alt={user?.name}
              className="w-full h-full rounded-full object-cover border-2 border-zinc-200 shadow-sm"
            />
            {activeForm === 'edit' && activeTab === 'profile' && (
              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-5 h-5 animate-pulse" />
              </div>
            )}
          </div>

          <h2 className="text-lg font-black text-zinc-900 leading-tight">{user?.name}</h2>
          <p className="text-xs text-zinc-400 font-semibold mb-2">{user?.email}</p>
          <span className="bg-zinc-100 border text-zinc-600 text-[9px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider">
            {user?.role || 'Customer'}
          </span>

          {/* Tab Selection */}
          <div className="w-full flex flex-col gap-2 mt-8 border-t border-zinc-100 pt-6">
            <button
              onClick={() => {
                setActiveTab('profile');
                setActiveForm('view');
              }}
              className={`flex items-center gap-2.5 w-full text-left font-bold text-xs px-4 py-3.5 rounded-xl transition-all ${
                activeTab === 'profile'
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-950'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Profile Information</span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2.5 w-full text-left font-bold text-xs px-4 py-3.5 rounded-xl transition-all ${
                activeTab === 'orders'
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-950'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>My Orders</span>
            </button>

            <button
              onClick={() => setActiveTab('addresses')}
              className={`flex items-center gap-2.5 w-full text-left font-bold text-xs px-4 py-3.5 rounded-xl transition-all ${
                activeTab === 'addresses'
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-950'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>Saved Addresses</span>
            </button>

            <button
              onClick={handleLogoutClick}
              className="flex items-center gap-2.5 w-full text-left font-bold text-xs px-4 py-3.5 rounded-xl text-rose-500 hover:bg-rose-50/50 hover:text-rose-600 transition-all border border-transparent mt-4"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </section>

        {/* Right Side: Detail Panel */}
        <section className="lg:col-span-8 bg-white border border-zinc-200 p-6 md:p-8 rounded-3xl shadow-sm min-h-[460px] flex flex-col">
          <AnimatePresence mode="wait">
            
            {/* TAB 1: PROFILE INFORMATION */}
            {activeTab === 'profile' && (
              <motion.div
                key="profile-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="flex-grow flex flex-col"
              >
                {/* Profile Sub-views */}
                {activeForm === 'view' && (
                  <div className="flex flex-col gap-6">
                    <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                      <div>
                        <h3 className="text-lg font-black text-zinc-900">Personal Information</h3>
                        <p className="text-xs text-zinc-400 font-semibold">Overview of your current profile settings.</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setActiveForm('edit');
                            resetProfile({
                              name: user?.name,
                              phone: user?.phone,
                              address: user?.address || '',
                              avatar: user?.avatar || '',
                            });
                          }}
                          className="flex items-center gap-1.5 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-[11px] px-3.5 py-2 rounded-xl transition-all cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit Profile
                        </button>
                        <button
                          onClick={() => {
                            setActiveForm('password');
                            resetPassword();
                          }}
                          className="flex items-center gap-1.5 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-[11px] px-3.5 py-2 rounded-xl transition-all cursor-pointer"
                        >
                          <Key className="w-3.5 h-3.5" /> Change Password
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-zinc-100">
                      <div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Full Name</span>
                        <span className="text-sm font-semibold text-zinc-800 flex items-center gap-2">
                          <User className="text-zinc-400 w-4 h-4" /> {user?.name}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Email Address</span>
                        <span className="text-sm font-semibold text-zinc-800 flex items-center gap-2">
                          <Mail className="text-zinc-400 w-4 h-4" /> {user?.email}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-zinc-100">
                      <div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Phone Number</span>
                        <span className="text-sm font-semibold text-zinc-800 flex items-center gap-2">
                          <Phone className="text-zinc-400 w-4 h-4" /> {user?.phone}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Account Role</span>
                        <span className="text-sm font-bold text-zinc-800 flex items-center gap-2">
                          <Settings className="text-zinc-400 w-4 h-4" /> <span className="capitalize">{user?.role}</span>
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Default Shipping Address</span>
                      <span className="text-sm font-semibold text-zinc-800 flex items-start gap-2">
                        <MapPin className="text-zinc-400 mt-0.5 shrink-0 w-4 h-4" />
                        <span>{user?.address || <span className="text-zinc-400 italic font-medium">No address provided. Click Edit Profile to add one.</span>}</span>
                      </span>
                    </div>
                  </div>
                )}

                {activeForm === 'edit' && (
                  <div className="flex flex-col gap-6">
                    <div>
                      <h3 className="text-lg font-black text-zinc-900">Edit Profile Details</h3>
                      <p className="text-xs text-zinc-400 font-semibold">Modify your contact details and select an avatar.</p>
                    </div>

                    {/* Avatar Selection */}
                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-2.5">Select Avatar</span>
                      <div className="flex items-center gap-3">
                        {PRESET_AVATARS.map((url, idx) => {
                          const isSelected = selectedAvatar === url;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedAvatar(url)}
                              className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                                isSelected ? 'border-black ring-2 ring-black ring-offset-2 scale-105 shadow-sm' : 'border-zinc-200 hover:border-zinc-400'
                              }`}
                            >
                              <img src={url} alt={`Preset avatar ${idx + 1}`} className="w-full h-full object-cover" />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <form onSubmit={handleProfileSubmit(onProfileSave)} className="flex flex-col gap-4">
                      <div>
                        <label className="text-xs font-bold text-zinc-700 block mb-1 uppercase tracking-wider">Full Name</label>
                        <input
                          type="text"
                          {...regProfile('name')}
                          className={`w-full px-4 py-2.5 bg-zinc-50 border rounded-xl text-sm outline-none transition-all ${
                            profileErrors.name ? 'border-rose-500 focus:border-rose-500' : 'border-zinc-200 focus:border-black focus:bg-white'
                          }`}
                        />
                        {profileErrors.name && <p className="text-xs text-rose-500 mt-1 font-semibold">{profileErrors.name.message}</p>}
                      </div>

                      <div>
                        <label className="text-xs font-bold text-zinc-700 block mb-1 uppercase tracking-wider">Phone Number</label>
                        <input
                          type="tel"
                          {...regProfile('phone')}
                          className={`w-full px-4 py-2.5 bg-zinc-50 border rounded-xl text-sm outline-none transition-all ${
                            profileErrors.phone ? 'border-rose-500 focus:border-rose-500' : 'border-zinc-200 focus:border-black focus:bg-white'
                          }`}
                        />
                        {profileErrors.phone && <p className="text-xs text-rose-500 mt-1 font-semibold">{profileErrors.phone.message}</p>}
                      </div>

                      <div>
                        <label className="text-xs font-bold text-zinc-700 block mb-1 uppercase tracking-wider">Shipping Address</label>
                        <textarea
                          rows={3}
                          placeholder="Address Details"
                          {...regProfile('address')}
                          className={`w-full px-4 py-2.5 bg-zinc-50 border rounded-xl text-sm outline-none transition-all resize-none ${
                            profileErrors.address ? 'border-rose-500 focus:border-rose-500' : 'border-zinc-200 focus:border-black focus:bg-white'
                          }`}
                        />
                        {profileErrors.address && <p className="text-xs text-rose-500 mt-1 font-semibold">{profileErrors.address.message}</p>}
                      </div>

                      <div className="flex items-center gap-3 mt-4">
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="bg-black hover:bg-zinc-800 text-white font-bold text-xs py-3 px-6 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-2"
                        >
                          {isSaving && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveForm('view')}
                          className="border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-xs py-3 px-6 rounded-xl transition-all active:scale-95 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {activeForm === 'password' && (
                  <div className="flex flex-col gap-6">
                    <div>
                      <h3 className="text-lg font-black text-zinc-900">Change Password</h3>
                      <p className="text-xs text-zinc-400 font-semibold">Modify your credentials to protect your account.</p>
                    </div>

                    <form onSubmit={handlePasswordSubmit(onPasswordSave)} className="flex flex-col gap-4">
                      <div>
                        <label className="text-xs font-bold text-zinc-700 block mb-1 uppercase tracking-wider">Current Password</label>
                        <input
                          type="password"
                          placeholder="••••••"
                          {...regPassword('oldPassword')}
                          className={`w-full px-4 py-2.5 bg-zinc-50 border rounded-xl text-sm outline-none transition-all ${
                            passwordErrors.oldPassword ? 'border-rose-500 focus:border-rose-500' : 'border-zinc-200 focus:border-black focus:bg-white'
                          }`}
                        />
                        {passwordErrors.oldPassword && (
                          <p className="text-xs text-rose-500 mt-1 font-semibold">{passwordErrors.oldPassword.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="text-xs font-bold text-zinc-700 block mb-1 uppercase tracking-wider">New Password</label>
                        <input
                          type="password"
                          placeholder="••••••"
                          {...regPassword('newPassword')}
                          className={`w-full px-4 py-2.5 bg-zinc-50 border rounded-xl text-sm outline-none transition-all ${
                            passwordErrors.newPassword ? 'border-rose-500 focus:border-rose-500' : 'border-zinc-200 focus:border-black focus:bg-white'
                          }`}
                        />
                        {passwordErrors.newPassword && (
                          <p className="text-xs text-rose-500 mt-1 font-semibold">{passwordErrors.newPassword.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="text-xs font-bold text-zinc-700 block mb-1 uppercase tracking-wider">Confirm New Password</label>
                        <input
                          type="password"
                          placeholder="••••••"
                          {...regPassword('confirmNewPassword')}
                          className={`w-full px-4 py-2.5 bg-zinc-50 border rounded-xl text-sm outline-none transition-all ${
                            passwordErrors.confirmNewPassword ? 'border-rose-500 focus:border-rose-500' : 'border-zinc-200 focus:border-black focus:bg-white'
                          }`}
                        />
                        {passwordErrors.confirmNewPassword && (
                          <p className="text-xs text-rose-500 mt-1 font-semibold">{passwordErrors.confirmNewPassword.message}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 mt-4">
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="bg-black hover:bg-zinc-800 text-white font-bold text-xs py-3 px-6 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-2"
                        >
                          {isSaving && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                          Update Password
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveForm('view')}
                          className="border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-xs py-3 px-6 rounded-xl transition-all active:scale-95 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 2: MY ORDERS WITH ANTI-GRAVITY CARD FLOAT */}
            {activeTab === 'orders' && (
              <motion.div
                key="orders-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="flex-grow flex flex-col gap-6"
              >
                <div>
                  <h3 className="text-lg font-black text-zinc-900">Order History</h3>
                  <p className="text-xs text-zinc-400 font-semibold">Track and manage your current and previous purchases.</p>
                </div>

                <div className="flex flex-col gap-6">
                  {MOCK_ORDERS.map((order) => (
                    <div
                      key={order.orderId}
                      className="group relative bg-white border border-zinc-200 rounded-3xl p-5 overflow-hidden transition-all duration-500 hover:border-zinc-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.05)] cursor-default"
                    >
                      {/* Levitating Container Wrapper */}
                      <div className="transform transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:-translate-y-2 relative z-10">
                        {/* Header Details */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3.5 mb-3.5 text-xs">
                          <div className="flex items-center gap-4">
                            <div>
                              <span className="text-[10px] font-bold text-zinc-400 block uppercase">Order ID</span>
                              <span className="font-extrabold text-zinc-800">{order.orderId}</span>
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-zinc-400 block uppercase">Placed On</span>
                              <span className="font-bold text-zinc-600">{order.date}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md ${
                                order.status === 'Delivered'
                                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                  : 'bg-amber-50 text-amber-600 border border-amber-100'
                              }`}
                            >
                              {order.status}
                            </span>
                            <span className="font-black text-zinc-900 text-sm">{formatPrice(order.total)}</span>
                          </div>
                        </div>

                        {/* Items */}
                        <div className="flex flex-col gap-3">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center text-xs">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-zinc-800">{item.name}</span>
                                <span className="text-[10px] text-zinc-400 font-semibold uppercase">
                                  ({item.size} / {item.color})
                                </span>
                              </div>
                              <div className="flex items-center gap-6">
                                <span className="text-zinc-500">Qty: {item.quantity}</span>
                                <span className="font-bold text-zinc-800">{formatPrice(item.price * item.quantity)}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Floor Shadow Element */}
                      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-[90%] h-2.5 bg-zinc-950/10 rounded-full blur-[4px] opacity-0 transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:opacity-100 group-hover:scale-x-75 group-hover:scale-y-50 group-hover:blur-[7px] group-hover:translate-y-1.5 z-0" />
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* TAB 3: SAVED ADDRESSES */}
            {activeTab === 'addresses' && (
              <motion.div
                key="addresses-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="flex-grow flex flex-col gap-6"
              >
                <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                  <div>
                    <h3 className="text-lg font-black text-zinc-900">Saved Addresses</h3>
                    <p className="text-xs text-zinc-400 font-semibold">Manage your delivery and billing locations.</p>
                  </div>
                  <button className="flex items-center gap-1.5 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-[11px] px-3.5 py-2 rounded-xl transition-all cursor-pointer">
                    <Plus className="w-3.5 h-3.5" /> Add Address
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {MOCK_ADDRESSES.map((addr) => (
                    <div
                      key={addr.id}
                      className={`border rounded-3xl p-5 flex flex-col justify-between min-h-[160px] bg-white transition-all duration-300 ${
                        addr.isDefault
                          ? 'border-black shadow-sm shadow-black/5'
                          : 'border-zinc-200 hover:border-zinc-300 hover:shadow-md'
                      }`}
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                            addr.isDefault ? 'bg-black text-white' : 'bg-zinc-150 text-zinc-500'
                          }`}>
                            {addr.tag}
                          </span>
                          <div className="flex items-center gap-2">
                            <button className="p-1.5 hover:bg-zinc-100 rounded-lg text-zinc-400 hover:text-black transition-colors" title="Edit">
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            {!addr.isDefault && (
                              <button className="p-1.5 hover:bg-rose-50 rounded-lg text-zinc-400 hover:text-rose-500 transition-colors" title="Delete">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="text-xs font-semibold text-zinc-850 mt-1">
                          <p className="font-extrabold text-sm text-zinc-900 mb-1">{addr.name}</p>
                          <p className="text-zinc-500">{addr.street}</p>
                          <p className="text-zinc-500">{addr.city}, {addr.state} – {addr.pincode}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-zinc-450 mt-4 border-t border-zinc-100 pt-3">
                        <Phone className="w-3.5 h-3.5 text-zinc-300" />
                        <span className="font-bold">{addr.phone}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
