import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import { FiEye, FiEyeOff, FiMail, FiLock } from 'react-icons/fi';
import styles from '../App.module.css';

// Validation Schema
const loginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
  rememberMe: z.boolean().default(false),
});

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginUser = useMutation(api.users.loginUser);
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const from = location.state?.from?.pathname || '/profile';

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const result = await loginUser({
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe,
      });

      if (result.success) {
        toast.success('Signed in successfully!', {
          icon: '🔓',
          style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
        });
        login(result.token, result.user);
        navigate(from, { replace: true });
      } else {
        toast.error(result.error || 'Invalid credentials.', {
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
        <div className="absolute inset-0 bg-cover bg-center opacity-75" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80')" }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/10" />
        <div className="relative z-10 max-w-md text-white">
          <Link to="/" className="text-3xl font-black tracking-tight mb-8 block">
            Urban<span className="text-zinc-400 font-light">Wear</span>
          </Link>
          <h2 className="text-4xl font-extrabold tracking-tight leading-tight mb-4">
            Welcome Back.
          </h2>
          <p className="text-zinc-300 text-sm leading-relaxed mb-6">
            Sign in to access your saved cart, update your sizing details, and review order histories.
          </p>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>SECURE ENCRYPTED CHECKS</span>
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

          <h1 className="text-2xl font-black text-zinc-900 mb-1">Sign In</h1>
          <p className="text-xs text-zinc-400 font-medium mb-6">
            Please enter your login details to access your account.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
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

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-zinc-700 block uppercase tracking-wider">Password</label>
                <Link to="/forgot-password" className="text-xs font-bold text-zinc-400 hover:text-black transition-colors">
                  Forgot Password?
                </Link>
              </div>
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

            {/* Remember Me */}
            <div className="flex items-center gap-2.5 select-none mt-1">
              <input
                type="checkbox"
                id="rememberMe"
                {...register('rememberMe')}
                className="rounded border-zinc-300 text-black focus:ring-black focus:ring-offset-0 accent-black cursor-pointer"
              />
              <label htmlFor="rememberMe" className="text-xs text-zinc-500 font-semibold cursor-pointer">
                Keep me signed in
              </label>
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
                'Sign In'
              )}
            </button>
          </form>

          {/* Registration link */}
          <p className="text-center text-xs text-zinc-400 font-semibold mt-6">
            New to UrbanWear?{' '}
            <Link to="/register" className="text-zinc-950 hover:underline font-extrabold">
              Create Account
            </Link>
          </p>
        </motion.div>
      </section>
    </div>
  );
}
