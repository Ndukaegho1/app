import React from 'react';
import { Link } from 'react-router-dom';
import { MarketingLayout } from '../layouts/MarketingLayout';
import { Button } from '../components/ui/button';
import {
  Target,
  Users,
  Globe,
  Heart,
  Shield,
  Zap,
  ArrowRight,
} from 'lucide-react';

const AboutPage = () => {
  const values = [
    {
      icon: Heart,
      title: 'Patient-First',
      description: 'Every feature we build is designed to improve patient outcomes and care quality.',
    },
    {
      icon: Shield,
      title: 'Security',
      description: 'Healthcare data requires the highest level of protection. Security is built into our DNA.',
    },
    {
      icon: Zap,
      title: 'Innovation',
      description: 'We continuously push boundaries to bring the latest technology to healthcare.',
    },
    {
      icon: Globe,
      title: 'Accessibility',
      description: 'Healthcare should be accessible to everyone, regardless of location or resources.',
    },
  ];

  const team = [
    {
      name: 'Dr. Amanda Foster',
      role: 'Chief Executive Officer',
      bio: 'Former hospital CMO with 20 years of clinical experience',
    },
    {
      name: 'Michael Chen',
      role: 'Chief Technology Officer',
      bio: 'Led engineering at multiple health-tech startups',
    },
    {
      name: 'Dr. Sarah Williams',
      role: 'Chief Medical Officer',
      bio: 'Board-certified physician and health informatics expert',
    },
    {
      name: 'James Rodriguez',
      role: 'Chief Product Officer',
      bio: 'Product leader with background in enterprise SaaS',
    },
  ];

  const milestones = [
    { year: '2019', title: 'Founded', desc: 'Lumina OS founded with a mission to modernize healthcare delivery' },
    { year: '2020', title: 'Telemedicine Launch', desc: 'Launched telemedicine module in response to global healthcare needs' },
    { year: '2021', title: 'Series A', desc: 'Raised $15M to expand platform capabilities' },
    { year: '2022', title: '100 Facilities', desc: 'Reached milestone of 100 healthcare facilities on platform' },
    { year: '2023', title: 'AI Integration', desc: 'Introduced AI-powered diagnostics assistance' },
    { year: '2024', title: '500+ Partners', desc: 'Grew to serve over 500 healthcare organizations' },
  ];

  return (
    <MarketingLayout>
      {/* Hero Section */}
      <section className="py-20 lg:py-32 bg-gradient-to-b from-[#E8F0ED]/30 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">About Lumina OS</p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk'] tracking-tight">
                Building the future of healthcare operations
              </h1>
              <p className="text-lg lg:text-xl text-[#687671] leading-relaxed mb-8">
                We started Lumina OS because we saw healthcare workers struggling with disconnected systems, paper-based processes, and technology that got in the way of patient care. Our mission is to change that.
              </p>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1758691462445-d03a94aa7656?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHw0fHxkb2N0b3IlMjBleGFtaW5pbmclMjBwYXRpZW50JTIwaG9zcGl0YWx8ZW58MHx8fHwxNzc1ODQ4ODc5fDA&ixlib=rb-4.1.0&q=85"
                alt="Healthcare team"
                className="rounded-3xl shadow-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <div className="w-16 h-16 rounded-2xl bg-[#2D5A4C] flex items-center justify-center mx-auto mb-6">
              <Target className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk']">
              Our Mission
            </h2>
            <p className="text-xl text-[#687671] leading-relaxed">
              To empower healthcare organizations with technology that improves operational efficiency, enhances patient care quality, and makes healthcare more accessible through integrated digital solutions.
            </p>
          </div>

          {/* Challenge & Solution */}
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            <div className="p-8 lg:p-10 rounded-2xl bg-[#FFF5F2] border border-[#D48C70]/20">
              <h3 className="text-2xl font-bold text-[#1A211E] mb-4 font-['Cabinet_Grotesk']">
                The Challenge
              </h3>
              <p className="text-[#687671] leading-relaxed mb-4">
                Healthcare organizations today face fragmented systems that don't communicate with each other. Doctors use one system for records, another for scheduling, and paper for prescriptions. Nurses spend more time on documentation than patient care.
              </p>
              <p className="text-[#687671] leading-relaxed">
                Administrators lack visibility into operations, and patients struggle with disjointed care experiences. The result: inefficiency, errors, and burnout.
              </p>
            </div>
            <div className="p-8 lg:p-10 rounded-2xl bg-[#E8F0ED] border border-[#2D5A4C]/20">
              <h3 className="text-2xl font-bold text-[#1A211E] mb-4 font-['Cabinet_Grotesk']">
                Our Solution
              </h3>
              <p className="text-[#687671] leading-relaxed mb-4">
                Lumina OS brings everything together in one unified platform. Telemedicine, patient records, scheduling, billing, and analytics work seamlessly together, with role-based dashboards that show each user exactly what they need.
              </p>
              <p className="text-[#687671] leading-relaxed">
                The result: healthcare workers can focus on patients, administrators gain operational clarity, and patients receive coordinated, high-quality care.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 lg:py-32 bg-[#1A211E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">Our Values</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6 font-['Cabinet_Grotesk']">
              What drives us every day
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, i) => {
              const Icon = value.icon;
              return (
                <div key={i} className="text-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#2D5A4C] flex items-center justify-center mx-auto mb-6">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3 font-['Cabinet_Grotesk']">{value.title}</h3>
                  <p className="text-white/70 leading-relaxed">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">Our Journey</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk']">
              Key milestones
            </h2>
          </div>

          <div className="relative">
            {/* Timeline line */}
            <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-[#E5E5E0] transform -translate-x-1/2" />
            
            <div className="space-y-12 lg:space-y-0">
              {milestones.map((milestone, i) => (
                <div
                  key={i}
                  className={`relative lg:flex items-center ${i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} ${i > 0 ? 'lg:mt-12' : ''}`}
                >
                  <div className={`lg:w-1/2 ${i % 2 === 0 ? 'lg:pr-12 lg:text-right' : 'lg:pl-12'}`}>
                    <div className="p-6 rounded-2xl bg-white border border-[#E5E5E0] card-neumorphic">
                      <span className="text-sm font-bold text-[#D48C70]">{milestone.year}</span>
                      <h3 className="text-xl font-bold text-[#1A211E] mt-1 mb-2 font-['Cabinet_Grotesk']">{milestone.title}</h3>
                      <p className="text-[#687671]">{milestone.desc}</p>
                    </div>
                  </div>
                  
                  {/* Timeline dot */}
                  <div className="hidden lg:flex absolute left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full bg-[#2D5A4C] border-4 border-white" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 lg:py-32 bg-[#E8F0ED]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">Leadership</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk']">
              Meet our team
            </h2>
            <p className="text-lg text-[#687671] leading-relaxed">
              Our leadership brings together decades of experience in healthcare, technology, and product development.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white border border-[#E5E5E0] card-neumorphic text-center">
                <div className="w-20 h-20 rounded-full bg-[#E8F0ED] flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-[#2D5A4C]">{member.name.charAt(0)}</span>
                </div>
                <h3 className="text-lg font-bold text-[#1A211E] mb-1 font-['Cabinet_Grotesk']">{member.name}</h3>
                <p className="text-sm text-[#D48C70] font-medium mb-3">{member.role}</p>
                <p className="text-sm text-[#687671]">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32 bg-[#2D5A4C]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 font-['Cabinet_Grotesk']">
            Join us in transforming healthcare
          </h2>
          <p className="text-lg text-white/80 mb-10 max-w-2xl mx-auto">
            Whether you're a healthcare organization looking to modernize or a talented individual wanting to make an impact, we'd love to connect.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/contact" data-testid="about-cta-contact">
              <Button className="bg-white text-[#2D5A4C] hover:bg-[#E8F0ED] rounded-xl px-8 py-6 text-base font-medium hover:-translate-y-0.5 transition-all duration-200">
                Get in Touch
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/register" data-testid="about-cta-trial">
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-xl px-8 py-6 text-base font-medium">
                Start Free Trial
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default AboutPage;
