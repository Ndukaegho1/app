import React, { useState, useEffect } from 'react';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '../../../components/ui/dialog';
import { toast } from 'sonner';
import axios from 'axios';
import {
  RefreshCw, AlertTriangle, Clock, Stethoscope, CheckCircle2, UserPlus,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const columns = [
  { key: 'intake', label: 'Intake', icon: UserPlus, color: 'border-sky-400' },
  { key: 'assigned', label: 'Assigned', icon: Clock, color: 'border-teal-500' },
  { key: 'in_consultation', label: 'In Consultation', icon: Stethoscope, color: 'border-orange-400' },
  { key: 'completed', label: 'Completed', icon: CheckCircle2, color: 'border-emerald-500' },
];

const QueueBoard = () => {
  const [entries, setEntries] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignDialog, setAssignDialog] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [queueRes, docRes] = await Promise.all([
        axios.get(`${API}/queue?limit=100`, { withCredentials: true }),
        axios.get(`${API}/doctors`, { withCredentials: true }),
      ]);
      setEntries(queueRes.data.queue_entries || []);
      setDoctors(docRes.data.doctors || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const assignDoctor = async () => {
    if (!selectedDoctor || !assignDialog) return;
    const doc = doctors.find(d => d.id === selectedDoctor);
    try {
      await axios.put(`${API}/queue/${assignDialog.id}`, {
        status: 'assigned',
        assigned_doctor_id: selectedDoctor,
        assigned_doctor_name: doc?.name || '',
      }, { withCredentials: true });
      toast.success(`Assigned to ${doc?.name}`);
      setAssignDialog(null);
      setSelectedDoctor('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to assign');
    }
  };

  const getColumnEntries = (status) => entries.filter(e => e.status === status);

  const priorityBadge = (p) => {
    if (p === 'critical') return 'bg-red-100 text-red-800 border-red-200';
    if (p === 'urgent') return 'bg-orange-100 text-orange-800 border-orange-200';
    return '';
  };

  return (
    <div className="space-y-6" data-testid="queue-board">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 font-heading">Queue Board</h1>
          <p className="text-sm text-stone-500 font-body mt-1">Track patients through the consultation pipeline</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchData} className="rounded-md border-stone-200 font-body" data-testid="refresh-queue-btn">
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map(col => {
          const Icon = col.icon;
          const colEntries = getColumnEntries(col.key);
          return (
            <div key={col.key} className={`bg-white border border-stone-200 rounded-md border-t-2 ${col.color}`} data-testid={`queue-column-${col.key}`}>
              <div className="p-3 border-b border-stone-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-stone-500" />
                  <span className="text-sm font-medium text-stone-800 font-heading">{col.label}</span>
                </div>
                <Badge variant="secondary" className="text-xs rounded-sm">{colEntries.length}</Badge>
              </div>
              <div className="p-2 space-y-2 min-h-[200px]">
                {loading ? (
                  [1,2].map(i => <div key={i} className="h-20 bg-stone-100 rounded animate-pulse" />)
                ) : colEntries.length === 0 ? (
                  <p className="text-xs text-stone-400 text-center py-6 font-body">No patients</p>
                ) : (
                  colEntries.map(entry => (
                    <div key={entry.id} className="bg-stone-50 border border-stone-200 rounded p-3 space-y-2" data-testid={`queue-card-${entry.id}`}>
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium text-stone-900 font-body">{entry.patient_name}</p>
                          <p className="text-xs text-stone-500 font-body line-clamp-1">{entry.chief_complaint}</p>
                        </div>
                        {entry.priority !== 'normal' && (
                          <Badge className={`${priorityBadge(entry.priority)} text-[10px] font-medium border rounded-sm px-1.5 py-0`}>
                            {entry.priority === 'urgent' && <AlertTriangle className="w-2.5 h-2.5 mr-0.5" />}
                            {entry.priority}
                          </Badge>
                        )}
                      </div>
                      {entry.vitals && (
                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-stone-500 font-body">
                          {entry.vitals.blood_pressure && <span>BP: {entry.vitals.blood_pressure}</span>}
                          {entry.vitals.heart_rate && <span>HR: {entry.vitals.heart_rate}</span>}
                          {entry.vitals.temperature && <span>T: {entry.vitals.temperature}F</span>}
                          {entry.vitals.oxygen_saturation && <span>SpO2: {entry.vitals.oxygen_saturation}%</span>}
                        </div>
                      )}
                      {entry.assigned_doctor_name && (
                        <p className="text-[11px] text-teal-700 font-body flex items-center gap-1">
                          <Stethoscope className="w-3 h-3" /> {entry.assigned_doctor_name}
                        </p>
                      )}
                      {col.key === 'intake' && (
                        <Button
                          size="sm"
                          onClick={() => { setAssignDialog(entry); setSelectedDoctor(''); }}
                          className="w-full text-xs bg-teal-700 hover:bg-teal-800 text-white rounded font-body h-7"
                          data-testid={`assign-btn-${entry.id}`}
                        >
                          Assign to Doctor
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={!!assignDialog} onOpenChange={() => setAssignDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Assign {assignDialog?.patient_name} to Doctor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <select
              value={selectedDoctor}
              onChange={e => setSelectedDoctor(e.target.value)}
              className="w-full p-2.5 rounded-md border border-stone-200 text-sm font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 bg-white"
              data-testid="assign-doctor-dialog-select"
            >
              <option value="">Select a doctor</option>
              {doctors.map(d => (
                <option key={d.id} value={d.id}>{d.name} {d.specialization ? `(${d.specialization})` : ''}</option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setAssignDialog(null)} className="rounded-md border-stone-200 font-body">Cancel</Button>
              <Button onClick={assignDoctor} disabled={!selectedDoctor} className="bg-teal-700 hover:bg-teal-800 text-white rounded-md font-body" data-testid="confirm-assign-btn">
                Assign
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QueueBoard;
