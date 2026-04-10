import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { HeartPulse, User, Phone, Building2, Stethoscope, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

const OnboardingPage = () => {
  const navigate = useNavigate();
  const { user, completeOnboarding, error, setError } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    specialization: '',
    department: '',
    bio: '',
  });

  const handleComplete = async () => {
    setLoading(true);
    setError(null);
    
    const result = await completeOnboarding(formData);
    setLoading(false);

    if (result.success) {
      toast.success('Welcome to Lumina OS!');
      navigate('/dashboard');
    } else {
      toast.error(result.error || 'Failed to complete onboarding');
    }
  };

  const steps = [
    {
      title: 'Personal Details',
      description: 'Tell us a bit about yourself',
      icon: User,
    },
    {
      title: 'Professional Info',
      description: 'Your role and specialization',
      icon: Stethoscope,
    },
    {
      title: 'Get Started',
      description: "You're all set!",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-[#E5E5E0]">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-[#2D5A4C] flex items-center justify-center">
            <HeartPulse className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Lumina OS</span>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="px-6 py-8 border-b border-[#E5E5E0] bg-white">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between">
            {steps.map((s, i) => {
              const Icon = s.icon;
              const isActive = i + 1 === step;
              const isComplete = i + 1 < step;
              
              return (
                <div key={i} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                        isComplete ? 'bg-[#3A7D64] text-white' :
                        isActive ? 'bg-[#2D5A4C] text-white' :
                        'bg-[#E8F0ED] text-[#687671]'
                      }`}
                    >
                      {isComplete ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                    </div>
                    <span className={`mt-2 text-sm font-medium hidden sm:block ${isActive ? 'text-[#2D5A4C]' : 'text-[#687671]'}`}>
                      {s.title}
                    </span>
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-4 ${isComplete ? 'bg-[#3A7D64]' : 'bg-[#E5E5E0]'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-lg animate-fadeIn">
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-[#1A211E] mb-2 font-['Cabinet_Grotesk']">
                  Welcome, {user?.name?.split(' ')[0]}!
                </h1>
                <p className="text-[#687671]">
                  Let's get you set up. First, some basic details.
                </p>
              </div>

              <div>
                <Label htmlFor="phone" className="text-[#1A211E] font-medium">
                  Phone Number
                </Label>
                <div className="relative mt-2">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#687671]" />
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (555) 123-4567"
                    data-testid="onboarding-phone"
                    className="pl-12 rounded-xl border-[#E5E5E0] focus:border-[#2D5A4C] focus:ring-[#2D5A4C] h-12"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="department" className="text-[#1A211E] font-medium">
                  Department
                </Label>
                <div className="relative mt-2">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#687671]" />
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="e.g., Cardiology, Emergency, General"
                    data-testid="onboarding-department"
                    className="pl-12 rounded-xl border-[#E5E5E0] focus:border-[#2D5A4C] focus:ring-[#2D5A4C] h-12"
                  />
                </div>
              </div>

              <Button
                onClick={() => setStep(2)}
                data-testid="onboarding-next-1"
                className="w-full bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl h-12 font-medium hover:-translate-y-0.5 transition-all duration-200"
              >
                Continue
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-[#1A211E] mb-2 font-['Cabinet_Grotesk']">
                  Professional Info
                </h1>
                <p className="text-[#687671]">
                  Help us personalize your experience.
                </p>
              </div>

              {user?.role === 'doctor' && (
                <div>
                  <Label htmlFor="specialization" className="text-[#1A211E] font-medium">
                    Specialization
                  </Label>
                  <div className="relative mt-2">
                    <Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#687671]" />
                    <Input
                      id="specialization"
                      value={formData.specialization}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      placeholder="e.g., Cardiology, Pediatrics, General Medicine"
                      data-testid="onboarding-specialization"
                      className="pl-12 rounded-xl border-[#E5E5E0] focus:border-[#2D5A4C] focus:ring-[#2D5A4C] h-12"
                    />
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="bio" className="text-[#1A211E] font-medium">
                  Short Bio (Optional)
                </Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell us about your experience and expertise..."
                  data-testid="onboarding-bio"
                  rows={4}
                  className="mt-2 rounded-xl border-[#E5E5E0] focus:border-[#2D5A4C] focus:ring-[#2D5A4C] resize-none"
                />
              </div>

              <div className="flex gap-4">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1 rounded-xl border-[#E5E5E0]"
                >
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Back
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  data-testid="onboarding-next-2"
                  className="flex-1 bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl font-medium hover:-translate-y-0.5 transition-all duration-200"
                >
                  Continue
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-[#E8F0ED] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10 text-[#3A7D64]" />
              </div>
              
              <div>
                <h1 className="text-3xl font-bold text-[#1A211E] mb-2 font-['Cabinet_Grotesk']">
                  You're all set!
                </h1>
                <p className="text-[#687671]">
                  Welcome to Lumina OS. Let's start transforming how you deliver healthcare.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#E8F0ED] text-left space-y-4">
                <h3 className="font-semibold text-[#1A211E]">What you can do:</h3>
                <div className="space-y-3">
                  {user?.role === 'doctor' && (
                    <>
                      <div className="flex items-center gap-2 text-[#687671]">
                        <CheckCircle2 className="w-4 h-4 text-[#3A7D64]" />
                        View and manage your patients
                      </div>
                      <div className="flex items-center gap-2 text-[#687671]">
                        <CheckCircle2 className="w-4 h-4 text-[#3A7D64]" />
                        Conduct telemedicine consultations
                      </div>
                      <div className="flex items-center gap-2 text-[#687671]">
                        <CheckCircle2 className="w-4 h-4 text-[#3A7D64]" />
                        Write prescriptions and request lab tests
                      </div>
                    </>
                  )}
                  {user?.role === 'nurse' && (
                    <>
                      <div className="flex items-center gap-2 text-[#687671]">
                        <CheckCircle2 className="w-4 h-4 text-[#3A7D64]" />
                        Record patient vitals
                      </div>
                      <div className="flex items-center gap-2 text-[#687671]">
                        <CheckCircle2 className="w-4 h-4 text-[#3A7D64]" />
                        Manage patient flow
                      </div>
                      <div className="flex items-center gap-2 text-[#687671]">
                        <CheckCircle2 className="w-4 h-4 text-[#3A7D64]" />
                        Coordinate care activities
                      </div>
                    </>
                  )}
                  {user?.role === 'admin' && (
                    <>
                      <div className="flex items-center gap-2 text-[#687671]">
                        <CheckCircle2 className="w-4 h-4 text-[#3A7D64]" />
                        Manage users and permissions
                      </div>
                      <div className="flex items-center gap-2 text-[#687671]">
                        <CheckCircle2 className="w-4 h-4 text-[#3A7D64]" />
                        View analytics and reports
                      </div>
                      <div className="flex items-center gap-2 text-[#687671]">
                        <CheckCircle2 className="w-4 h-4 text-[#3A7D64]" />
                        Handle billing and documents
                      </div>
                    </>
                  )}
                </div>
              </div>

              {error && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
                  {error}
                </div>
              )}

              <div className="flex gap-4">
                <Button
                  variant="outline"
                  onClick={() => setStep(2)}
                  className="flex-1 rounded-xl border-[#E5E5E0]"
                >
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Back
                </Button>
                <Button
                  onClick={handleComplete}
                  disabled={loading}
                  data-testid="onboarding-complete"
                  className="flex-1 bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl font-medium hover:-translate-y-0.5 transition-all duration-200"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Starting...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Go to Dashboard
                      <ArrowRight className="w-5 h-5" />
                    </span>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
