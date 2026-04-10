import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import axios from 'axios';
import {
  ArrowLeft, Heart, Activity, Thermometer, Wind, Scale, Ruler,
  FileText, Clock, Stethoscope,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DoctorPatientFolderView = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [folder, setFolder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchFolder(); }, [patientId]);

  const fetchFolder = async () => {
    try {
      const { data } = await axios.get(`${API}/patients/${patientId}/folder`, { withCredentials: true });
      setFolder(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="space-y-4"><div className="h-8 w-48 bg-stone-200 rounded animate-pulse" /><div className="h-64 bg-stone-100 rounded animate-pulse" /></div>;
  if (!folder) return <div className="text-center py-12 text-stone-500 font-body">Patient not found</div>;

  const { patient, vitals, consultations, documents, queue_history } = folder;

  return (
    <div className="space-y-6" data-testid="doctor-patient-folder">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-stone-500">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 font-heading">{patient.name}</h1>
          <p className="text-sm text-stone-500 font-body">
            {patient.gender || 'N/A'} {patient.date_of_birth ? `- Born ${patient.date_of_birth}` : ''} {patient.blood_type ? `- ${patient.blood_type}` : ''}
          </p>
        </div>
      </div>

      <div className="bg-white border border-stone-200 rounded-md p-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm font-body">
          <div><span className="text-stone-500">Phone:</span> <span className="text-stone-900 font-medium ml-1">{patient.phone || '-'}</span></div>
          <div><span className="text-stone-500">Email:</span> <span className="text-stone-900 font-medium ml-1">{patient.email || '-'}</span></div>
          <div><span className="text-stone-500">Allergies:</span> <span className="text-stone-900 font-medium ml-1">{patient.allergies?.join(', ') || 'None'}</span></div>
          <div><span className="text-stone-500">Emergency:</span> <span className="text-stone-900 font-medium ml-1">{patient.emergency_contact || '-'}</span></div>
        </div>
      </div>

      <Tabs defaultValue="vitals" className="w-full">
        <TabsList className="border-b border-stone-200 bg-transparent p-0 h-auto w-full justify-start rounded-none">
          {['vitals', 'consultations', 'documents', 'queue history'].map(tab => (
            <TabsTrigger key={tab} value={tab.replace(' ', '_')} className="rounded-none border-b-2 border-transparent data-[state=active]:border-teal-700 data-[state=active]:text-teal-900 data-[state=active]:bg-transparent px-4 py-2.5 text-sm font-medium text-stone-500 hover:text-stone-700 font-body capitalize">
              {tab}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="vitals" className="mt-4">
          {vitals.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-md p-8 text-center text-stone-500 font-body text-sm">No vitals recorded</div>
          ) : (
            <div className="space-y-3">
              {vitals.map((v, i) => (
                <div key={i} className="bg-white border border-stone-200 rounded-md p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs text-stone-500 font-body flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(v.created_at).toLocaleString()}</p>
                    <p className="text-xs text-stone-500 font-body">By: {v.recorded_by_name || 'Staff'}</p>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 text-sm font-body">
                    {v.blood_pressure && <div className="flex items-center gap-1.5"><Heart className="w-4 h-4 text-orange-600" />{v.blood_pressure}</div>}
                    {v.heart_rate && <div className="flex items-center gap-1.5"><Activity className="w-4 h-4 text-emerald-600" />{v.heart_rate} bpm</div>}
                    {v.temperature && <div className="flex items-center gap-1.5"><Thermometer className="w-4 h-4 text-sky-600" />{v.temperature}F</div>}
                    {v.oxygen_saturation && <div className="flex items-center gap-1.5"><Wind className="w-4 h-4 text-teal-600" />{v.oxygen_saturation}%</div>}
                    {v.weight && <div className="flex items-center gap-1.5"><Scale className="w-4 h-4 text-stone-500" />{v.weight}kg</div>}
                    {v.height && <div className="flex items-center gap-1.5"><Ruler className="w-4 h-4 text-stone-500" />{v.height}cm</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="consultations" className="mt-4">
          {consultations.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-md p-8 text-center text-stone-500 font-body text-sm">No consultations</div>
          ) : (
            <div className="space-y-3">
              {consultations.map((c, i) => (
                <div key={i} className="bg-white border border-stone-200 rounded-md p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-teal-700" />
                      <span className="text-sm font-medium text-stone-900 font-body">{c.doctor_name}</span>
                    </div>
                    <Badge variant="outline" className={`text-xs rounded-sm px-2 py-0.5 ${c.status === 'completed' ? 'border-emerald-200 text-emerald-700' : 'border-orange-200 text-orange-700'}`}>{c.status}</Badge>
                  </div>
                  {c.diagnosis && <p className="text-sm text-stone-900 font-body"><strong>Dx:</strong> {c.diagnosis}</p>}
                  {c.summary && <p className="text-sm text-stone-600 font-body mt-1">{c.summary}</p>}
                  {c.prescription?.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {c.prescription.map((p, j) => (
                        <p key={j} className="text-xs text-stone-500 font-body">Rx: {p.name} {p.dosage} - {p.frequency}</p>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-stone-400 font-body mt-2">{new Date(c.created_at).toLocaleString()}</p>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="documents" className="mt-4">
          {documents.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-md p-8 text-center text-stone-500 font-body text-sm">No documents</div>
          ) : documents.map((d, i) => (
            <div key={i} className="bg-white border border-stone-200 rounded-md p-3 flex items-center justify-between mb-2">
              <div className="flex items-center gap-2"><FileText className="w-4 h-4 text-stone-400" /><span className="text-sm font-medium text-stone-900 font-body">{d.name}</span></div>
              <span className="text-xs text-stone-500 font-body">{new Date(d.created_at).toLocaleDateString()}</span>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="queue_history" className="mt-4">
          {queue_history.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-md p-8 text-center text-stone-500 font-body text-sm">No queue history</div>
          ) : queue_history.map((q, i) => (
            <div key={i} className="bg-white border border-stone-200 rounded-md p-3 mb-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-stone-900 font-body">{q.chief_complaint}</span>
                <Badge variant="outline" className="text-xs rounded-sm px-2 py-0.5">{q.status}</Badge>
              </div>
              <p className="text-xs text-stone-400 font-body mt-1">{new Date(q.created_at).toLocaleString()}</p>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DoctorPatientFolderView;
