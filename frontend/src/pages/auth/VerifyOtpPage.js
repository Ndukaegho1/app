import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '../../components/ui/input-otp';
import { HeartPulse, Mail, ArrowRight, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

const VerifyOtpPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyOtp, resendOtp, error, setError } = useAuth();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const email = location.state?.email || '';
  const otpForTesting = location.state?.otpForTesting;

  useEffect(() => {
    if (!email) {
      navigate('/register');
    }
  }, [email, navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleVerify = async () => {
    if (otp.length !== 6) {
      toast.error('Please enter the complete OTP');
      return;
    }

    setLoading(true);
    setError(null);
    
    const result = await verifyOtp(email, otp);
    setLoading(false);

    if (result.success) {
      toast.success('Email verified successfully!');
      navigate('/onboarding');
    } else {
      toast.error(result.error || 'Verification failed');
    }
  };

  const handleResend = async () => {
    setResending(true);
    const result = await resendOtp(email);
    setResending(false);

    if (result.success) {
      toast.success('New OTP sent to your email');
      setCountdown(60);
      if (result.data?.otp_for_testing) {
        toast.info(`Testing OTP: ${result.data.otp_for_testing}`);
      }
    } else {
      toast.error(result.error || 'Failed to resend OTP');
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
              Almost there!
            </h2>
            <p className="text-white/80 leading-relaxed">
              Verify your email to complete registration and start using Lumina OS to transform your healthcare operations.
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

          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-[#E8F0ED] flex items-center justify-center mx-auto mb-6">
              <Mail className="w-8 h-8 text-[#2D5A4C]" />
            </div>
            <h1 className="text-3xl font-bold text-[#1A211E] mb-2 font-['Cabinet_Grotesk']">
              Verify your email
            </h1>
            <p className="text-[#687671]">
              We've sent a 6-digit code to
            </p>
            <p className="text-[#2D5A4C] font-medium">{email}</p>
          </div>

          <div className="space-y-6">
            <div className="flex justify-center">
              <InputOTP
                maxLength={6}
                value={otp}
                onChange={(value) => setOtp(value)}
                data-testid="otp-input"
              >
                <InputOTPGroup className="gap-2">
                  <InputOTPSlot index={0} className="rounded-xl border-[#E5E5E0] w-12 h-14 text-xl" />
                  <InputOTPSlot index={1} className="rounded-xl border-[#E5E5E0] w-12 h-14 text-xl" />
                  <InputOTPSlot index={2} className="rounded-xl border-[#E5E5E0] w-12 h-14 text-xl" />
                  <InputOTPSlot index={3} className="rounded-xl border-[#E5E5E0] w-12 h-14 text-xl" />
                  <InputOTPSlot index={4} className="rounded-xl border-[#E5E5E0] w-12 h-14 text-xl" />
                  <InputOTPSlot index={5} className="rounded-xl border-[#E5E5E0] w-12 h-14 text-xl" />
                </InputOTPGroup>
              </InputOTP>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm text-center">
                {error}
              </div>
            )}

            <Button
              onClick={handleVerify}
              disabled={loading || otp.length !== 6}
              data-testid="verify-submit"
              className="w-full bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl h-12 font-medium hover:-translate-y-0.5 transition-all duration-200"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verifying...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Verify Email
                  <ArrowRight className="w-5 h-5" />
                </span>
              )}
            </Button>

            <div className="text-center">
              <p className="text-[#687671] text-sm mb-2">Didn't receive the code?</p>
              <Button
                variant="ghost"
                onClick={handleResend}
                disabled={resending || countdown > 0}
                data-testid="resend-otp"
                className="text-[#2D5A4C] hover:text-[#22453A]"
              >
                {resending ? (
                  <span className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Sending...
                  </span>
                ) : countdown > 0 ? (
                  `Resend in ${countdown}s`
                ) : (
                  <span className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4" />
                    Resend Code
                  </span>
                )}
              </Button>
            </div>

            {/* Testing OTP Display */}
            {otpForTesting && (
              <div className="p-4 rounded-xl bg-[#E8F0ED] border border-[#2D5A4C]/10 text-center">
                <p className="text-xs font-semibold text-[#2D5A4C] mb-1">Testing OTP</p>
                <p className="text-2xl font-bold text-[#2D5A4C] font-mono tracking-widest">{otpForTesting}</p>
              </div>
            )}
          </div>

          <p className="mt-8 text-center text-[#687671]">
            Wrong email?{' '}
            <Link to="/register" className="text-[#2D5A4C] font-medium hover:underline">
              Go back
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtpPage;
