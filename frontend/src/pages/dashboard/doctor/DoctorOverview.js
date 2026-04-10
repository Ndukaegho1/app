import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import axios from 'axios';
import {
  Users, Activity, Clock, ChevronRight, AlertTriangle,
  CheckCircle2, Stethoscope, FileText,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DoctorOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [myQueue, setMyQueue] = useState([]);
  const [recentConsultations, setRecentConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [statsRes, queueRes, consRes] = await Promise.all([
        axios.get(`${API}/queue/stats`, { withCredentials: true }),
        axios.get(`${API}/queue?status=assigned&limit=5`, { withCredentials: true }),
        axios.get(`${API}/consultations?limit=5`, { withCredentials: true }),
      ]);
      setStats(statsRes.data);
      setMyQueue(queueRes.data.queue_entries || []);
      setRecentConsultations(consRes.data.consultations || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="space-y-6" data-testid="doctor-overview-loading">
        <div className="h-8 w-64 bg-stone-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-24 bg-stone-100 rounded-md animate-pulse" />)}
        </div>
      </div>
    );
  }

  const statCards = [
    { title: 'My Queue', value: stats?.my_queue || 0, icon: Users, accent: 'text-teal-700 bg-teal-50' },
    { title: 'In Consultation', value: stats?.my_in_consultation || 0, icon: Stethoscope, accent: 'text-orange-700 bg-orange-50' },
    { title: 'Completed Today', value: stats?.completed_today || 0, icon: CheckCircle2, accent: 'text-emerald-700 bg-emerald-50' },
    { title: 'Total Active', value: stats?.total_active || 0, icon: Activity, accent: 'text-sky-700 bg-sky-50' },
  ];

  return (
    <div className="space-y-6" data-testid="doctor-overview">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 font-heading">
          Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, Dr. {user?.name?.split(' ').pop()}
        </h1>
        <p className="text-sm text-stone-500 mt-1 font-body">Your consultation dashboard</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="bg-white border border-stone-200 rounded-md p-4" data-testid={`stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">{stat.title}</p>
                  <p className="text-3xl font-light tracking-tighter text-stone-900 mt-1">{stat.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-md flex items-center justify-center ${stat.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* My Queue */}
        <div className="bg-white border border-stone-200 rounded-md">
          <div className="flex items-center justify-between p-4 border-b border-stone-200">
            <h2 className="text-lg font-medium text-stone-800 font-heading">Patient Queue</h2>
            <Link to="/dashboard/doctor/queue">
              <Button variant="ghost" size="sm" className="text-teal-700 font-body">View All <ChevronRight className="w-4 h-4 ml-1" /></Button>
            </Link>
          </div>
          <div className="divide-y divide-stone-100">
            {myQueue.length === 0 ? (
              <div className="p-8 text-center text-stone-500 font-body text-sm">
                <Users className="w-8 h-8 mx-auto mb-2 text-stone-300" />
                No patients in your queue
              </div>
            ) : myQueue.map(entry => (
              <div key={entry.id} className="p-4 hover:bg-stone-50 transition-colors flex items-center justify-between" data-testid={`queue-item-${entry.id}`}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-teal-700 text-white flex items-center justify-center text-sm font-medium">
                    {entry.patient_name?.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-stone-900 font-body">{entry.patient_name}</p>
                    <p className="text-xs text-stone-500 font-body line-clamp-1">{entry.chief_complaint}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {entry.priority === 'urgent' && (
                    <Badge className="bg-orange-100 text-orange-800 border-orange-200 text-[10px] font-medium border rounded-sm px-1.5">
                      <AlertTriangle className="w-2.5 h-2.5 mr-0.5" /> Urgent
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Consultations */}
        <div className="bg-white border border-stone-200 rounded-md">
          <div className="flex items-center justify-between p-4 border-b border-stone-200">
            <h2 className="text-lg font-medium text-stone-800 font-heading">Recent Consultations</h2>
            <Link to="/dashboard/doctor/records">
              <Button variant="ghost" size="sm" className="text-teal-700 font-body">View All <ChevronRight className="w-4 h-4 ml-1" /></Button>
            </Link>
          </div>
          <div className="divide-y divide-stone-100">
            {recentConsultations.length === 0 ? (
              <div className="p-8 text-center text-stone-500 font-body text-sm">
                <FileText className="w-8 h-8 mx-auto mb-2 text-stone-300" />
                No consultations yet
              </div>
            ) : recentConsultations.map(c => (
              <div key={c.id} className="p-4 hover:bg-stone-50 transition-colors" data-testid={`recent-consultation-${c.id}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-stone-900 font-body">{c.patient_name}</p>
                    <p className="text-xs text-stone-500 font-body">{c.diagnosis || 'In progress...'}</p>
                  </div>
                  <Badge variant="outline" className={`text-xs rounded-sm px-2 py-0.5 ${c.status === 'completed' ? 'border-emerald-200 text-emerald-700' : 'border-orange-200 text-orange-700'}`}>
                    {c.status}
                  </Badge>
                </div>
                <p className="text-[11px] text-stone-400 font-body mt-1">{new Date(c.created_at).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorOverview;
