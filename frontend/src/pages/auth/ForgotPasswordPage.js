import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { HeartPulse, Mail, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

const ForgotPasswordPage = () => {
  const { forgotPassword, error, setError } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [resetLink, setResetLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email');
      return;
    }

    setLoading(true);
    setError(null);
    
    const result = await forgotPassword(email);
    setLoading(false);

    if (result.success) {
      setSubmitted(true);
      if (result.data?.reset_link_for_testing) {
        setResetLink(result.data.reset_link_for_testing);
      }
      toast.success('Password reset link sent!');
    } else {
      toast.error(result.error || 'Failed to send reset link');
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
              Forgot your password?
            </h2>
            <p className="text-white/80 leading-relaxed">
              No worries! Enter your email and we'll send you a link to reset your password.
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

          {submitted ? (
            <div className="text-center animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-[#E8F0ED] flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8 text-[#3A7D64]" />
              </div>
              <h1 className="text-3xl font-bold text-[#1A211E] mb-4 font-['Cabinet_Grotesk']">
                Check your email
              </h1>
              <p className="text-[#687671] mb-8">
                We've sent a password reset link to <span className="font-medium text-[#2D5A4C]">{email}</span>
              </p>

              {resetLink && (
                <div className="p-4 rounded-xl bg-[#E8F0ED] border border-[#2D5A4C]/10 mb-8 text-left">
                  <p className="text-xs font-semibold text-[#2D5A4C] mb-2">Testing Reset Link</p>
                  <a
                    href={resetLink}
                    className="text-sm text-[#2D5A4C] hover:underline break-all"
                  >
                    {resetLink}
                  </a>
                </div>
              )}

              <Link to="/login">
                <Button variant="outline" className="border-[#E5E5E0]">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Sign In
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-[#687671] hover:text-[#2D5A4C] mb-8 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </Link>

              <div className="mb-8">
                <h1 className="text-3xl font-bold text-[#1A211E] mb-2 font-['Cabinet_Grotesk']">
                  Reset password
                </h1>
                <p className="text-[#687671]">
                  Enter your email and we'll send you a reset link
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
                      data-testid="forgot-email"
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
                  data-testid="forgot-submit"
                  className="w-full bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl h-12 font-medium hover:-translate-y-0.5 transition-all duration-200"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Send Reset Link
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

export default ForgotPasswordPage;
