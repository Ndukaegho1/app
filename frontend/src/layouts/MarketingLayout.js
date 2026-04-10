import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, HeartPulse, ChevronDown } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';

export const MarketingHeader = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  const navLinks = [
    { name: 'Product', href: '/product' },
    { name: 'About', href: '/about' },
    { name: 'Insights', href: '/insights' },
    { name: 'Contact', href: '/contact' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-[#E5E5E0]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group" data-testid="logo-link">
            <div className="w-10 h-10 rounded-xl bg-[#2D5A4C] flex items-center justify-center group-hover:-translate-y-0.5 transition-transform duration-200">
              <HeartPulse className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Lumina OS</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                data-testid={`nav-${link.name.toLowerCase()}`}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive(link.href)
                    ? 'bg-[#E8F0ED] text-[#2D5A4C]'
                    : 'text-[#687671] hover:text-[#1A211E] hover:bg-[#E8F0ED]/50'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <Link to="/dashboard" data-testid="dashboard-link">
                <Button className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl px-6 hover:-translate-y-0.5 transition-transform duration-200">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" data-testid="login-link">
                  <Button variant="ghost" className="text-[#687671] hover:text-[#1A211E] hover:bg-[#E8F0ED]/50 rounded-xl">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register" data-testid="get-started-link">
                  <Button className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl px-6 hover:-translate-y-0.5 transition-transform duration-200">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-[#687671] hover:text-[#1A211E] hover:bg-[#E8F0ED]/50"
            data-testid="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-[#E5E5E0]/50 animate-fadeIn">
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive(link.href)
                      ? 'bg-[#E8F0ED] text-[#2D5A4C]'
                      : 'text-[#687671] hover:text-[#1A211E] hover:bg-[#E8F0ED]/50'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-4 mt-2 border-t border-[#E5E5E0]/50 flex flex-col gap-2">
                {user ? (
                  <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl">
                      Dashboard
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full rounded-xl border-[#E5E5E0]">
                        Sign In
                      </Button>
                    </Link>
                    <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                      <Button className="w-full bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl">
                        Get Started
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export const MarketingFooter = () => {
  const footerLinks = {
    Product: [
      { name: 'Features', href: '/product' },
      { name: 'Pricing', href: '/product#pricing' },
      { name: 'Integrations', href: '/product#integrations' },
    ],
    Company: [
      { name: 'About', href: '/about' },
      { name: 'Careers', href: '/about#careers' },
      { name: 'Contact', href: '/contact' },
    ],
    Resources: [
      { name: 'Insights', href: '/insights' },
      { name: 'Documentation', href: '#' },
      { name: 'Support', href: '/contact' },
    ],
    Legal: [
      { name: 'Privacy', href: '#' },
      { name: 'Terms', href: '#' },
      { name: 'HIPAA', href: '#' },
    ],
  };

  return (
    <footer className="bg-[#1A211E] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#2D5A4C] flex items-center justify-center">
                <HeartPulse className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold font-['Cabinet_Grotesk']">Lumina OS</span>
            </Link>
            <p className="text-[#A0A8A5] text-sm leading-relaxed mb-6">
              Transforming healthcare delivery through integrated telemedicine, staff management, and patient care solutions.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-10 h-10 rounded-xl bg-[#2D5A4C]/20 flex items-center justify-center text-[#A0A8A5] hover:text-white hover:bg-[#2D5A4C]/40 transition-all duration-200">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
              </a>
              <a href="#" className="w-10 h-10 rounded-xl bg-[#2D5A4C]/20 flex items-center justify-center text-[#A0A8A5] hover:text-white hover:bg-[#2D5A4C]/40 transition-all duration-200">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              </a>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-xs tracking-[0.2em] uppercase font-bold text-[#A0A8A5] mb-4">{category}</h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.href}
                      className="text-sm text-[#A0A8A5] hover:text-white transition-colors duration-200"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-8 border-t border-[#2D5A4C]/30 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-[#A0A8A5]">
            © {new Date().getFullYear()} Lumina OS. All rights reserved.
          </p>
          <p className="text-sm text-[#A0A8A5]">
            HIPAA Compliant · SOC 2 Type II · ISO 27001
          </p>
        </div>
      </div>
    </footer>
  );
};

export const MarketingLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <MarketingHeader />
      <main className="pt-16 lg:pt-20">
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
};

export default MarketingLayout;
