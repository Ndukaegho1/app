import React from 'react';
import { Link } from 'react-router-dom';
import { MarketingLayout } from '../layouts/MarketingLayout';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Video,
  Users,
  Calendar,
  FileText,
  Shield,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Stethoscope,
  Activity,
  ClipboardList,
  FlaskConical,
  CreditCard,
  FolderOpen,
  Zap,
  Globe,
  Lock,
} from 'lucide-react';

const ProductPage = () => {
  const modules = [
    {
      id: 'telemedicine',
      icon: Video,
      title: 'Telemedicine',
      description: 'Secure video consultations with integrated patient records',
      features: [
        'HD video and audio calls with low latency',
        'Screen sharing for reviewing results',
        'Integrated prescription writing',
        'Automatic session recording (optional)',
        'Waiting room management',
        'Multi-party consultations',
      ],
      image: 'https://images.unsplash.com/photo-1758691461932-d0aa0ebf6b31?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA4Mzl8MHwxfHNlYXJjaHwzfHxkb2N0b3IlMjB2aWRlbyUyMGNhbGwlMjBwYXRpZW50fGVufDB8fHx8MTc3NTg0ODg3MHww&ixlib=rb-4.1.0&q=85',
    },
    {
      id: 'staff',
      icon: Users,
      title: 'Staff Management',
      description: 'Complete HRMS for your healthcare workforce',
      features: [
        'Role-based access control (Doctor, Nurse, Admin)',
        'Shift scheduling and availability management',
        'Department organization',
        'Performance tracking',
        'Credential management',
        'Communication tools',
      ],
      image: 'https://images.unsplash.com/photo-1758691462445-d03a94aa7656?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHw0fHxkb2N0b3IlMjBleGFtaW5pbmclMjBwYXRpZW50JTIwaG9zcGl0YWx8ZW58MHx8fHwxNzc1ODQ4ODc5fDA&ixlib=rb-4.1.0&q=85',
    },
    {
      id: 'patients',
      icon: Stethoscope,
      title: 'Patient Management',
      description: 'Comprehensive patient records and care coordination',
      features: [
        'Complete electronic health records',
        'Medical history and allergies tracking',
        'Prescription history',
        'Lab results integration',
        'Document attachments',
        'Care team coordination',
      ],
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800',
    },
    {
      id: 'appointments',
      icon: Calendar,
      title: 'Appointment System',
      description: 'Smart scheduling for in-person and virtual visits',
      features: [
        'Online booking for patients',
        'Doctor availability management',
        'Automated reminders via email/SMS',
        'Waitlist management',
        'Recurring appointment support',
        'Resource allocation',
      ],
      image: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800',
    },
    {
      id: 'billing',
      icon: CreditCard,
      title: 'Billing & Invoicing',
      description: 'Streamlined financial operations',
      features: [
        'Automated invoice generation',
        'Insurance claims management',
        'Payment tracking',
        'Financial reporting',
        'Multiple payment methods',
        'Discount management',
      ],
      image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800',
    },
    {
      id: 'documents',
      icon: FolderOpen,
      title: 'Document Management',
      description: 'Secure storage and organization for all documents',
      features: [
        'Folder-based organization',
        'Document classification',
        'Version history tracking',
        'Activity audit logs',
        'Patient/staff linking',
        'Bulk upload support',
      ],
      image: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800',
    },
  ];

  const integrations = [
    { name: 'Laboratory Systems', desc: 'Connect with lab equipment and LIMS' },
    { name: 'Pharmacy Networks', desc: 'Electronic prescriptions and refills' },
    { name: 'Insurance Providers', desc: 'Claims submission and verification' },
    { name: 'Payment Gateways', desc: 'Secure online payments' },
    { name: 'SMS/Email Services', desc: 'Automated notifications' },
    { name: 'EHR Systems', desc: 'Data exchange with existing systems' },
  ];

  return (
    <MarketingLayout>
      {/* Hero Section */}
      <section className="py-20 lg:py-32 bg-gradient-to-b from-[#E8F0ED]/30 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">Product Overview</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk'] tracking-tight">
              One platform for complete healthcare operations
            </h1>
            <p className="text-lg lg:text-xl text-[#687671] leading-relaxed mb-10 max-w-3xl mx-auto">
              Lumina OS unifies telemedicine, staff management, patient records, scheduling, billing, and analytics into a single, intuitive platform designed for real healthcare workflows.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" data-testid="product-cta-trial">
                <Button className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl px-8 py-6 text-base font-medium hover:-translate-y-0.5 transition-all duration-200">
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to="/contact" data-testid="product-cta-demo">
                <Button variant="outline" className="border-[#E5E5E0] text-[#1A211E] hover:bg-[#E8F0ED] rounded-xl px-8 py-6 text-base font-medium">
                  Request Demo
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Section */}
      <section className="py-20 lg:py-32" id="modules">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">Core Modules</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk']">
              Integrated modules that work together
            </h2>
            <p className="text-lg text-[#687671] leading-relaxed">
              Each module is designed to seamlessly connect with others, creating a unified system where data flows naturally across departments.
            </p>
          </div>

          <Tabs defaultValue="telemedicine" className="w-full">
            <TabsList className="flex flex-wrap justify-center gap-2 mb-12 bg-transparent">
              {modules.map((module) => {
                const Icon = module.icon;
                return (
                  <TabsTrigger
                    key={module.id}
                    value={module.id}
                    data-testid={`tab-${module.id}`}
                    className="px-4 py-3 rounded-xl text-sm font-medium data-[state=active]:bg-[#2D5A4C] data-[state=active]:text-white bg-[#E8F0ED] text-[#687671] hover:text-[#1A211E] transition-all duration-200"
                  >
                    <Icon className="w-4 h-4 mr-2 inline" />
                    {module.title}
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {modules.map((module) => (
              <TabsContent key={module.id} value={module.id} className="animate-fadeIn">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                  <div>
                    <div className="w-14 h-14 rounded-2xl bg-[#E8F0ED] flex items-center justify-center mb-6">
                      <module.icon className="w-7 h-7 text-[#2D5A4C]" />
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-[#1A211E] mb-4 font-['Cabinet_Grotesk']">
                      {module.title}
                    </h3>
                    <p className="text-lg text-[#687671] mb-8">{module.description}</p>
                    
                    <ul className="space-y-4">
                      {module.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-[#3A7D64] flex-shrink-0 mt-0.5" />
                          <span className="text-[#1A211E]">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="relative">
                    <img
                      src={module.image}
                      alt={module.title}
                      className="rounded-3xl shadow-xl"
                    />
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </section>

      {/* Role-Based Dashboards */}
      <section className="py-20 lg:py-32 bg-[#1A211E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">Role-Based Access</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6 font-['Cabinet_Grotesk']">
              Tailored dashboards for every role
            </h2>
            <p className="text-lg text-white/70 leading-relaxed">
              Doctors, nurses, and administrators each get purpose-built interfaces optimized for their specific workflows and responsibilities.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                role: 'Doctor',
                color: '#2D5A4C',
                features: ['Patient consultations', 'Prescription writing', 'Lab test requests', 'Telemedicine sessions', 'Availability management'],
              },
              {
                role: 'Nurse',
                color: '#4A7A8C',
                features: ['Patient vitals recording', 'Care coordination', 'Patient flow management', 'Lab result entry', 'Doctor assistance'],
              },
              {
                role: 'Admin',
                color: '#D48C70',
                features: ['User management', 'Billing oversight', 'Analytics dashboard', 'Document management', 'System configuration'],
              },
            ].map((item, i) => (
              <div
                key={i}
                className="p-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
                  style={{ backgroundColor: item.color }}
                >
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-4 font-['Cabinet_Grotesk']">
                  {item.role} Dashboard
                </h3>
                <ul className="space-y-3">
                  {item.features.map((feature, j) => (
                    <li key={j} className="flex items-center gap-2 text-white/70 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-[#3A7D64]" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">Security & Compliance</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk']">
                Enterprise-grade security for healthcare
              </h2>
              <p className="text-lg text-[#687671] mb-8">
                Lumina OS is built from the ground up with healthcare compliance in mind. Your data is protected by multiple layers of security.
              </p>
              
              <div className="grid grid-cols-2 gap-6">
                {[
                  { icon: Shield, label: 'HIPAA Compliant' },
                  { icon: Lock, label: 'End-to-End Encryption' },
                  { icon: Globe, label: 'SOC 2 Type II' },
                  { icon: Zap, label: '99.9% Uptime SLA' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-[#E8F0ED]">
                    <item.icon className="w-6 h-6 text-[#2D5A4C]" />
                    <span className="font-medium text-[#1A211E]">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {integrations.map((integration, i) => (
                <div key={i} className="p-6 rounded-2xl bg-white border border-[#E5E5E0] card-neumorphic">
                  <h4 className="font-semibold text-[#1A211E] mb-2">{integration.name}</h4>
                  <p className="text-sm text-[#687671]">{integration.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32 bg-[#2D5A4C]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 font-['Cabinet_Grotesk']">
            See Lumina OS in action
          </h2>
          <p className="text-lg text-white/80 mb-10 max-w-2xl mx-auto">
            Schedule a personalized demo to see how Lumina OS can transform your healthcare operations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/contact">
              <Button className="bg-white text-[#2D5A4C] hover:bg-[#E8F0ED] rounded-xl px-8 py-6 text-base font-medium hover:-translate-y-0.5 transition-all duration-200">
                Request Demo
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/register">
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

export default ProductPage;
