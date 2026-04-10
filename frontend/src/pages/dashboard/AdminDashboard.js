import React, { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { toast } from 'sonner';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  Users,
  UserCog,
  Calendar,
  CreditCard,
  FolderOpen,
  BarChart3,
  Settings,
  DollarSign,
  TrendingUp,
  FileText,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Download,
  Upload,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Overview Page
const AdminOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get(`${API}/analytics/dashboard`, { withCredentials: true });
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = stats ? [
    { title: 'Total Patients', value: stats.total_patients, icon: Users, color: 'bg-[#2D5A4C]', change: '+12%' },
    { title: 'Total Doctors', value: stats.total_doctors, icon: UserCog, color: 'bg-[#4A7A8C]', change: '+5%' },
    { title: "Today's Appointments", value: stats.appointments_today, icon: Calendar, color: 'bg-[#D48C70]', change: '+8%' },
    { title: 'Total Revenue', value: `$${stats.total_revenue?.toLocaleString() || 0}`, icon: DollarSign, color: 'bg-[#3A7D64]', change: '+15%' },
  ] : [];

  const appointmentData = stats?.appointments_by_status ? [
    { name: 'Scheduled', value: stats.appointments_by_status.scheduled || 0, color: '#4A7A8C' },
    { name: 'Completed', value: stats.appointments_by_status.completed || 0, color: '#3A7D64' },
    { name: 'Cancelled', value: stats.appointments_by_status.cancelled || 0, color: '#D48C70' },
    { name: 'In Progress', value: stats.appointments_by_status['in-progress'] || 0, color: '#2D5A4C' },
  ] : [];

  return (
    <div className="space-y-8 animate-fadeIn" data-testid="admin-overview">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">
          Welcome back, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-[#687671] mt-1">Here's your system overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          [1, 2, 3, 4].map(i => (
            <Card key={i} className="card-neumorphic border-[#E5E5E0] animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-[#E8F0ED] rounded" />
              </CardContent>
            </Card>
          ))
        ) : (
          statCards.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <Card key={i} className="card-neumorphic border-[#E5E5E0]">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-[#687671]">{stat.title}</p>
                      <p className="text-3xl font-bold text-[#1A211E] mt-1">{stat.value}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <TrendingUp className="w-3 h-3 text-[#3A7D64]" />
                        <span className="text-xs text-[#3A7D64]">{stat.change}</span>
                      </div>
                    </div>
                    <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="card-neumorphic border-[#E5E5E0]">
          <CardHeader>
            <CardTitle className="text-xl font-['Cabinet_Grotesk']">Appointments by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={appointmentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {appointmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="card-neumorphic border-[#E5E5E0]">
          <CardHeader>
            <CardTitle className="text-xl font-['Cabinet_Grotesk']">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/dashboard/admin/users" className="block">
              <div className="flex items-center justify-between p-4 bg-[#E8F0ED]/50 rounded-xl hover:bg-[#E8F0ED] transition-colors">
                <div className="flex items-center gap-3">
                  <UserCog className="w-5 h-5 text-[#2D5A4C]" />
                  <span className="font-medium text-[#1A211E]">Manage Users</span>
                </div>
                <ChevronRight className="w-5 h-5 text-[#687671]" />
              </div>
            </Link>
            <Link to="/dashboard/admin/billing" className="block">
              <div className="flex items-center justify-between p-4 bg-[#E8F0ED]/50 rounded-xl hover:bg-[#E8F0ED] transition-colors">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-[#2D5A4C]" />
                  <span className="font-medium text-[#1A211E]">View Billing</span>
                </div>
                <ChevronRight className="w-5 h-5 text-[#687671]" />
              </div>
            </Link>
            <Link to="/dashboard/admin/documents" className="block">
              <div className="flex items-center justify-between p-4 bg-[#E8F0ED]/50 rounded-xl hover:bg-[#E8F0ED] transition-colors">
                <div className="flex items-center gap-3">
                  <FolderOpen className="w-5 h-5 text-[#2D5A4C]" />
                  <span className="font-medium text-[#1A211E]">Document Management</span>
                </div>
                <ChevronRight className="w-5 h-5 text-[#687671]" />
              </div>
            </Link>
            <Link to="/dashboard/admin/analytics" className="block">
              <div className="flex items-center justify-between p-4 bg-[#E8F0ED]/50 rounded-xl hover:bg-[#E8F0ED] transition-colors">
                <div className="flex items-center gap-3">
                  <BarChart3 className="w-5 h-5 text-[#2D5A4C]" />
                  <span className="font-medium text-[#1A211E]">View Analytics</span>
                </div>
                <ChevronRight className="w-5 h-5 text-[#687671]" />
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Users Page
const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [search, roleFilter]);

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (roleFilter) params.append('role', roleFilter);
      const { data } = await axios.get(`${API}/users?${params.toString()}`, { withCredentials: true });
      setUsers(data.users || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="admin-users">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">User Management</h1>
          <p className="text-[#687671] mt-1">Manage system users and roles</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#687671]" />
            <Input
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="search-users"
              className="pl-10 rounded-xl border-[#E5E5E0] w-64"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-4 rounded-xl border border-[#E5E5E0] bg-white text-[#1A211E]"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="doctor">Doctor</option>
            <option value="nurse">Nurse</option>
          </select>
        </div>
      </div>

      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#E8F0ED]/50">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">User</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Email</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Role</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Status</th>
                  <th className="text-right p-4 text-sm font-semibold text-[#1A211E]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[#687671]">Loading...</td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[#687671]">No users found</td>
                  </tr>
                ) : (
                  users.map((u, i) => (
                    <tr key={i} className="border-t border-[#E5E5E0] hover:bg-[#E8F0ED]/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#E8F0ED] flex items-center justify-center text-[#2D5A4C] font-medium">
                            {u.name?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-[#1A211E]">{u.name}</p>
                            <p className="text-xs text-[#687671]">{u.department || '-'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-[#687671]">{u.email}</td>
                      <td className="p-4">
                        <Badge variant="outline" className={
                          u.role === 'admin' ? 'border-[#D48C70] text-[#D48C70]' :
                          u.role === 'doctor' ? 'border-[#2D5A4C] text-[#2D5A4C]' :
                          'border-[#4A7A8C] text-[#4A7A8C]'
                        }>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <Badge variant={u.is_verified ? 'default' : 'secondary'} className={u.is_verified ? 'bg-[#3A7D64]' : ''}>
                          {u.is_verified ? 'Verified' : 'Pending'}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" className="text-[#687671]">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-[#687671]">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Patients Page
const AdminPatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchPatients();
  }, [search]);

  const fetchPatients = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      const { data } = await axios.get(`${API}/patients?${params.toString()}`, { withCredentials: true });
      setPatients(data.patients || []);
    } catch (err) {
      console.error('Failed to fetch patients:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="admin-patients">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Patient Records</h1>
          <p className="text-[#687671] mt-1">View and manage patient information</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#687671]" />
          <Input
            placeholder="Search patients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="search-patients"
            className="pl-10 rounded-xl border-[#E5E5E0] w-64"
          />
        </div>
      </div>

      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#E8F0ED]/50">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Patient</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Contact</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">DOB</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Blood Type</th>
                  <th className="text-right p-4 text-sm font-semibold text-[#1A211E]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[#687671]">Loading...</td>
                  </tr>
                ) : patients.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[#687671]">No patients found</td>
                  </tr>
                ) : (
                  patients.map((patient, i) => (
                    <tr key={i} className="border-t border-[#E5E5E0] hover:bg-[#E8F0ED]/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#E8F0ED] flex items-center justify-center text-[#2D5A4C] font-medium">
                            {patient.name?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-[#1A211E]">{patient.name}</p>
                            <p className="text-xs text-[#687671]">{patient.gender}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-[#687671]">
                        <p>{patient.email || '-'}</p>
                        <p>{patient.phone || '-'}</p>
                      </td>
                      <td className="p-4 text-sm text-[#687671]">{patient.date_of_birth || '-'}</td>
                      <td className="p-4">
                        {patient.blood_type && (
                          <Badge variant="outline" className="border-[#D48C70] text-[#D48C70]">
                            {patient.blood_type}
                          </Badge>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" className="text-[#687671]">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-[#687671]">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Appointments Page
const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const { data } = await axios.get(`${API}/appointments`, { withCredentials: true });
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="admin-appointments">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Appointments</h1>
        <p className="text-[#687671] mt-1">View all scheduled appointments</p>
      </div>

      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-8 text-[#687671]">Loading...</div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-8 text-[#687671]">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-[#E5E5E0]" />
              <p>No appointments</p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map((appt, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-[#E8F0ED]/30 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#2D5A4C] flex items-center justify-center text-white font-medium">
                      {appt.patient_name?.charAt(0) || 'P'}
                    </div>
                    <div>
                      <p className="font-medium text-[#1A211E]">{appt.patient_name}</p>
                      <p className="text-sm text-[#687671]">
                        {appt.date} at {appt.time} • Dr. {appt.doctor_name}
                      </p>
                    </div>
                  </div>
                  <Badge variant={appt.status === 'scheduled' ? 'outline' : appt.status === 'completed' ? 'default' : 'secondary'}>
                    {appt.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// Billing Page
const AdminBilling = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const { data } = await axios.get(`${API}/billing`, { withCredentials: true });
      setBills(data.bills || []);
    } catch (err) {
      console.error('Failed to fetch bills:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async (billId) => {
    try {
      await axios.put(`${API}/billing/${billId}/pay`, {}, { withCredentials: true });
      toast.success('Bill marked as paid');
      fetchBills();
    } catch (err) {
      toast.error('Failed to update bill');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="admin-billing">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Billing & Invoices</h1>
        <p className="text-[#687671] mt-1">Manage patient billing and payments</p>
      </div>

      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#E8F0ED]/50">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Invoice #</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Patient</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Amount</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Status</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Date</th>
                  <th className="text-right p-4 text-sm font-semibold text-[#1A211E]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[#687671]">Loading...</td>
                  </tr>
                ) : bills.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[#687671]">No bills found</td>
                  </tr>
                ) : (
                  bills.map((bill, i) => (
                    <tr key={i} className="border-t border-[#E5E5E0] hover:bg-[#E8F0ED]/30 transition-colors">
                      <td className="p-4 font-mono text-[#2D5A4C]">{bill.invoice_number}</td>
                      <td className="p-4 font-medium text-[#1A211E]">{bill.patient_name}</td>
                      <td className="p-4 font-semibold text-[#1A211E]">${bill.final_amount?.toFixed(2)}</td>
                      <td className="p-4">
                        <Badge variant={bill.status === 'paid' ? 'default' : 'secondary'} className={bill.status === 'paid' ? 'bg-[#3A7D64]' : ''}>
                          {bill.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-sm text-[#687671]">
                        {new Date(bill.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <div className="flex justify-end gap-2">
                          {bill.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => handleMarkPaid(bill.id)}
                              className="bg-[#3A7D64] hover:bg-[#2D5A4C] text-white rounded-lg"
                            >
                              <CheckCircle2 className="w-4 h-4 mr-1" /> Mark Paid
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" className="text-[#687671]">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Documents Page
const AdminDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, [search]);

  const fetchData = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      const [docsRes, foldersRes] = await Promise.all([
        axios.get(`${API}/documents?${params.toString()}`, { withCredentials: true }),
        axios.get(`${API}/folders`, { withCredentials: true }),
      ]);
      setDocuments(docsRes.data.documents || []);
      setFolders(foldersRes.data.folders || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post(`${API}/documents/upload`, formData, {
        withCredentials: true,
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Document uploaded successfully');
      fetchData();
    } catch (err) {
      toast.error('Failed to upload document');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="admin-documents">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Document Management</h1>
          <p className="text-[#687671] mt-1">Organize and manage files</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#687671]" />
            <Input
              placeholder="Search documents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="search-documents"
              className="pl-10 rounded-xl border-[#E5E5E0] w-64"
            />
          </div>
          <label>
            <input type="file" className="hidden" onChange={handleUpload} />
            <Button as="span" className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl cursor-pointer">
              <Upload className="w-4 h-4 mr-2" /> Upload
            </Button>
          </label>
        </div>
      </div>

      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-8 text-[#687671]">Loading...</div>
          ) : documents.length === 0 ? (
            <div className="text-center py-8 text-[#687671]">
              <FolderOpen className="w-12 h-12 mx-auto mb-4 text-[#E5E5E0]" />
              <p>No documents found</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc, i) => (
                <div key={i} className="p-4 bg-[#E8F0ED]/30 rounded-xl hover:bg-[#E8F0ED]/50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#2D5A4C] flex items-center justify-center">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[#1A211E] truncate">{doc.name}</p>
                      <p className="text-xs text-[#687671]">
                        {doc.content_type} • {(doc.size / 1024).toFixed(1)} KB
                      </p>
                      <p className="text-xs text-[#687671] mt-1">
                        {new Date(doc.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-[#687671]">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// Analytics Page
const AdminAnalytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get(`${API}/analytics/dashboard`, { withCredentials: true });
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  // Sample data for charts
  const revenueData = [
    { month: 'Jan', revenue: 12000 },
    { month: 'Feb', revenue: 15000 },
    { month: 'Mar', revenue: 18000 },
    { month: 'Apr', revenue: 22000 },
    { month: 'May', revenue: 25000 },
    { month: 'Jun', revenue: 28000 },
  ];

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="admin-analytics">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Analytics</h1>
        <p className="text-[#687671] mt-1">Detailed reports and insights</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="card-neumorphic border-[#E5E5E0]">
          <CardHeader>
            <CardTitle className="text-xl font-['Cabinet_Grotesk']">Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E0" />
                  <XAxis dataKey="month" stroke="#687671" />
                  <YAxis stroke="#687671" />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="#2D5A4C" strokeWidth={2} dot={{ fill: '#2D5A4C' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="card-neumorphic border-[#E5E5E0]">
          <CardHeader>
            <CardTitle className="text-xl font-['Cabinet_Grotesk']">Key Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-[#E8F0ED]/50 rounded-xl">
              <div className="flex justify-between items-center">
                <span className="text-[#687671]">Total Patients</span>
                <span className="font-bold text-[#1A211E] text-2xl">{stats?.total_patients || 0}</span>
              </div>
            </div>
            <div className="p-4 bg-[#E8F0ED]/50 rounded-xl">
              <div className="flex justify-between items-center">
                <span className="text-[#687671]">Total Appointments</span>
                <span className="font-bold text-[#1A211E] text-2xl">{stats?.total_appointments || 0}</span>
              </div>
            </div>
            <div className="p-4 bg-[#E8F0ED]/50 rounded-xl">
              <div className="flex justify-between items-center">
                <span className="text-[#687671]">Total Revenue</span>
                <span className="font-bold text-[#3A7D64] text-2xl">${stats?.total_revenue?.toLocaleString() || 0}</span>
              </div>
            </div>
            <div className="p-4 bg-[#E8F0ED]/50 rounded-xl">
              <div className="flex justify-between items-center">
                <span className="text-[#687671]">Pending Bills</span>
                <span className="font-bold text-[#D48C70] text-2xl">{stats?.pending_bills || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Settings Page
const AdminSettings = () => {
  return (
    <div className="space-y-6 animate-fadeIn" data-testid="admin-settings">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Settings</h1>
        <p className="text-[#687671] mt-1">Manage system configuration</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="card-neumorphic border-[#E5E5E0]">
          <CardHeader>
            <CardTitle className="text-lg">General Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-[#E8F0ED]/50 rounded-xl">
              <p className="font-medium text-[#1A211E] mb-1">Organization Name</p>
              <p className="text-[#687671]">Lumina Healthcare</p>
            </div>
            <div className="p-4 bg-[#E8F0ED]/50 rounded-xl">
              <p className="font-medium text-[#1A211E] mb-1">Time Zone</p>
              <p className="text-[#687671]">Pacific Standard Time (PST)</p>
            </div>
            <div className="p-4 bg-[#E8F0ED]/50 rounded-xl">
              <p className="font-medium text-[#1A211E] mb-1">Date Format</p>
              <p className="text-[#687671]">MM/DD/YYYY</p>
            </div>
          </CardContent>
        </Card>

        <Card className="card-neumorphic border-[#E5E5E0]">
          <CardHeader>
            <CardTitle className="text-lg">Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-[#E8F0ED]/50 rounded-xl">
              <span className="text-[#1A211E]">Email Notifications</span>
              <Badge variant="default" className="bg-[#3A7D64]">Enabled</Badge>
            </div>
            <div className="flex items-center justify-between p-4 bg-[#E8F0ED]/50 rounded-xl">
              <span className="text-[#1A211E]">SMS Notifications</span>
              <Badge variant="secondary">Disabled</Badge>
            </div>
            <div className="flex items-center justify-between p-4 bg-[#E8F0ED]/50 rounded-xl">
              <span className="text-[#1A211E]">Appointment Reminders</span>
              <Badge variant="default" className="bg-[#3A7D64]">Enabled</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Main Admin Dashboard Router
const AdminDashboard = () => {
  return (
    <DashboardLayout role="admin">
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="patients" element={<AdminPatients />} />
        <Route path="appointments" element={<AdminAppointments />} />
        <Route path="billing" element={<AdminBilling />} />
        <Route path="documents" element={<AdminDocuments />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="settings" element={<AdminSettings />} />
      </Routes>
    </DashboardLayout>
  );
};

export default AdminDashboard;
