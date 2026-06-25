import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiCheck, FiX } from 'react-icons/fi';
import { auth } from '../api/endpoints';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const CustomerRegister = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const redirectParam = searchParams.get('redirect') || '/';

  // Password strength checks
  const passwordChecks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*]/.test(password),
  };

  const passwordStrength = Object.values(passwordChecks).filter(Boolean).length;
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'];
  const strengthColors = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-emerald-500'];
  const strengthTextColors = ['', 'text-red-500', 'text-orange-500', 'text-yellow-500', 'text-green-500', 'text-emerald-500'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== passwordConfirmation) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await auth.register({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
        role: 'customer',
      });
      const result = await login(email, password);
      if (result.success) {
        const user = result.user;
        if (user?.role === 'admin' || user?.role === 'manager') {
          navigate('/admin');
        } else {
          navigate(redirectParam);
        }
      }
    } catch (error) {
      const errors = error.response?.data?.errors;
      if (errors) {
        const msg = Object.values(errors).flat().join(', ');
        toast.error(msg);
      } else {
        toast.error('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      {/* Decorative Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-72 h-72 bg-orange-200/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-amber-200/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full flex items-center justify-center p-6">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 items-center">
          
          {/* Left Panel - Welcome */}
          <div className="hidden lg:flex flex-col justify-center p-8">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-sm rounded-full px-4 py-2 mb-6 border border-orange-200">
                <span className="text-lg">🍽️</span>
                <span className="text-sm font-bold text-orange-700">Marco Kesh</span>
              </div>
              <h1 className="text-5xl font-black text-gray-800 mb-4 leading-tight">
                Join the
                <br />
                <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                  Marco Kesh
                </span>
                <br />
                Family!
              </h1>
              <p className="text-lg text-gray-600 leading-relaxed max-w-md">
                Create your account and unlock a world of delicious dining experiences. 
                Order your favorites, earn rewards, and enjoy exclusive perks.
              </p>
            </div>

            {/* Benefits */}
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-white/70 backdrop-blur-sm rounded-2xl border border-orange-100 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-200 text-xl">
                  🚀
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">Fast Ordering</h3>
                  <p className="text-sm text-gray-500">Save your favorites for quick reordering</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-white/70 backdrop-blur-sm rounded-2xl border border-orange-100 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-amber-200 text-xl">
                  🎁
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">Earn Rewards</h3>
                  <p className="text-sm text-gray-500">Get points on every order and redeem for free dishes</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-white/70 backdrop-blur-sm rounded-2xl border border-orange-100 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-400 to-red-500 flex items-center justify-center text-white shadow-lg shadow-red-200 text-xl">
                  🔔
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">Real-time Updates</h3>
                  <p className="text-sm text-gray-500">Track your order status from kitchen to table</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Registration Form */}
          <div className="w-full max-w-md mx-auto lg:ml-auto">
            {/* Mobile Title */}
            <div className="lg:hidden text-center mb-8">
              <h1 className="text-4xl font-black text-gray-800 mb-2">
                Join{' '}
                <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                  Marco Kesh
                </span>
              </h1>
              <p className="text-gray-500">Create your account to get started</p>
            </div>

            <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-orange-100 shadow-orange-100/50">
              <div className="mb-6">
                <h2 className="text-2xl font-black text-gray-800 mb-1">Create Account</h2>
                <p className="text-gray-500 text-sm">Fill in the details below to register</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name Field */}
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">
                    Full Name
                  </label>
                  <div className="relative group">
                    <div className={`absolute inset-0 bg-gradient-to-r from-orange-400/20 to-red-400/20 rounded-2xl blur transition-opacity ${focusedField === 'name' ? 'opacity-100' : 'opacity-0'}`}></div>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400">
                        <FiUser className="text-lg" />
                      </span>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onFocus={() => setFocusedField('name')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-gray-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 placeholder-gray-400 font-medium"
                        placeholder="John Doe"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Email Field */}
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">
                    Email Address
                  </label>
                  <div className="relative group">
                    <div className={`absolute inset-0 bg-gradient-to-r from-orange-400/20 to-red-400/20 rounded-2xl blur transition-opacity ${focusedField === 'email' ? 'opacity-100' : 'opacity-0'}`}></div>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400">
                        <FiMail className="text-lg" />
                      </span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-gray-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 placeholder-gray-400 font-medium"
                        placeholder="you@email.com"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">
                    Password
                  </label>
                  <div className="relative group">
                    <div className={`absolute inset-0 bg-gradient-to-r from-orange-400/20 to-red-400/20 rounded-2xl blur transition-opacity ${focusedField === 'password' ? 'opacity-100' : 'opacity-0'}`}></div>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400">
                        <FiLock className="text-lg" />
                      </span>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full pl-12 pr-12 py-3.5 bg-white border-2 border-gray-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 placeholder-gray-400 font-medium"
                        placeholder="Create a strong password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-500 transition-colors"
                      >
                        {showPassword ? <FiEyeOff className="text-lg" /> : <FiEye className="text-lg" />}
                      </button>
                    </div>
                  </div>

                  {/* Password Strength Meter */}
                  {password.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <div
                            key={level}
                            className={`h-1.5 flex-1 rounded-full transition-all ${
                              level <= passwordStrength 
                                ? strengthColors[passwordStrength] 
                                : 'bg-gray-200'
                            }`}
                          ></div>
                        ))}
                      </div>
                      {passwordStrength > 0 && (
                        <p className={`text-xs font-bold ${strengthTextColors[passwordStrength]}`}>
                          {strengthLabels[passwordStrength]}
                        </p>
                      )}
                      
                      {/* Password Requirements */}
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { key: 'length', label: '8+ characters' },
                          { key: 'uppercase', label: 'Uppercase' },
                          { key: 'lowercase', label: 'Lowercase' },
                          { key: 'number', label: 'Number' },
                          { key: 'special', label: 'Special char' },
                        ].map(({ key, label }) => (
                          <div key={key} className="flex items-center gap-1.5">
                            {passwordChecks[key] ? (
                              <FiCheck className="text-green-500 text-xs" />
                            ) : (
                              <FiX className="text-gray-300 text-xs" />
                            )}
                            <span className={`text-xs ${passwordChecks[key] ? 'text-green-600' : 'text-gray-400'}`}>
                              {label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Password Confirmation Field */}
                <div>
                  <label className="text-sm font-bold text-gray-700 mb-2 block">
                    Confirm Password
                  </label>
                  <div className="relative group">
                    <div className={`absolute inset-0 bg-gradient-to-r from-orange-400/20 to-red-400/20 rounded-2xl blur transition-opacity ${focusedField === 'confirm' ? 'opacity-100' : 'opacity-0'}`}></div>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400">
                        <FiLock className="text-lg" />
                      </span>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={passwordConfirmation}
                        onChange={(e) => setPasswordConfirmation(e.target.value)}
                        onFocus={() => setFocusedField('confirm')}
                        onBlur={() => setFocusedField(null)}
                        className={`w-full pl-12 pr-4 py-3.5 bg-white border-2 rounded-2xl focus:outline-none transition-all text-gray-800 placeholder-gray-400 font-medium ${
                          passwordConfirmation && password === passwordConfirmation
                            ? 'border-green-400 focus:border-green-500'
                            : passwordConfirmation
                            ? 'border-red-300 focus:border-red-400'
                            : 'border-gray-100 focus:border-orange-400'
                        }`}
                        placeholder="Repeat your password"
                        required
                      />
                      {passwordConfirmation && (
                        <span className="absolute right-4 top-1/2 -translate-y-1/2">
                          {password === passwordConfirmation ? (
                            <FiCheck className="text-green-500 text-lg" />
                          ) : (
                            <FiX className="text-red-500 text-lg" />
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Terms */}
                <div className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    id="terms"
                    className="w-4 h-4 rounded border-gray-300 text-orange-500 focus:ring-orange-400 mt-0.5"
                    required
                  />
                  <label htmlFor="terms" className="text-sm text-gray-500">
                    I agree to the{' '}
                    <a href="#" className="text-orange-500 hover:text-orange-600 font-medium">Terms of Service</a>
                    {' '}and{' '}
                    <a href="#" className="text-orange-500 hover:text-orange-600 font-medium">Privacy Policy</a>
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold text-lg hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Creating Account...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Account</span>
                        <FiArrowRight className="text-xl" />
                      </>
                    )}
                  </div>
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-400">Already registered?</span>
                </div>
              </div>

              {/* Login Link */}
              <div className="text-center">
                <Link
                  to={`/login${redirectParam ? `?redirect=${encodeURIComponent(redirectParam)}` : ''}`}
                  className="text-orange-500 hover:text-orange-600 font-bold transition-colors inline-flex items-center gap-1 group"
                >
                  Sign In to Your Account
                  <FiArrowRight className="text-sm group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* Footer */}
            <p className="text-center mt-6 text-gray-400 text-xs">
              © 2024 Marco Kesh. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerRegister;