import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import {
  HeartPulse,
  LayoutDashboard,
  Users,
  Calendar,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  Activity,
  Stethoscope,
  ClipboardList,
  FlaskConical,
  Video,
  CreditCard,
  FolderOpen,
  BarChart3,
  Bell,
  UserCog,
  Building2,
  ChevronDown,
} from 'lucide-react';

const DashboardLayout = ({ children, role }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Define navigation items based on role
  const getNavItems = () => {
    const basePath = `/dashboard/${role}`;
    
    if (role === 'doctor') {
      return [
        { name: 'Overview', icon: LayoutDashboard, href: basePath },
        { name: 'Patients', icon: Users, href: `${basePath}/patients` },
        { name: 'Appointments', icon: Calendar, href: `${basePath}/appointments` },
        { name: 'Telemedicine', icon: Video, href: `${basePath}/telemedicine` },
        { name: 'Prescriptions', icon: ClipboardList, href: `${basePath}/prescriptions` },
        { name: 'Lab Tests', icon: FlaskConical, href: `${basePath}/lab-tests` },
        { name: 'Availability', icon: Settings, href: `${basePath}/availability` },
      ];
    }
    
    if (role === 'nurse') {
      return [
        { name: 'Overview', icon: LayoutDashboard, href: basePath },
        { name: 'Patients', icon: Users, href: `${basePath}/patients` },
        { name: 'Vitals', icon: Activity, href: `${basePath}/vitals` },
        { name: 'Patient Flow', icon: Stethoscope, href: `${basePath}/patient-flow` },
        { name: 'Appointments', icon: Calendar, href: `${basePath}/appointments` },
        { name: 'Lab Results', icon: FlaskConical, href: `${basePath}/lab-results` },
      ];
    }
    
    if (role === 'admin') {
      return [
        { name: 'Overview', icon: LayoutDashboard, href: basePath },
        { name: 'Users', icon: UserCog, href: `${basePath}/users` },
        { name: 'Patients', icon: Users, href: `${basePath}/patients` },
        { name: 'Appointments', icon: Calendar, href: `${basePath}/appointments` },
        { name: 'Billing', icon: CreditCard, href: `${basePath}/billing` },
        { name: 'Documents', icon: FolderOpen, href: `${basePath}/documents` },
        { name: 'Analytics', icon: BarChart3, href: `${basePath}/analytics` },
        { name: 'Settings', icon: Settings, href: `${basePath}/settings` },
      ];
    }
    
    return [];
  };

  const navItems = getNavItems();

  const isActive = (href) => {
    if (href === `/dashboard/${role}`) {
      return location.pathname === href;
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-white border-r border-[#E5E5E0] pt-5 pb-4 overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center gap-2 px-6 mb-8">
            <div className="w-10 h-10 rounded-xl bg-[#2D5A4C] flex items-center justify-center">
              <HeartPulse className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Lumina OS</span>
          </div>

          {/* Role Badge */}
          <div className="px-6 mb-6">
            <div className="px-3 py-2 rounded-xl bg-[#E8F0ED] text-[#2D5A4C] text-xs font-semibold uppercase tracking-wider">
              {role} Dashboard
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    active
                      ? 'bg-[#2D5A4C] text-white'
                      : 'text-[#687671] hover:text-[#1A211E] hover:bg-[#E8F0ED]/50'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* User Menu - Bottom */}
          <div className="px-3 mt-auto pt-4 border-t border-[#E5E5E0]">
            <div className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-[#E8F0ED]/50 transition-colors cursor-pointer">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="bg-[#2D5A4C] text-white font-medium">
                  {user?.name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#1A211E] truncate">{user?.name}</p>
                <p className="text-xs text-[#687671] truncate">{user?.email}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={handleLogout}
              data-testid="logout-btn"
              className="w-full mt-2 justify-start text-[#687671] hover:text-[#B84A4A] hover:bg-red-50"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 glass border-b border-[#E5E5E0]/50">
        <div className="flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#2D5A4C] flex items-center justify-center">
              <HeartPulse className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Lumina OS</span>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-[#687671]">
              <Bell className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-[#687671]"
              data-testid="mobile-menu-toggle"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl animate-slideIn">
            <div className="flex flex-col h-full pt-5 pb-4 overflow-y-auto">
              {/* Logo */}
              <div className="flex items-center gap-2 px-6 mb-8">
                <div className="w-10 h-10 rounded-xl bg-[#2D5A4C] flex items-center justify-center">
                  <HeartPulse className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Lumina OS</span>
              </div>

              {/* Role Badge */}
              <div className="px-6 mb-6">
                <div className="px-3 py-2 rounded-xl bg-[#E8F0ED] text-[#2D5A4C] text-xs font-semibold uppercase tracking-wider">
                  {role} Dashboard
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 px-3 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                        active
                          ? 'bg-[#2D5A4C] text-white'
                          : 'text-[#687671] hover:text-[#1A211E] hover:bg-[#E8F0ED]/50'
                      }`}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              {/* User Info */}
              <div className="px-3 mt-auto pt-4 border-t border-[#E5E5E0]">
                <div className="flex items-center gap-3 px-3 py-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-[#2D5A4C] text-white font-medium">
                      {user?.name?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#1A211E] truncate">{user?.name}</p>
                    <p className="text-xs text-[#687671] truncate">{user?.email}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  onClick={handleLogout}
                  className="w-full mt-2 justify-start text-[#687671] hover:text-[#B84A4A] hover:bg-red-50"
                >
                  <LogOut className="w-5 h-5 mr-3" />
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="lg:pl-64 pt-16 lg:pt-0 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
