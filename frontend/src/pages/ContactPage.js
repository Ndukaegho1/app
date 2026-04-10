import React, { useState } from 'react';
import { MarketingLayout } from '../layouts/MarketingLayout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { toast } from 'sonner';
import axios from 'axios';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/contact`, formData);
      setSubmitted(true);
      toast.success('Message sent successfully!');
    } catch (err) {
      toast.error('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const contactInfo = [
    {
      icon: Mail,
      label: 'Email',
      value: 'contact@luminaos.health',
      href: 'mailto:contact@luminaos.health',
    },
    {
      icon: Phone,
      label: 'Phone',
      value: '+1 (555) 123-4567',
      href: 'tel:+15551234567',
    },
    {
      icon: MapPin,
      label: 'Address',
      value: '123 Healthcare Drive, San Francisco, CA 94102',
    },
    {
      icon: Clock,
      label: 'Business Hours',
      value: 'Mon - Fri: 9:00 AM - 6:00 PM PST',
    },
  ];

  return (
    <MarketingLayout>
      {/* Hero Section */}
      <section className="py-20 lg:py-32 bg-gradient-to-b from-[#E8F0ED]/30 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">Contact Us</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk'] tracking-tight">
              Get in touch
            </h1>
            <p className="text-lg lg:text-xl text-[#687671] leading-relaxed">
              Have questions about Lumina OS? Want to see a demo? We're here to help you transform your healthcare operations.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Form & Info Section */}
      <section className="py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
            {/* Contact Form */}
            <div className="p-8 lg:p-10 rounded-2xl bg-white border border-[#E5E5E0] card-neumorphic">
              {submitted ? (
                <div className="text-center py-12 animate-fadeIn">
                  <div className="w-16 h-16 rounded-full bg-[#E8F0ED] flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-8 h-8 text-[#3A7D64]" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#1A211E] mb-4 font-['Cabinet_Grotesk']">
                    Message Sent!
                  </h3>
                  <p className="text-[#687671] mb-8">
                    Thank you for reaching out. Our team will get back to you within 24 hours.
                  </p>
                  <Button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', subject: '', message: '' });
                    }}
                    variant="outline"
                    className="border-[#E5E5E0]"
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-[#1A211E] mb-2 font-['Cabinet_Grotesk']">
                    Send us a message
                  </h2>
                  <p className="text-[#687671] mb-8">
                    Fill out the form below and we'll get back to you shortly.
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="name" className="text-[#1A211E] font-medium">
                          Full Name *
                        </Label>
                        <Input
                          id="name"
                          data-testid="contact-name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="John Smith"
                          className="mt-2 rounded-xl border-[#E5E5E0] focus:border-[#2D5A4C] focus:ring-[#2D5A4C]"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email" className="text-[#1A211E] font-medium">
                          Email Address *
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          data-testid="contact-email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="john@example.com"
                          className="mt-2 rounded-xl border-[#E5E5E0] focus:border-[#2D5A4C] focus:ring-[#2D5A4C]"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="subject" className="text-[#1A211E] font-medium">
                        Subject *
                      </Label>
                      <Select
                        value={formData.subject}
                        onValueChange={(value) => setFormData({ ...formData, subject: value })}
                      >
                        <SelectTrigger
                          id="subject"
                          data-testid="contact-subject"
                          className="mt-2 rounded-xl border-[#E5E5E0] focus:border-[#2D5A4C]"
                        >
                          <SelectValue placeholder="Select a subject" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="demo">Request a Demo</SelectItem>
                          <SelectItem value="pricing">Pricing Information</SelectItem>
                          <SelectItem value="support">Technical Support</SelectItem>
                          <SelectItem value="partnership">Partnership Inquiry</SelectItem>
                          <SelectItem value="general">General Inquiry</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="message" className="text-[#1A211E] font-medium">
                        Message *
                      </Label>
                      <Textarea
                        id="message"
                        data-testid="contact-message"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Tell us how we can help..."
                        rows={5}
                        className="mt-2 rounded-xl border-[#E5E5E0] focus:border-[#2D5A4C] focus:ring-[#2D5A4C] resize-none"
                      />
                    </div>

                    <Button
                      type="submit"
                      data-testid="contact-submit"
                      disabled={loading}
                      className="w-full bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl py-6 font-medium hover:-translate-y-0.5 transition-all duration-200"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Sending...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Send className="w-5 h-5" />
                          Send Message
                        </span>
                      )}
                    </Button>
                  </form>
                </>
              )}
            </div>

            {/* Contact Info & Map */}
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk']">
                  Contact Information
                </h2>
                <div className="space-y-6">
                  {contactInfo.map((info, i) => {
                    const Icon = info.icon;
                    const Content = (
                      <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-[#E8F0ED]/50 transition-colors">
                        <div className="w-12 h-12 rounded-xl bg-[#E8F0ED] flex items-center justify-center flex-shrink-0">
                          <Icon className="w-6 h-6 text-[#2D5A4C]" />
                        </div>
                        <div>
                          <p className="text-sm text-[#687671] mb-1">{info.label}</p>
                          <p className="font-medium text-[#1A211E]">{info.value}</p>
                        </div>
                      </div>
                    );

                    return info.href ? (
                      <a key={i} href={info.href} className="block">
                        {Content}
                      </a>
                    ) : (
                      <div key={i}>{Content}</div>
                    );
                  })}
                </div>
              </div>

              {/* Map Placeholder */}
              <div className="rounded-2xl overflow-hidden h-[300px] bg-[#E8F0ED] border border-[#E5E5E0]">
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="w-12 h-12 text-[#2D5A4C] mx-auto mb-4" />
                    <p className="text-[#687671]">123 Healthcare Drive</p>
                    <p className="text-[#687671]">San Francisco, CA 94102</p>
                  </div>
                </div>
              </div>

              {/* Additional CTA */}
              <div className="p-6 rounded-2xl bg-[#2D5A4C] text-white">
                <h3 className="text-lg font-bold mb-2 font-['Cabinet_Grotesk']">
                  Prefer to schedule a call?
                </h3>
                <p className="text-white/80 text-sm mb-4">
                  Book a 30-minute call with our sales team to discuss your specific needs.
                </p>
                <Button
                  variant="secondary"
                  className="bg-white text-[#2D5A4C] hover:bg-[#E8F0ED] rounded-xl"
                >
                  Schedule a Call
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 lg:py-32 bg-[#E8F0ED]/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">FAQ</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-6">
            {[
              {
                q: 'How long does implementation take?',
                a: 'Most healthcare facilities can be fully onboarded within 2-4 weeks, depending on the size and complexity of operations.',
              },
              {
                q: 'Is Lumina OS HIPAA compliant?',
                a: 'Yes, Lumina OS is fully HIPAA compliant and undergoes regular security audits. We also maintain SOC 2 Type II certification.',
              },
              {
                q: 'Can I integrate with existing systems?',
                a: 'Yes, Lumina OS offers APIs and integrations with major laboratory systems, pharmacy networks, insurance providers, and EHR systems.',
              },
              {
                q: 'What kind of support do you offer?',
                a: 'We provide 24/7 technical support, dedicated customer success managers, comprehensive training resources, and regular check-ins.',
              },
            ].map((faq, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white border border-[#E5E5E0] card-neumorphic">
                <h3 className="text-lg font-bold text-[#1A211E] mb-2 font-['Cabinet_Grotesk']">{faq.q}</h3>
                <p className="text-[#687671] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default ContactPage;
