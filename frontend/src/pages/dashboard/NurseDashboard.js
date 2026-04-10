import React, { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../components/ui/dialog';
import { toast } from 'sonner';
import axios from 'axios';
import {
  Users,
  Activity,
  Calendar,
  FlaskConical,
  Clock,
  Plus,
  Search,
  Heart,
  Thermometer,
  Scale,
  Droplet,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Overview Page
const NurseOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalPatients: 0,
    vitalsToday: 0,
    pendingLabResults: 0,
    todayAppointments: 0,
  });
  const [recentVitals, setRecentVitals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [patientsRes, vitalsRes, labRes, apptsRes] = await Promise.all([
        axios.get(`${API}/patients`, { withCredentials: true }),
        axios.get(`${API}/vitals`, { withCredentials: true }),
        axios.get(`${API}/lab-tests?status=pending`, { withCredentials: true }),
        axios.get(`${API}/appointments?date=${today}`, { withCredentials: true }),
      ]);
      
      setStats({
        totalPatients: patientsRes.data.total || 0,
        vitalsToday: vitalsRes.data.vitals?.filter(v => v.created_at?.startsWith(today)).length || 0,
        pendingLabResults: labRes.data.lab_tests?.length || 0,
        todayAppointments: apptsRes.data.appointments?.length || 0,
      });
      setRecentVitals(vitalsRes.data.vitals?.slice(0, 5) || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: 'Total Patients', value: stats.totalPatients, icon: Users, color: 'bg-[#2D5A4C]' },
    { title: 'Vitals Recorded Today', value: stats.vitalsToday, icon: Activity, color: 'bg-[#3A7D64]' },
    { title: 'Pending Lab Results', value: stats.pendingLabResults, icon: FlaskConical, color: 'bg-[#D48C70]' },
    { title: "Today's Appointments", value: stats.todayAppointments, icon: Calendar, color: 'bg-[#4A7A8C]' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn" data-testid="nurse-overview">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">
          Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-[#687671] mt-1">Here's your overview for today</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="card-neumorphic border-[#E5E5E0]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[#687671]">{stat.title}</p>
                    <p className="text-3xl font-bold text-[#1A211E] mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Vitals */}
      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-['Cabinet_Grotesk']">Recent Vitals Recorded</CardTitle>
          <Link to="/dashboard/nurse/vitals">
            <Button variant="ghost" size="sm" className="text-[#2D5A4C]">
              View All <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-[#687671]">Loading...</div>
          ) : recentVitals.length === 0 ? (
            <div className="text-center py-8 text-[#687671]">
              <Activity className="w-12 h-12 mx-auto mb-4 text-[#E5E5E0]" />
              <p>No vitals recorded yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentVitals.map((vital, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-[#E8F0ED]/30 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#2D5A4C] flex items-center justify-center text-white font-medium">
                      P
                    </div>
                    <div>
                      <p className="font-medium text-[#1A211E]">Patient: {vital.patient_id}</p>
                      <p className="text-sm text-[#687671]">Recorded by: {vital.recorded_by_name || 'Staff'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    {vital.blood_pressure && (
                      <div className="flex items-center gap-1 text-[#D48C70]">
                        <Heart className="w-4 h-4" /> {vital.blood_pressure}
                      </div>
                    )}
                    {vital.temperature && (
                      <div className="flex items-center gap-1 text-[#4A7A8C]">
                        <Thermometer className="w-4 h-4" /> {vital.temperature}°F
                      </div>
                    )}
                    {vital.heart_rate && (
                      <div className="flex items-center gap-1 text-[#3A7D64]">
                        <Activity className="w-4 h-4" /> {vital.heart_rate} bpm
                      </div>
                    )}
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

// Patients Page
const NursePatients = () => {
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
    <div className="space-y-6 animate-fadeIn" data-testid="nurse-patients">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Patients</h1>
          <p className="text-[#687671] mt-1">View and manage patient records</p>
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

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          [1, 2, 3].map(i => (
            <Card key={i} className="card-neumorphic border-[#E5E5E0] animate-pulse">
              <CardContent className="p-6">
                <div className="w-16 h-16 bg-[#E8F0ED] rounded-full mx-auto mb-4" />
                <div className="h-4 bg-[#E8F0ED] rounded w-3/4 mx-auto mb-2" />
                <div className="h-3 bg-[#E8F0ED] rounded w-1/2 mx-auto" />
              </CardContent>
            </Card>
          ))
        ) : patients.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-[#687671]">
            <Users className="w-12 h-12 mx-auto mb-4 text-[#E5E5E0]" />
            <p>No patients found</p>
          </div>
        ) : (
          patients.map((patient, i) => (
            <Card key={i} className="card-neumorphic border-[#E5E5E0] hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-[#E8F0ED] flex items-center justify-center mx-auto mb-4 text-[#2D5A4C] font-bold text-xl">
                  {patient.name?.charAt(0)}
                </div>
                <h3 className="font-semibold text-[#1A211E] mb-1">{patient.name}</h3>
                <p className="text-sm text-[#687671] mb-3">{patient.gender} • {patient.blood_type || 'N/A'}</p>
                <div className="flex justify-center gap-2">
                  <Link to={`/dashboard/nurse/vitals?patient=${patient.id}`}>
                    <Button size="sm" variant="outline" className="rounded-lg border-[#E5E5E0]">
                      <Activity className="w-4 h-4 mr-1" /> Record Vitals
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

// Vitals Page
const NurseVitals = () => {
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    patient_id: '',
    blood_pressure: '',
    heart_rate: '',
    temperature: '',
    weight: '',
    height: '',
    oxygen_saturation: '',
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [vitalsRes, patientsRes] = await Promise.all([
        axios.get(`${API}/vitals`, { withCredentials: true }),
        axios.get(`${API}/patients`, { withCredentials: true }),
      ]);
      setVitals(vitalsRes.data.vitals || []);
      setPatients(patientsRes.data.patients || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patient_id) {
      toast.error('Please select a patient');
      return;
    }

    try {
      await axios.post(`${API}/vitals`, {
        ...formData,
        heart_rate: formData.heart_rate ? parseInt(formData.heart_rate) : null,
        temperature: formData.temperature ? parseFloat(formData.temperature) : null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        height: formData.height ? parseFloat(formData.height) : null,
        oxygen_saturation: formData.oxygen_saturation ? parseInt(formData.oxygen_saturation) : null,
      }, { withCredentials: true });
      
      toast.success('Vitals recorded successfully');
      setIsDialogOpen(false);
      setFormData({
        patient_id: '', blood_pressure: '', heart_rate: '', temperature: '',
        weight: '', height: '', oxygen_saturation: '', notes: '',
      });
      fetchData();
    } catch (err) {
      toast.error('Failed to record vitals');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="nurse-vitals">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Patient Vitals</h1>
          <p className="text-[#687671] mt-1">Record and view patient vital signs</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl" data-testid="record-vitals-btn">
              <Plus className="w-4 h-4 mr-2" /> Record Vitals
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-xl font-['Cabinet_Grotesk']">Record Patient Vitals</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <Label>Patient *</Label>
                <select
                  value={formData.patient_id}
                  onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                  className="w-full mt-2 p-2 rounded-xl border border-[#E5E5E0] focus:border-[#2D5A4C]"
                  data-testid="vital-patient-select"
                >
                  <option value="">Select Patient</option>
                  {patients.map((p, i) => (
                    <option key={i} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Blood Pressure</Label>
                  <Input
                    value={formData.blood_pressure}
                    onChange={(e) => setFormData({ ...formData, blood_pressure: e.target.value })}
                    placeholder="120/80"
                    className="mt-2 rounded-xl border-[#E5E5E0]"
                  />
                </div>
                <div>
                  <Label>Heart Rate (bpm)</Label>
                  <Input
                    type="number"
                    value={formData.heart_rate}
                    onChange={(e) => setFormData({ ...formData, heart_rate: e.target.value })}
                    placeholder="72"
                    className="mt-2 rounded-xl border-[#E5E5E0]"
                  />
                </div>
                <div>
                  <Label>Temperature (°F)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={formData.temperature}
                    onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                    placeholder="98.6"
                    className="mt-2 rounded-xl border-[#E5E5E0]"
                  />
                </div>
                <div>
                  <Label>Oxygen Saturation (%)</Label>
                  <Input
                    type="number"
                    value={formData.oxygen_saturation}
                    onChange={(e) => setFormData({ ...formData, oxygen_saturation: e.target.value })}
                    placeholder="98"
                    className="mt-2 rounded-xl border-[#E5E5E0]"
                  />
                </div>
                <div>
                  <Label>Weight (kg)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    placeholder="70"
                    className="mt-2 rounded-xl border-[#E5E5E0]"
                  />
                </div>
                <div>
                  <Label>Height (cm)</Label>
                  <Input
                    type="number"
                    value={formData.height}
                    onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                    placeholder="175"
                    className="mt-2 rounded-xl border-[#E5E5E0]"
                  />
                </div>
              </div>
              <div>
                <Label>Notes</Label>
                <Input
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional observations..."
                  className="mt-2 rounded-xl border-[#E5E5E0]"
                />
              </div>
              <Button type="submit" className="w-full bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl" data-testid="submit-vitals-btn">
                Save Vitals
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#E8F0ED]/50">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Patient</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">BP</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Heart Rate</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Temp</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">O2 Sat</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1A211E]">Recorded</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[#687671]">Loading...</td>
                  </tr>
                ) : vitals.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[#687671]">No vitals recorded</td>
                  </tr>
                ) : (
                  vitals.map((vital, i) => (
                    <tr key={i} className="border-t border-[#E5E5E0] hover:bg-[#E8F0ED]/30 transition-colors">
                      <td className="p-4 font-medium text-[#1A211E]">{vital.patient_id}</td>
                      <td className="p-4">
                        {vital.blood_pressure ? (
                          <span className="flex items-center gap-1 text-[#D48C70]">
                            <Heart className="w-4 h-4" /> {vital.blood_pressure}
                          </span>
                        ) : '-'}
                      </td>
                      <td className="p-4">
                        {vital.heart_rate ? (
                          <span className="flex items-center gap-1 text-[#3A7D64]">
                            <Activity className="w-4 h-4" /> {vital.heart_rate} bpm
                          </span>
                        ) : '-'}
                      </td>
                      <td className="p-4">
                        {vital.temperature ? (
                          <span className="flex items-center gap-1 text-[#4A7A8C]">
                            <Thermometer className="w-4 h-4" /> {vital.temperature}°F
                          </span>
                        ) : '-'}
                      </td>
                      <td className="p-4">
                        {vital.oxygen_saturation ? (
                          <span className="flex items-center gap-1 text-[#2D5A4C]">
                            <Droplet className="w-4 h-4" /> {vital.oxygen_saturation}%
                          </span>
                        ) : '-'}
                      </td>
                      <td className="p-4 text-sm text-[#687671]">
                        {new Date(vital.created_at).toLocaleDateString()}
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

// Patient Flow Page
const NursePatientFlow = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data } = await axios.get(`${API}/appointments?date=${today}`, { withCredentials: true });
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  const statusStages = [
    { status: 'scheduled', label: 'Scheduled', color: 'bg-[#E8F0ED]' },
    { status: 'checked-in', label: 'Checked In', color: 'bg-[#4A7A8C]' },
    { status: 'in-progress', label: 'With Doctor', color: 'bg-[#2D5A4C]' },
    { status: 'completed', label: 'Completed', color: 'bg-[#3A7D64]' },
  ];

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="nurse-patient-flow">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Patient Flow</h1>
        <p className="text-[#687671] mt-1">Manage today's patient queue</p>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        {statusStages.map((stage, i) => {
          const stageAppointments = appointments.filter(a => a.status === stage.status);
          return (
            <Card key={i} className="card-neumorphic border-[#E5E5E0]">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-['Cabinet_Grotesk']">{stage.label}</CardTitle>
                  <Badge variant="secondary">{stageAppointments.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {loading ? (
                  <div className="animate-pulse space-y-2">
                    <div className="h-16 bg-[#E8F0ED] rounded-lg" />
                    <div className="h-16 bg-[#E8F0ED] rounded-lg" />
                  </div>
                ) : stageAppointments.length === 0 ? (
                  <p className="text-center text-sm text-[#687671] py-4">No patients</p>
                ) : (
                  stageAppointments.map((appt, j) => (
                    <div
                      key={j}
                      className="p-3 bg-[#E8F0ED]/50 rounded-lg border-l-4"
                      style={{ borderLeftColor: stage.color === 'bg-[#E8F0ED]' ? '#687671' : stage.color.replace('bg-[', '').replace(']', '') }}
                    >
                      <p className="font-medium text-[#1A211E] text-sm">{appt.patient_name}</p>
                      <p className="text-xs text-[#687671]">{appt.time} • {appt.doctor_name}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

// Appointments Page
const NurseAppointments = () => {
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
    <div className="space-y-6 animate-fadeIn" data-testid="nurse-appointments">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Appointments</h1>
        <p className="text-[#687671] mt-1">View scheduled appointments</p>
      </div>

      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-8 text-[#687671]">Loading...</div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-8 text-[#687671]">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-[#E5E5E0]" />
              <p>No appointments scheduled</p>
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
                  <Badge variant={appt.status === 'scheduled' ? 'outline' : 'secondary'}>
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

// Lab Results Page
const NurseLabResults = () => {
  const [labTests, setLabTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLabTests();
  }, []);

  const fetchLabTests = async () => {
    try {
      const { data } = await axios.get(`${API}/lab-tests`, { withCredentials: true });
      setLabTests(data.lab_tests || []);
    } catch (err) {
      console.error('Failed to fetch lab tests:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="nurse-lab-results">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Lab Results</h1>
        <p className="text-[#687671] mt-1">View and update lab test results</p>
      </div>

      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-8 text-[#687671]">Loading...</div>
          ) : labTests.length === 0 ? (
            <div className="text-center py-8 text-[#687671]">
              <FlaskConical className="w-12 h-12 mx-auto mb-4 text-[#E5E5E0]" />
              <p>No lab tests</p>
            </div>
          ) : (
            <div className="space-y-4">
              {labTests.map((test, i) => (
                <div key={i} className="p-4 bg-[#E8F0ED]/30 rounded-xl">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-[#1A211E]">{test.test_name}</p>
                      <p className="text-sm text-[#687671]">Patient: {test.patient_id}</p>
                    </div>
                    <Badge
                      variant={test.status === 'completed' ? 'default' : 'secondary'}
                      className={test.status === 'completed' ? 'bg-[#3A7D64]' : ''}
                    >
                      {test.status}
                    </Badge>
                  </div>
                  {test.status === 'pending' && (
                    <Button size="sm" className="mt-3 bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-lg">
                      <CheckCircle2 className="w-4 h-4 mr-1" /> Enter Results
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// Main Nurse Dashboard Router
const NurseDashboard = () => {
  return (
    <DashboardLayout role="nurse">
      <Routes>
        <Route index element={<NurseOverview />} />
        <Route path="patients" element={<NursePatients />} />
        <Route path="vitals" element={<NurseVitals />} />
        <Route path="patient-flow" element={<NursePatientFlow />} />
        <Route path="appointments" element={<NurseAppointments />} />
        <Route path="lab-results" element={<NurseLabResults />} />
      </Routes>
    </DashboardLayout>
  );
};

export default NurseDashboard;
