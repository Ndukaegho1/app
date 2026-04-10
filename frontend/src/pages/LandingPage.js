import React from 'react';
import { Link } from 'react-router-dom';
import { MarketingLayout } from '../layouts/MarketingLayout';
import { Button } from '../components/ui/button';
import {
  Video,
  Users,
  Calendar,
  FileText,
  Shield,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  Stethoscope,
  Building2,
  Clock,
  Star,
} from 'lucide-react';

const LandingPage = () => {
  const features = [
    {
      icon: Video,
      title: 'Telemedicine',
      description: 'Secure video consultations connecting doctors with patients remotely, reducing barriers to care access.',
    },
    {
      icon: Users,
      title: 'Staff Management',
      description: 'Complete HRMS for doctors, nurses, and administrative staff with scheduling and role-based access.',
    },
    {
      icon: FileText,
      title: 'Patient Records',
      description: 'Comprehensive electronic health records with medical history, prescriptions, and lab results.',
    },
    {
      icon: Calendar,
      title: 'Smart Scheduling',
      description: 'Intelligent appointment management with automated reminders and availability tracking.',
    },
    {
      icon: Shield,
      title: 'HIPAA Compliant',
      description: 'Enterprise-grade security with end-to-end encryption and full regulatory compliance.',
    },
    {
      icon: BarChart3,
      title: 'Analytics',
      description: 'Real-time insights into operations, patient outcomes, and financial performance.',
    },
  ];

  const stats = [
    { value: '500+', label: 'Healthcare Facilities' },
    { value: '50K+', label: 'Active Users' },
    { value: '2M+', label: 'Appointments' },
    { value: '99.9%', label: 'Uptime' },
  ];

  const testimonials = [
    {
      quote: "Lumina OS transformed how we deliver care. Our telemedicine adoption increased by 300% in the first quarter.",
      author: "Dr. Rebecca Martinez",
      role: "Chief Medical Officer, Metro Health",
    },
    {
      quote: "The integrated billing and document management saves our staff hours every day. Game changer for operations.",
      author: "James Wilson",
      role: "Hospital Administrator, Valley Medical",
    },
  ];

  return (
    <MarketingLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left Content */}
            <div className="animate-fadeIn">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E8F0ED] text-[#2D5A4C] text-sm font-medium mb-6">
                <Star className="w-4 h-4 fill-[#D48C70] text-[#D48C70]" />
                Trusted by 500+ healthcare facilities
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1A211E] tracking-tight leading-[1.1] mb-6 font-['Cabinet_Grotesk']">
                Healthcare operations,{' '}
                <span className="text-[#2D5A4C]">unified</span>
              </h1>
              
              <p className="text-lg lg:text-xl text-[#687671] leading-relaxed mb-8 max-w-lg">
                Lumina OS brings telemedicine, staff management, patient care, and billing into one integrated platform. Digitize your hospital operations and deliver better care.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register" data-testid="hero-get-started">
                  <Button className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl px-8 py-6 text-base font-medium hover:-translate-y-0.5 transition-all duration-200 w-full sm:w-auto">
                    Start Free Trial
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <Link to="/product" data-testid="hero-learn-more">
                  <Button variant="outline" className="border-[#E5E5E0] text-[#1A211E] hover:bg-[#E8F0ED] rounded-xl px-8 py-6 text-base font-medium w-full sm:w-auto">
                    See How It Works
                  </Button>
                </Link>
              </div>
            </div>
            
            {/* Right Image */}
            <div className="relative animate-fadeIn" style={{ animationDelay: '0.2s' }}>
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1761639935488-9df8b2ae4481?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjd8MHwxfHNlYXJjaHwzfHxtb2Rlcm4lMjBob3NwaXRhbCUyMGludGVyaW9yJTIwYXJjaGl0ZWN0dXJlfGVufDB8fHx8MTc3NTg0ODg3MHww&ixlib=rb-4.1.0&q=85"
                  alt="Modern hospital"
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A211E]/20 to-transparent" />
              </div>
              
              {/* Floating Card */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-lg p-5 card-neumorphic animate-fadeIn" style={{ animationDelay: '0.4s' }}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#E8F0ED] flex items-center justify-center">
                    <Video className="w-6 h-6 text-[#2D5A4C]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1A211E]">Active Sessions</p>
                    <p className="text-2xl font-bold text-[#2D5A4C]">1,247</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Background decoration */}
        <div className="absolute top-0 right-0 -z-10 w-1/2 h-full bg-gradient-to-l from-[#E8F0ED]/30 to-transparent" />
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-[#2D5A4C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center animate-fadeIn" style={{ animationDelay: `${index * 0.1}s` }}>
                <p className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2 font-['Cabinet_Grotesk']">
                  {stat.value}
                </p>
                <p className="text-sm text-white/70">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 lg:py-32" id="features">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">Platform Features</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk']">
              Everything your hospital needs
            </h2>
            <p className="text-lg text-[#687671] leading-relaxed">
              From patient intake to billing, Lumina OS handles every aspect of healthcare operations with integrated modules designed for real hospital workflows.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="p-8 rounded-2xl bg-white border border-[#E5E5E0] hover:shadow-lg hover:-translate-y-1 transition-all duration-300 card-neumorphic"
                  data-testid={`feature-${index}`}
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#E8F0ED] flex items-center justify-center mb-6">
                    <Icon className="w-7 h-7 text-[#2D5A4C]" />
                  </div>
                  <h3 className="text-xl font-semibold text-[#1A211E] mb-3 font-['Cabinet_Grotesk']">
                    {feature.title}
                  </h3>
                  <p className="text-[#687671] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 lg:py-32 bg-[#E8F0ED]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">How It Works</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk']">
                Seamless integration into your existing workflow
              </h2>
              <p className="text-lg text-[#687671] leading-relaxed mb-8">
                Lumina OS is designed to enhance, not disrupt. Our platform adapts to how your teams already work, providing tools that feel intuitive from day one.
              </p>
              
              <div className="space-y-6">
                {[
                  { title: 'Deploy in Days', desc: 'Cloud-based setup requires minimal IT involvement' },
                  { title: 'Train in Hours', desc: 'Intuitive interface means staff are productive quickly' },
                  { title: 'Scale Instantly', desc: 'Add departments, facilities, or users as you grow' },
                ].map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-[#2D5A4C] flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-[#1A211E] mb-1">{item.title}</h4>
                      <p className="text-[#687671]">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1758691461932-d0aa0ebf6b31?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA4Mzl8MHwxfHNlYXJjaHwzfHxkb2N0b3IlMjB2aWRlbyUyMGNhbGwlMjBwYXRpZW50fGVufDB8fHx8MTc3NTg0ODg3MHww&ixlib=rb-4.1.0&q=85"
                alt="Doctor on video call"
                className="rounded-3xl shadow-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">Testimonials</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">
              Trusted by healthcare leaders
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="p-8 lg:p-10 rounded-2xl bg-white border border-[#E5E5E0] card-neumorphic"
              >
                <p className="text-lg text-[#1A211E] leading-relaxed mb-6 italic">
                  "{testimonial.quote}"
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#E8F0ED] flex items-center justify-center">
                    <span className="text-[#2D5A4C] font-bold">{testimonial.author.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-[#1A211E]">{testimonial.author}</p>
                    <p className="text-sm text-[#687671]">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32 bg-[#2D5A4C]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 font-['Cabinet_Grotesk']">
            Ready to transform your healthcare operations?
          </h2>
          <p className="text-lg text-white/80 mb-10 max-w-2xl mx-auto">
            Join hundreds of healthcare facilities already using Lumina OS to deliver better patient care and streamline operations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" data-testid="cta-get-started">
              <Button className="bg-white text-[#2D5A4C] hover:bg-[#E8F0ED] rounded-xl px-8 py-6 text-base font-medium hover:-translate-y-0.5 transition-all duration-200">
                Start Free Trial
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/contact" data-testid="cta-contact">
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-xl px-8 py-6 text-base font-medium">
                Talk to Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default LandingPage;
