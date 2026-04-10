import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { toast } from 'sonner';
import axios from 'axios';
import {
  AlertTriangle, Heart, Activity, Thermometer, Wind,
  Stethoscope, Play, RefreshCw, Users, FolderOpen,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PatientQueue = () => {
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchQueue(); }, []);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API}/queue?status=assigned`, { withCredentials: true });
      setEntries(data.queue_entries || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const startConsultation = async (entry) => {
    try {
      const { data } = await axios.post(`${API}/consultations`, {
        queue_entry_id: entry.id,
        patient_id: entry.patient_id,
        patient_name: entry.patient_name,
      }, { withCredentials: true });
      toast.success('Consultation started');
      navigate(`/dashboard/doctor/consultation/${data.consultation.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to start consultation');
    }
  };

  return (
    <div className="space-y-6" data-testid="patient-queue">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 font-heading">Patient Queue</h1>
          <p className="text-sm text-stone-500 font-body mt-1">Patients assigned and waiting for consultation</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchQueue} className="rounded-md border-stone-200 font-body" data-testid="refresh-queue-btn">
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-32 bg-stone-100 rounded-md animate-pulse" />)}
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-md p-12 text-center">
          <Users className="w-12 h-12 mx-auto mb-3 text-stone-300" />
          <p className="text-stone-500 font-body">No patients in your queue</p>
          <p className="text-xs text-stone-400 font-body mt-1">Patients will appear here once a nurse assigns them to you</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map(entry => (
            <div key={entry.id} className="bg-white border border-stone-200 rounded-md p-4" data-testid={`queue-patient-${entry.id}`}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 rounded-full bg-teal-700 text-white flex items-center justify-center text-sm font-medium shrink-0">
                    {entry.patient_name?.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-medium text-stone-900 font-body">{entry.patient_name}</h3>
                      {entry.priority === 'urgent' && (
                        <Badge className="bg-orange-100 text-orange-800 border-orange-200 text-[10px] font-medium border rounded-sm px-1.5 py-0">
                          <AlertTriangle className="w-2.5 h-2.5 mr-0.5" /> Urgent
                        </Badge>
                      )}
                      {entry.priority === 'critical' && (
                        <Badge className="bg-red-100 text-red-800 border-red-200 text-[10px] font-medium border rounded-sm px-1.5 py-0">
                          Critical
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-stone-600 font-body mt-0.5">{entry.chief_complaint}</p>

                    {/* Vitals summary */}
                    {entry.vitals && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-stone-500 font-body">
                        {entry.vitals.blood_pressure && (
                          <span className="flex items-center gap-1"><Heart className="w-3 h-3 text-orange-500" /> BP: {entry.vitals.blood_pressure}</span>
                        )}
                        {entry.vitals.heart_rate && (
                          <span className="flex items-center gap-1"><Activity className="w-3 h-3 text-emerald-500" /> HR: {entry.vitals.heart_rate} bpm</span>
                        )}
                        {entry.vitals.temperature && (
                          <span className="flex items-center gap-1"><Thermometer className="w-3 h-3 text-sky-500" /> T: {entry.vitals.temperature}F</span>
                        )}
                        {entry.vitals.oxygen_saturation && (
                          <span className="flex items-center gap-1"><Wind className="w-3 h-3 text-teal-500" /> SpO2: {entry.vitals.oxygen_saturation}%</span>
                        )}
                      </div>
                    )}

                    {/* Allergies & medications */}
                    {(entry.allergies?.length > 0 || entry.current_medications?.length > 0) && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs font-body">
                        {entry.allergies?.length > 0 && (
                          <span className="text-red-600">Allergies: {entry.allergies.join(', ')}</span>
                        )}
                        {entry.current_medications?.length > 0 && (
                          <span className="text-stone-500">Meds: {entry.current_medications.join(', ')}</span>
                        )}
                      </div>
                    )}

                    {entry.notes && (
                      <p className="text-xs text-stone-400 font-body mt-1 italic">Note: {entry.notes}</p>
                    )}
                  </div>
                </div>

                <div className="flex sm:flex-col gap-2 shrink-0">
                  <Button
                    onClick={() => startConsultation(entry)}
                    className="bg-teal-700 hover:bg-teal-800 text-white rounded-md font-body text-sm"
                    data-testid={`start-consultation-${entry.id}`}
                  >
                    <Play className="w-4 h-4 mr-1.5" /> Start Consultation
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate(`/dashboard/doctor/folder/${entry.patient_id}`)}
                    className="rounded-md border-stone-200 font-body text-sm"
                    data-testid={`view-folder-${entry.id}`}
                  >
                    <FolderOpen className="w-4 h-4 mr-1.5" /> View Folder
                  </Button>
                </div>
              </div>
              <p className="text-[11px] text-stone-400 font-body mt-3">Intake by {entry.intake_nurse_name} - {new Date(entry.created_at).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientQueue;
