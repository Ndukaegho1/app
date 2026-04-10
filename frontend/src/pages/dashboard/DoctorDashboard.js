import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Badge } from '../../components/ui/badge';
import { Calendar } from '../../components/ui/calendar';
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
  Calendar as CalendarIcon,
  Video,
  FileText,
  FlaskConical,
  Clock,
  Plus,
  Search,
  Eye,
  Edit,
  Phone,
  Mail,
  Activity,
  Pill,
  ChevronRight,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Overview Page
const DoctorOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    pendingLabTests: 0,
    upcomingTelemed: 0,
  });
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [apptsRes, patientsRes, labRes] = await Promise.all([
        axios.get(`${API}/appointments?date=${today}`, { withCredentials: true }),
        axios.get(`${API}/patients`, { withCredentials: true }),
        axios.get(`${API}/lab-tests?status=pending`, { withCredentials: true }),
      ]);
      
      setAppointments(apptsRes.data.appointments?.slice(0, 5) || []);
      setStats({
        todayAppointments: apptsRes.data.appointments?.length || 0,
        totalPatients: patientsRes.data.total || 0,
        pendingLabTests: labRes.data.lab_tests?.length || 0,
        upcomingTelemed: apptsRes.data.appointments?.filter(a => a.type === 'telemedicine').length || 0,
      });
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: "Today's Appointments", value: stats.todayAppointments, icon: CalendarIcon, color: 'bg-[#2D5A4C]' },
    { title: 'Total Patients', value: stats.totalPatients, icon: Users, color: 'bg-[#4A7A8C]' },
    { title: 'Pending Lab Tests', value: stats.pendingLabTests, icon: FlaskConical, color: 'bg-[#D48C70]' },
    { title: 'Telemedicine Today', value: stats.upcomingTelemed, icon: Video, color: 'bg-[#3A7D64]' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn" data-testid="doctor-overview">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">
          Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, Dr. {user?.name?.split(' ').pop()}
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

      {/* Today's Appointments */}
      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-['Cabinet_Grotesk']">Today's Appointments</CardTitle>
          <Link to="/dashboard/doctor/appointments">
            <Button variant="ghost" size="sm" className="text-[#2D5A4C]">
              View All <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="animate-pulse flex items-center gap-4 p-4 bg-[#E8F0ED]/30 rounded-xl">
                  <div className="w-12 h-12 bg-[#E8F0ED] rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-[#E8F0ED] rounded w-1/3" />
                    <div className="h-3 bg-[#E8F0ED] rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-8 text-[#687671]">
              <CalendarIcon className="w-12 h-12 mx-auto mb-4 text-[#E5E5E0]" />
              <p>No appointments scheduled for today</p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map((appt, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-[#E8F0ED]/30 rounded-xl hover:bg-[#E8F0ED]/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#2D5A4C] flex items-center justify-center text-white font-medium">
                      {appt.patient_name?.charAt(0) || 'P'}
                    </div>
                    <div>
                      <p className="font-medium text-[#1A211E]">{appt.patient_name}</p>
                      <div className="flex items-center gap-2 text-sm text-[#687671]">
                        <Clock className="w-3.5 h-3.5" />
                        {appt.time}
                        <span className="mx-1">•</span>
                        {appt.type === 'telemedicine' ? (
                          <span className="flex items-center gap-1 text-[#4A7A8C]">
                            <Video className="w-3.5 h-3.5" /> Video Call
                          </span>
                        ) : (
                          <span>In-Person</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={appt.status === 'scheduled' ? 'outline' : 'secondary'}>
                      {appt.status}
                    </Badge>
                    {appt.type === 'telemedicine' && (
                      <Link to={`/dashboard/doctor/telemedicine?appointment=${appt.id}`}>
                        <Button size="sm" className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-lg">
                          <Video className="w-4 h-4 mr-1" /> Start
                        </Button>
                      </Link>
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
const DoctorPatients = () => {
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
    <div className="space-y-6 animate-fadeIn" data-testid="doctor-patients">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Patients</h1>
          <p className="text-[#687671] mt-1">Manage your patient records</p>
        </div>
        <div className="flex gap-3">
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
                      <td className="p-4">
                        <div className="text-sm">
                          <p className="text-[#1A211E] flex items-center gap-1">
                            <Mail className="w-3.5 h-3.5" /> {patient.email || '-'}
                          </p>
                          <p className="text-[#687671] flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5" /> {patient.phone || '-'}
                          </p>
                        </div>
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
const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    fetchAppointments();
  }, [selectedDate]);

  const fetchAppointments = async () => {
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const { data } = await axios.get(`${API}/appointments?date=${dateStr}`, { withCredentials: true });
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="doctor-appointments">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Appointments</h1>
        <p className="text-[#687671] mt-1">Manage your schedule</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="card-neumorphic border-[#E5E5E0]">
          <CardHeader>
            <CardTitle className="text-lg">Select Date</CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              className="rounded-xl"
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 card-neumorphic border-[#E5E5E0]">
          <CardHeader>
            <CardTitle className="text-lg">
              Appointments for {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-[#687671]">Loading...</div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-8 text-[#687671]">
                <CalendarIcon className="w-12 h-12 mx-auto mb-4 text-[#E5E5E0]" />
                <p>No appointments for this date</p>
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((appt, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-[#E8F0ED]/30 rounded-xl">
                    <div className="flex items-center gap-4">
                      <div className="text-center min-w-[60px]">
                        <p className="text-2xl font-bold text-[#2D5A4C]">{appt.time?.split(':')[0]}</p>
                        <p className="text-xs text-[#687671]">{appt.time?.split(':')[1]} {parseInt(appt.time) < 12 ? 'AM' : 'PM'}</p>
                      </div>
                      <div className="border-l border-[#E5E5E0] pl-4">
                        <p className="font-medium text-[#1A211E]">{appt.patient_name}</p>
                        <p className="text-sm text-[#687671]">{appt.reason || 'General consultation'}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {appt.type === 'telemedicine' ? (
                            <Badge variant="outline" className="border-[#4A7A8C] text-[#4A7A8C]">
                              <Video className="w-3 h-3 mr-1" /> Telemedicine
                            </Badge>
                          ) : (
                            <Badge variant="outline">In-Person</Badge>
                          )}
                          <Badge variant={appt.status === 'scheduled' ? 'secondary' : 'outline'}>
                            {appt.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    {appt.type === 'telemedicine' && appt.status === 'scheduled' && (
                      <Link to={`/dashboard/doctor/telemedicine?appointment=${appt.id}`}>
                        <Button className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl">
                          <Video className="w-4 h-4 mr-2" /> Start Call
                        </Button>
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Telemedicine Page (Mock)
const DoctorTelemedicine = () => {
  const [inCall, setInCall] = useState(false);

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="doctor-telemedicine">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Telemedicine</h1>
        <p className="text-[#687671] mt-1">Conduct video consultations with patients</p>
      </div>

      {!inCall ? (
        <Card className="card-neumorphic border-[#E5E5E0]">
          <CardContent className="p-12 text-center">
            <div className="w-24 h-24 rounded-full bg-[#E8F0ED] flex items-center justify-center mx-auto mb-6">
              <Video className="w-12 h-12 text-[#2D5A4C]" />
            </div>
            <h2 className="text-2xl font-bold text-[#1A211E] mb-2 font-['Cabinet_Grotesk']">
              Ready for Telemedicine
            </h2>
            <p className="text-[#687671] mb-8 max-w-md mx-auto">
              Start a video consultation with your patient. Ensure your camera and microphone are ready.
            </p>
            <Button
              onClick={() => setInCall(true)}
              data-testid="start-call-btn"
              className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl px-8 py-6 text-lg"
            >
              <Video className="w-6 h-6 mr-2" /> Start Video Call
            </Button>
            <p className="text-sm text-[#687671] mt-4">
              Note: Video functionality requires Agora credentials in production
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video Area */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="card-neumorphic border-[#E5E5E0] overflow-hidden">
              <div className="aspect-video bg-[#1A211E] relative">
                {/* Remote Video Placeholder */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white/50">
                    <Users className="w-24 h-24 mx-auto mb-4" />
                    <p>Waiting for patient to join...</p>
                  </div>
                </div>
                
                {/* Local Video Placeholder */}
                <div className="absolute bottom-4 right-4 w-48 h-36 bg-[#2D5A4C] rounded-xl flex items-center justify-center">
                  <div className="text-center text-white">
                    <Users className="w-12 h-12 mx-auto mb-2" />
                    <p className="text-sm">You</p>
                  </div>
                </div>
              </div>
              
              {/* Controls */}
              <div className="p-4 bg-[#1A211E] flex items-center justify-center gap-4">
                <Button variant="ghost" className="w-12 h-12 rounded-full bg-white/10 text-white hover:bg-white/20">
                  <Activity className="w-5 h-5" />
                </Button>
                <Button
                  onClick={() => setInCall(false)}
                  data-testid="end-call-btn"
                  className="w-14 h-14 rounded-full bg-[#B84A4A] hover:bg-red-600 text-white"
                >
                  <Phone className="w-6 h-6 rotate-[135deg]" />
                </Button>
                <Button variant="ghost" className="w-12 h-12 rounded-full bg-white/10 text-white hover:bg-white/20">
                  <Video className="w-5 h-5" />
                </Button>
              </div>
            </Card>
          </div>

          {/* Patient Info Panel */}
          <Card className="card-neumorphic border-[#E5E5E0]">
            <CardHeader>
              <CardTitle className="text-lg">Patient Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-[#E8F0ED]/50 rounded-xl">
                <div className="w-12 h-12 rounded-full bg-[#2D5A4C] flex items-center justify-center text-white font-bold">
                  J
                </div>
                <div>
                  <p className="font-medium text-[#1A211E]">John Williams</p>
                  <p className="text-sm text-[#687671]">Male, 38 years old</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="p-3 bg-[#E8F0ED]/30 rounded-lg">
                  <p className="text-xs text-[#687671]">Blood Type</p>
                  <p className="font-medium text-[#1A211E]">A+</p>
                </div>
                <div className="p-3 bg-[#E8F0ED]/30 rounded-lg">
                  <p className="text-xs text-[#687671]">Reason for Visit</p>
                  <p className="font-medium text-[#1A211E]">Follow-up consultation</p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E5E0] space-y-2">
                <Button variant="outline" className="w-full rounded-xl border-[#E5E5E0]">
                  <FileText className="w-4 h-4 mr-2" /> View Records
                </Button>
                <Button variant="outline" className="w-full rounded-xl border-[#E5E5E0]">
                  <Pill className="w-4 h-4 mr-2" /> Write Prescription
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

// Prescriptions Page
const DoctorPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      const { data } = await axios.get(`${API}/prescriptions`, { withCredentials: true });
      setPrescriptions(data.prescriptions || []);
    } catch (err) {
      console.error('Failed to fetch prescriptions:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="doctor-prescriptions">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Prescriptions</h1>
          <p className="text-[#687671] mt-1">Manage patient prescriptions</p>
        </div>
        <Button className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl">
          <Plus className="w-4 h-4 mr-2" /> New Prescription
        </Button>
      </div>

      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-8 text-[#687671]">Loading...</div>
          ) : prescriptions.length === 0 ? (
            <div className="text-center py-8 text-[#687671]">
              <Pill className="w-12 h-12 mx-auto mb-4 text-[#E5E5E0]" />
              <p>No prescriptions yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {prescriptions.map((presc, i) => (
                <div key={i} className="p-4 bg-[#E8F0ED]/30 rounded-xl">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-[#1A211E]">Patient: {presc.patient_id}</p>
                      <p className="text-sm text-[#687671]">Diagnosis: {presc.diagnosis}</p>
                    </div>
                    <Badge variant={presc.status === 'active' ? 'default' : 'secondary'}>
                      {presc.status}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    {presc.medications?.map((med, j) => (
                      <div key={j} className="flex items-center gap-2 text-sm">
                        <Pill className="w-4 h-4 text-[#D48C70]" />
                        <span className="text-[#1A211E]">{med.name}</span>
                        <span className="text-[#687671]">- {med.dosage}, {med.frequency}</span>
                      </div>
                    ))}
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

// Lab Tests Page
const DoctorLabTests = () => {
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
    <div className="space-y-6 animate-fadeIn" data-testid="doctor-lab-tests">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Lab Tests</h1>
          <p className="text-[#687671] mt-1">Request and view lab tests</p>
        </div>
        <Button className="bg-[#2D5A4C] hover:bg-[#22453A] text-white rounded-xl">
          <Plus className="w-4 h-4 mr-2" /> Request Test
        </Button>
      </div>

      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-8 text-[#687671]">Loading...</div>
          ) : labTests.length === 0 ? (
            <div className="text-center py-8 text-[#687671]">
              <FlaskConical className="w-12 h-12 mx-auto mb-4 text-[#E5E5E0]" />
              <p>No lab tests requested</p>
            </div>
          ) : (
            <div className="space-y-4">
              {labTests.map((test, i) => (
                <div key={i} className="p-4 bg-[#E8F0ED]/30 rounded-xl">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-[#1A211E]">{test.test_name}</p>
                      <p className="text-sm text-[#687671]">Patient: {test.patient_id}</p>
                      <p className="text-sm text-[#687671]">Type: {test.test_type}</p>
                    </div>
                    <Badge
                      variant={test.status === 'completed' ? 'default' : test.status === 'pending' ? 'secondary' : 'outline'}
                      className={test.status === 'completed' ? 'bg-[#3A7D64]' : ''}
                    >
                      {test.status}
                    </Badge>
                  </div>
                  {test.result && (
                    <div className="mt-3 p-3 bg-white rounded-lg">
                      <p className="text-sm font-medium text-[#1A211E]">Results:</p>
                      <pre className="text-sm text-[#687671] mt-1">{JSON.stringify(test.result.results, null, 2)}</pre>
                    </div>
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

// Availability Page
const DoctorAvailability = () => {
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    fetchAvailability();
  }, []);

  const fetchAvailability = async () => {
    try {
      const { data } = await axios.get(`${API}/availability`, { withCredentials: true });
      setAvailability(data.availability || []);
    } catch (err) {
      console.error('Failed to fetch availability:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="doctor-availability">
      <div>
        <h1 className="text-3xl font-bold text-[#1A211E] font-['Cabinet_Grotesk']">Availability</h1>
        <p className="text-[#687671] mt-1">Set your working hours</p>
      </div>

      <Card className="card-neumorphic border-[#E5E5E0]">
        <CardContent className="p-6">
          <div className="space-y-4">
            {days.map((day, i) => {
              const slot = availability.find(a => a.day_of_week === i);
              return (
                <div key={i} className="flex items-center justify-between p-4 bg-[#E8F0ED]/30 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="w-24">
                      <p className="font-medium text-[#1A211E]">{day}</p>
                    </div>
                    {slot ? (
                      <p className="text-[#687671]">{slot.start_time} - {slot.end_time}</p>
                    ) : (
                      <p className="text-[#687671]">Not set</p>
                    )}
                  </div>
                  <Button variant="outline" size="sm" className="rounded-lg border-[#E5E5E0]">
                    Edit
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Main Doctor Dashboard Router
const DoctorDashboard = () => {
  return (
    <DashboardLayout role="doctor">
      <Routes>
        <Route index element={<DoctorOverview />} />
        <Route path="patients" element={<DoctorPatients />} />
        <Route path="appointments" element={<DoctorAppointments />} />
        <Route path="telemedicine" element={<DoctorTelemedicine />} />
        <Route path="prescriptions" element={<DoctorPrescriptions />} />
        <Route path="lab-tests" element={<DoctorLabTests />} />
        <Route path="availability" element={<DoctorAvailability />} />
      </Routes>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
