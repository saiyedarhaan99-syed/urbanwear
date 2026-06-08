import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import { FiEye, FiEyeOff, FiUser, FiMail, FiPhone, FiLock, FiCheckSquare } from 'react-icons/fi';
import styles from '../App.module.css';

// Validation Schema
const registerSchema = z
  .object({
    name: z.string().min(2, { message: 'Full name must be at least 2 characters.' }),
    email: z.string().email({ message: 'Please enter a valid email address.' }),
    phone: z
      .string()
      .min(10, { message: 'Phone number must be at least 10 digits.' })
      .max(15, { message: 'Phone number cannot exceed 15 digits.' }),
    password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
    confirmPassword: z.string().min(6, { message: 'Please confirm your password.' }),
    terms: z.boolean().refine(val => val === true, {
      message: 'You must accept the terms and conditions.',
    }),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export default function Register() {
  const navigate = useNavigate();
  const createUser = useMutation(api.users.createUser);
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      terms: false,
    },
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const result = await createUser({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
      });

      if (result.success) {
        toast.success('Registration successful!', {
          icon: '✨',
          style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
        });
        login(result.token, result.user);
        navigate('/profile', { replace: true });
      } else {
        toast.error(result.error || 'Failed to register account.', {
          style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
        });
      }
    } catch (err) {
      console.error(err);
      toast.error('An unexpected error occurred. Please try again.', {
        style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex font-sans">
      <Toaster position="top-right" reverseOrder={false} />

      {/* Left Panel: Cover Image (Hidden on Mobile) */}
      <section className="hidden lg:flex lg:w-1/2 bg-black relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-cover bg-center opacity-75" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80')" }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/10" />
        <div className="relative z-10 max-w-md text-white">
          <Link to="/" className="text-3xl font-black tracking-tight mb-8 block">
            Urban<span className="text-zinc-400 font-light">Wear</span>
          </Link>
          <h2 className="text-4xl font-extrabold tracking-tight leading-tight mb-4">
            Join the Fashion Revolution.
          </h2>
          <p className="text-zinc-300 text-sm leading-relaxed mb-6">
            Create an account to track orders, curate your wishlist, and enjoy a faster, personalized premium shopping experience.
          </p>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>EXCLUSIVES MEMBER ACCESS</span>
          </div>
        </div>
      </section>

      {/* Right Panel: Form */}
      <section className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full bg-white border border-zinc-200 p-8 rounded-3xl shadow-xl"
        >
          {/* Logo on Mobile */}
          <Link to="/" className="text-2xl font-black tracking-tight text-center block lg:hidden mb-6">
            Urban<span className="text-zinc-500 font-light">Wear</span>
          </Link>

          <h1 className="text-2xl font-black text-zinc-900 mb-1">Create Account</h1>
          <p className="text-xs text-zinc-400 font-medium mb-6">
            Please fill in the details below to register your account.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {/* Full Name */}
            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="John Doe"
                  {...register('name')}
                  className={`w-full pl-10 pr-4 py-2.5 bg-zinc-50 border rounded-xl text-sm outline-none transition-all ${
                    errors.name ? 'border-rose-500 focus:border-rose-500' : 'border-zinc-200 focus:border-black focus:bg-white'
                  }`}
                />
              </div>
              {errors.name && <p className="text-xs text-rose-500 mt-1 font-semibold">{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                <input
                  type="email"
                  placeholder="john@example.com"
                  {...register('email')}
                  className={`w-full pl-10 pr-4 py-2.5 bg-zinc-50 border rounded-xl text-sm outline-none transition-all ${
                    errors.email ? 'border-rose-500 focus:border-rose-500' : 'border-zinc-200 focus:border-black focus:bg-white'
                  }`}
                />
              </div>
              {errors.email && <p className="text-xs text-rose-500 mt-1 font-semibold">{errors.email.message}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1 uppercase tracking-wider">Phone Number</label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                <input
                  type="tel"
                  placeholder="9876543210"
                  {...register('phone')}
                  className={`w-full pl-10 pr-4 py-2.5 bg-zinc-50 border rounded-xl text-sm outline-none transition-all ${
                    errors.phone ? 'border-rose-500 focus:border-rose-500' : 'border-zinc-200 focus:border-black focus:bg-white'
                  }`}
                />
              </div>
              {errors.phone && <p className="text-xs text-rose-500 mt-1 font-semibold">{errors.phone.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1 uppercase tracking-wider">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••"
                  {...register('password')}
                  className={`w-full pl-10 pr-10 py-2.5 bg-zinc-50 border rounded-xl text-sm outline-none transition-all ${
                    errors.password ? 'border-rose-500 focus:border-rose-500' : 'border-zinc-200 focus:border-black focus:bg-white'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                >
                  {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-500 mt-1 font-semibold">{errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1 uppercase tracking-wider">Confirm Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••"
                  {...register('confirmPassword')}
                  className={`w-full pl-10 pr-10 py-2.5 bg-zinc-50 border rounded-xl text-sm outline-none transition-all ${
                    errors.confirmPassword ? 'border-rose-500 focus:border-rose-500' : 'border-zinc-200 focus:border-black focus:bg-white'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                >
                  {showConfirmPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-rose-500 mt-1 font-semibold">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Terms & Conditions */}
            <div className="flex flex-col gap-1.5 mt-2">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  {...register('terms')}
                  className="mt-1 rounded border-zinc-300 text-black focus:ring-black focus:ring-offset-0 accent-black cursor-pointer"
                />
                <span className="text-xs text-zinc-500 leading-normal font-medium">
                  I agree to the{' '}
                  <span className="text-zinc-950 font-bold hover:underline">Terms of Service</span> and{' '}
                  <span className="text-zinc-950 font-bold hover:underline">Privacy Policy</span>.
                </span>
              </label>
              {errors.terms && <p className="text-xs text-rose-500 font-semibold">{errors.terms.message}</p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-black hover:bg-zinc-800 text-white font-bold text-sm py-3.5 rounded-xl transition-all shadow-md active:scale-[0.98] mt-4 flex items-center justify-center cursor-pointer"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Register Account'
              )}
            </button>
          </form>

          {/* Login redirection link */}
          <p className="text-center text-xs text-zinc-400 font-semibold mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-zinc-950 hover:underline font-extrabold">
              Sign In
            </Link>
          </p>
        </motion.div>
      </section>
    </div>
  );
}
