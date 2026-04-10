import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import axios from 'axios';
import {
  Users,
  UserPlus,
  Activity,
  Clock,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Stethoscope,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const NurseOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentQueue, setRecentQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, queueRes] = await Promise.all([
        axios.get(`${API}/queue/stats`, { withCredentials: true }),
        axios.get(`${API}/queue?limit=8`, { withCredentials: true }),
      ]);
      setStats(statsRes.data);
      setRecentQueue(queueRes.data.queue_entries || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const priorityBadge = (priority) => {
    const styles = {
      critical: 'bg-red-100 text-red-800 border-red-200',
      urgent: 'bg-orange-100 text-orange-800 border-orange-200',
      normal: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    };
    return styles[priority] || styles.normal;
  };

  const statusLabel = {
    intake: 'Intake',
    assigned: 'Assigned',
    in_consultation: 'In Consultation',
    completed: 'Completed',
  };

  if (loading) {
    return (
      <div className="space-y-6" data-testid="nurse-overview-loading">
        <div className="h-8 w-64 bg-stone-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-24 bg-stone-100 rounded-md animate-pulse" />)}
        </div>
      </div>
    );
  }

  const statCards = [
    { title: 'In Intake', value: stats?.intake || 0, icon: UserPlus, accent: 'text-sky-700 bg-sky-50' },
    { title: 'Assigned to Doctor', value: stats?.assigned || 0, icon: Stethoscope, accent: 'text-teal-700 bg-teal-50' },
    { title: 'In Consultation', value: stats?.in_consultation || 0, icon: Activity, accent: 'text-orange-700 bg-orange-50' },
    { title: 'Completed Today', value: stats?.completed_today || 0, icon: CheckCircle2, accent: 'text-emerald-700 bg-emerald-50' },
  ];

  return (
    <div className="space-y-6" data-testid="nurse-overview">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 font-heading">
          Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-sm text-stone-500 mt-1 font-body">Queue overview for today</p>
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

      <div className="flex flex-col sm:flex-row gap-3">
        <Link to="/dashboard/nurse/intake">
          <Button className="bg-teal-700 hover:bg-teal-800 text-white rounded-md font-body" data-testid="new-intake-btn">
            <UserPlus className="w-4 h-4 mr-2" /> New Patient Intake
          </Button>
        </Link>
        <Link to="/dashboard/nurse/queue">
          <Button variant="outline" className="rounded-md border-stone-200 font-body" data-testid="view-queue-btn">
            <Clock className="w-4 h-4 mr-2" /> View Queue Board
          </Button>
        </Link>
      </div>

      <div className="bg-white border border-stone-200 rounded-md">
        <div className="flex items-center justify-between p-4 border-b border-stone-200">
          <h2 className="text-lg font-medium text-stone-800 font-heading">Recent Queue Activity</h2>
          <Link to="/dashboard/nurse/queue">
            <Button variant="ghost" size="sm" className="text-teal-700 font-body">
              View All <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
        <div className="divide-y divide-stone-100">
          {recentQueue.length === 0 ? (
            <div className="p-8 text-center text-stone-500 font-body">
              <Users className="w-10 h-10 mx-auto mb-3 text-stone-300" />
              <p className="text-sm">No patients in queue yet</p>
            </div>
          ) : (
            recentQueue.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between p-4 hover:bg-stone-50 transition-colors" data-testid={`queue-entry-${entry.id}`}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-teal-700 flex items-center justify-center text-white text-sm font-medium font-body">
                    {entry.patient_name?.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-stone-900 font-body">{entry.patient_name}</p>
                    <p className="text-xs text-stone-500 font-body truncate max-w-[240px]">{entry.chief_complaint}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {entry.priority === 'urgent' && (
                    <Badge className={`${priorityBadge(entry.priority)} text-xs font-medium border rounded-sm px-2 py-0.5`} data-testid={`priority-${entry.priority}`}>
                      <AlertTriangle className="w-3 h-3 mr-1" /> Urgent
                    </Badge>
                  )}
                  {entry.priority === 'critical' && (
                    <Badge className={`${priorityBadge(entry.priority)} text-xs font-medium border rounded-sm px-2 py-0.5`}>
                      Critical
                    </Badge>
                  )}
                  <Badge variant="outline" className="text-xs font-medium border-stone-200 rounded-sm px-2 py-0.5">
                    {statusLabel[entry.status] || entry.status}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NurseOverview;
