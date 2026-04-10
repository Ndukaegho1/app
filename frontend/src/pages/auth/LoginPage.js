import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { HeartPulse, Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, error, setError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError(null);
    
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      toast.success('Welcome back!');
      navigate('/dashboard');
    } else {
      toast.error(result.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <img
          src="https://images.unsplash.com/photo-1760105900163-97964e25c252?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAxODF8MHwxfHNlYXJjaHw0fHxhYnN0cmFjdCUyMHdhcm0lMjBncmFkaWVudCUyMHRleHR1cmV8ZW58MHx8fHwxNzc1ODQ4ODc5fDA&ixlib=rb-4.1.0&q=85"
          alt="Abstract gradient"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#2D5A4C]/80 to-[#1A211E]/80" />
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <HeartPulse className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold font-['Cabinet_Grotesk']">Lumina OS</span>
          </Link>
          
          <div className="max-w-md">
            <h2 className="text-3xl font-bold mb-4 font-['Cabinet_Grotesk']">
              Transform your healthcare operations
            </h2>
            <p className="text-white/80 leading-relaxed">
              Join hundreds of healthcare facilities using Lumina OS to deliver better patient care and streamline operations.
            </p>
          </div>
          
          <p className="text-white/60 text-sm">
            © {new Date().getFullYear()} Lumina OS. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-[#FAFAF8]">
        <div className="w-full max-w-md animate-fadeIn">
          {/* Mobile Logo */}
          <div className="lg:hidden mb-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-[#2D5A4C] flex items-center justify-center">
                <HeartPulse className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Lumina OS</span>
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#1A211E] mb-2 font-['Cabinet_Grotesk']">
              Welcome back
            </h1>
            <p className="text-[#687671]">
              Sign in to your account to continue
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="email" className="text-[#1A211E] font-medium">
                Email Address
              </Label>
              <div className="relative mt-2">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#687671]" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  data-testid="login-email"
                  className="pl-12 rounded-xl border-[#E5E5E0] focus:border-[#2D5A4C] focus:ring-[#2D5A4C] h-12"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-[#1A211E] font-medium">
                  Password
                </Label>
                <Link to="/forgot-password" className="text-sm text-[#2D5A4C] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-2">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#687671]" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  data-testid="login-password"
                  className="pl-12 pr-12 rounded-xl border-[#E5E5E0] focus:border-[#2D5A4C] focus:ring-[#2D5A4C] h-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#687671] hover:text-[#1A211E]"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              data-testid="login-submit"
              className="w-full bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl h-12 font-medium hover:-translate-y-0.5 transition-all duration-200"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign In
                  <ArrowRight className="w-5 h-5" />
                </span>
              )}
            </Button>
          </form>

          <p className="mt-8 text-center text-[#687671]">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#2D5A4C] font-medium hover:underline" data-testid="register-link">
              Sign up
            </Link>
          </p>

          {/* Demo Credentials */}
          <div className="mt-8 p-4 rounded-xl bg-[#E8F0ED] border border-[#2D5A4C]/10">
            <p className="text-xs font-semibold text-[#2D5A4C] mb-2">Demo Credentials</p>
            <div className="space-y-1 text-xs text-[#687671]">
              <p><strong>Admin:</strong> admin@lumina.com / Admin@123</p>
              <p><strong>Doctor:</strong> doctor@lumina.com / Doctor@123</p>
              <p><strong>Nurse:</strong> nurse@lumina.com / Nurse@123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
