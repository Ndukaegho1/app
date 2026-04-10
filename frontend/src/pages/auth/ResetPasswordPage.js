import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { HeartPulse, Lock, ArrowRight, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { resetPassword, error, setError } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!password || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    if (!token) {
      toast.error('Invalid reset token');
      return;
    }

    setLoading(true);
    setError(null);
    
    const result = await resetPassword(token, password);
    setLoading(false);

    if (result.success) {
      setSuccess(true);
      toast.success('Password reset successfully!');
    } else {
      toast.error(result.error || 'Failed to reset password');
    }
  };

  const passwordRequirements = [
    { met: password.length >= 6, text: 'At least 6 characters' },
    { met: /[A-Z]/.test(password), text: 'One uppercase letter' },
    { met: /[0-9]/.test(password), text: 'One number' },
  ];

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] p-8">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-[#1A211E] mb-4 font-['Cabinet_Grotesk']">
            Invalid Reset Link
          </h1>
          <p className="text-[#687671] mb-6">
            This password reset link is invalid or has expired.
          </p>
          <Link to="/forgot-password">
            <Button className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl">
              Request New Link
            </Button>
          </Link>
        </div>
      </div>
    );
  }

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
              Create a new password
            </h2>
            <p className="text-white/80 leading-relaxed">
              Choose a strong password that you haven't used before to keep your account secure.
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

          {success ? (
            <div className="text-center animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-[#E8F0ED] flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8 text-[#3A7D64]" />
              </div>
              <h1 className="text-3xl font-bold text-[#1A211E] mb-4 font-['Cabinet_Grotesk']">
                Password Reset!
              </h1>
              <p className="text-[#687671] mb-8">
                Your password has been reset successfully. You can now sign in with your new password.
              </p>
              <Link to="/login">
                <Button className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl">
                  Sign In
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-[#1A211E] mb-2 font-['Cabinet_Grotesk']">
                  Set new password
                </h1>
                <p className="text-[#687671]">
                  Enter your new password below
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="password" className="text-[#1A211E] font-medium">
                    New Password
                  </Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#687671]" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      data-testid="reset-password"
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
                  {password && (
                    <div className="mt-2 space-y-1">
                      {passwordRequirements.map((req, i) => (
                        <div key={i} className={`flex items-center gap-2 text-xs ${req.met ? 'text-[#3A7D64]' : 'text-[#687671]'}`}>
                          <CheckCircle2 className={`w-3.5 h-3.5 ${req.met ? '' : 'opacity-40'}`} />
                          {req.text}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="confirmPassword" className="text-[#1A211E] font-medium">
                    Confirm Password
                  </Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#687671]" />
                    <Input
                      id="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      data-testid="reset-confirm-password"
                      className="pl-12 rounded-xl border-[#E5E5E0] focus:border-[#2D5A4C] focus:ring-[#2D5A4C] h-12"
                    />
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
                  data-testid="reset-submit"
                  className="w-full bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl h-12 font-medium hover:-translate-y-0.5 transition-all duration-200"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Resetting...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Reset Password
                      <ArrowRight className="w-5 h-5" />
                    </span>
                  )}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
