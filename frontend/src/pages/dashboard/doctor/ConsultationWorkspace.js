import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { toast } from 'sonner';
import axios from 'axios';
import {
  ArrowLeft, Save, CheckCircle2, Heart, Activity, Thermometer,
  Wind, Plus, X, AlertTriangle, Video,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ConsultationWorkspace = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [consultation, setConsultation] = useState(null);
  const [queueEntry, setQueueEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('symptoms');

  const [form, setForm] = useState({
    symptoms: '', clinical_notes: '', findings: '',
    diagnosis: '', treatment_plan: '', summary: '',
    prescription: [],
  });

  const [newMed, setNewMed] = useState({ name: '', dosage: '', frequency: '', duration: '', instructions: '' });

  useEffect(() => { fetchConsultation(); }, [id]);

  const fetchConsultation = async () => {
    try {
      const { data } = await axios.get(`${API}/consultations/${id}`, { withCredentials: true });
      setConsultation(data);
      setForm({
        symptoms: data.symptoms || '',
        clinical_notes: data.clinical_notes || '',
        findings: data.findings || '',
        diagnosis: data.diagnosis || '',
        treatment_plan: data.treatment_plan || '',
        summary: data.summary || '',
        prescription: data.prescription || [],
      });
      if (data.queue_entry_id) {
        const qRes = await axios.get(`${API}/queue/${data.queue_entry_id}`, { withCredentials: true });
        setQueueEntry(qRes.data);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const saveProgress = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/consultations/${id}`, form, { withCredentials: true });
      toast.success('Progress saved');
    } catch (err) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const completeConsultation = async () => {
    if (!form.diagnosis.trim()) { toast.error('Diagnosis is required to complete'); return; }
    if (!form.summary.trim()) { toast.error('Summary is required to complete'); return; }
    setSaving(true);
    try {
      await axios.put(`${API}/consultations/${id}`, { ...form, status: 'completed' }, { withCredentials: true });
      toast.success('Consultation completed');
      navigate('/dashboard/doctor/queue');
    } catch (err) { toast.error('Failed to complete'); }
    finally { setSaving(false); }
  };

  const addMedication = () => {
    if (!newMed.name.trim()) return;
    setForm(prev => ({ ...prev, prescription: [...prev.prescription, { ...newMed }] }));
    setNewMed({ name: '', dosage: '', frequency: '', duration: '', instructions: '' });
  };

  const removeMedication = (i) => {
    setForm(prev => ({ ...prev, prescription: prev.prescription.filter((_, idx) => idx !== i) }));
  };

  if (loading) {
    return <div className="space-y-4"><div className="h-8 w-64 bg-stone-200 rounded animate-pulse" /><div className="h-96 bg-stone-100 rounded animate-pulse" /></div>;
  }

  if (!consultation) {
    return <div className="text-center py-12 text-stone-500 font-body">Consultation not found</div>;
  }

  const tabs = [
    { value: 'symptoms', label: 'Symptoms' },
    { value: 'notes', label: 'Clinical Notes' },
    { value: 'findings', label: 'Findings' },
    { value: 'diagnosis', label: 'Diagnosis' },
    { value: 'treatment', label: 'Treatment' },
    { value: 'prescription', label: 'Prescription' },
    { value: 'summary', label: 'Summary' },
  ];

  return (
    <div className="space-y-4" data-testid="consultation-workspace">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard/doctor/queue')} className="text-stone-500">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 font-heading">
              Consultation: {consultation.patient_name}
            </h1>
            <p className="text-sm text-stone-500 font-body">
              Started {new Date(consultation.created_at).toLocaleString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(`/dashboard/doctor/video/${id}`)}
            className="rounded-md border-stone-200 font-body"
            data-testid="open-video-btn"
          >
            <Video className="w-4 h-4 mr-1.5" /> Video Call
          </Button>
          <Button variant="outline" onClick={saveProgress} disabled={saving} className="rounded-md border-stone-200 font-body" data-testid="save-progress-btn">
            <Save className="w-4 h-4 mr-1.5" /> {saving ? 'Saving...' : 'Save'}
          </Button>
          <Button onClick={completeConsultation} disabled={saving} className="bg-teal-700 hover:bg-teal-800 text-white rounded-md font-body" data-testid="complete-consultation-btn">
            <CheckCircle2 className="w-4 h-4 mr-1.5" /> Complete
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-4">
        {/* Patient Info Sidebar */}
        <div className="space-y-3">
          <div className="bg-white border border-stone-200 rounded-md p-4 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-teal-700 text-white flex items-center justify-center text-sm font-medium">
                {consultation.patient_name?.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-medium text-stone-900 font-body">{consultation.patient_name}</p>
                {queueEntry?.priority !== 'normal' && (
                  <Badge className={`${queueEntry?.priority === 'urgent' ? 'bg-orange-100 text-orange-800 border-orange-200' : 'bg-red-100 text-red-800 border-red-200'} text-[10px] font-medium border rounded-sm px-1.5 py-0`}>
                    {queueEntry?.priority === 'urgent' && <AlertTriangle className="w-2.5 h-2.5 mr-0.5" />}
                    {queueEntry?.priority}
                  </Badge>
                )}
              </div>
            </div>
            {queueEntry?.chief_complaint && (
              <div>
                <p className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Chief Complaint</p>
                <p className="text-sm text-stone-900 font-body mt-0.5">{queueEntry.chief_complaint}</p>
              </div>
            )}
          </div>

          {/* Vitals */}
          {queueEntry?.vitals && (
            <div className="bg-white border border-stone-200 rounded-md p-4 space-y-2">
              <p className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Vitals</p>
              <div className="space-y-1.5 text-sm font-body">
                {queueEntry.vitals.blood_pressure && <div className="flex items-center gap-2"><Heart className="w-3.5 h-3.5 text-orange-500" /><span className="text-stone-600">BP:</span><span className="text-stone-900 font-medium">{queueEntry.vitals.blood_pressure}</span></div>}
                {queueEntry.vitals.heart_rate && <div className="flex items-center gap-2"><Activity className="w-3.5 h-3.5 text-emerald-500" /><span className="text-stone-600">HR:</span><span className="text-stone-900 font-medium">{queueEntry.vitals.heart_rate} bpm</span></div>}
                {queueEntry.vitals.temperature && <div className="flex items-center gap-2"><Thermometer className="w-3.5 h-3.5 text-sky-500" /><span className="text-stone-600">Temp:</span><span className="text-stone-900 font-medium">{queueEntry.vitals.temperature}F</span></div>}
                {queueEntry.vitals.oxygen_saturation && <div className="flex items-center gap-2"><Wind className="w-3.5 h-3.5 text-teal-500" /><span className="text-stone-600">SpO2:</span><span className="text-stone-900 font-medium">{queueEntry.vitals.oxygen_saturation}%</span></div>}
              </div>
            </div>
          )}

          {/* Allergies */}
          {queueEntry?.allergies?.length > 0 && (
            <div className="bg-white border border-stone-200 rounded-md p-4">
              <p className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Allergies</p>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {queueEntry.allergies.map((a, i) => (
                  <Badge key={i} className="bg-red-50 text-red-700 border-red-200 text-[10px] font-medium border rounded-sm px-1.5 py-0">{a}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Medical History */}
          {queueEntry?.medical_history?.length > 0 && (
            <div className="bg-white border border-stone-200 rounded-md p-4">
              <p className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Medical History</p>
              <ul className="mt-1.5 space-y-1">
                {queueEntry.medical_history.map((h, i) => (
                  <li key={i} className="text-sm text-stone-700 font-body">- {h}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Medications */}
          {queueEntry?.current_medications?.length > 0 && (
            <div className="bg-white border border-stone-200 rounded-md p-4">
              <p className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Current Medications</p>
              <ul className="mt-1.5 space-y-1">
                {queueEntry.current_medications.map((m, i) => (
                  <li key={i} className="text-sm text-stone-700 font-body">- {m}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Main workspace */}
        <div className="lg:col-span-3">
          <div className="bg-white border border-stone-200 rounded-md">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="border-b border-stone-200 bg-transparent p-0 h-auto w-full justify-start rounded-none overflow-x-auto">
                {tabs.map(tab => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-teal-700 data-[state=active]:text-teal-900 data-[state=active]:bg-transparent px-4 py-2.5 text-sm font-medium text-stone-500 hover:text-stone-700 font-body whitespace-nowrap"
                    data-testid={`tab-${tab.value}`}
                  >
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              <div className="p-6">
                <TabsContent value="symptoms" className="mt-0">
                  <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Patient Symptoms</Label>
                  <Textarea
                    value={form.symptoms}
                    onChange={e => setForm(prev => ({ ...prev, symptoms: e.target.value }))}
                    placeholder="Describe the patient's reported symptoms in detail..."
                    className="mt-2 min-h-[200px] rounded-md border-stone-200 font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    data-testid="symptoms-textarea"
                  />
                </TabsContent>

                <TabsContent value="notes" className="mt-0">
                  <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Clinical Notes</Label>
                  <Textarea
                    value={form.clinical_notes}
                    onChange={e => setForm(prev => ({ ...prev, clinical_notes: e.target.value }))}
                    placeholder="Record clinical observations, examination findings, patient history details..."
                    className="mt-2 min-h-[200px] rounded-md border-stone-200 font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    data-testid="clinical-notes-textarea"
                  />
                </TabsContent>

                <TabsContent value="findings" className="mt-0">
                  <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Examination Findings</Label>
                  <Textarea
                    value={form.findings}
                    onChange={e => setForm(prev => ({ ...prev, findings: e.target.value }))}
                    placeholder="Document physical examination findings, test results interpretation..."
                    className="mt-2 min-h-[200px] rounded-md border-stone-200 font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    data-testid="findings-textarea"
                  />
                </TabsContent>

                <TabsContent value="diagnosis" className="mt-0">
                  <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Diagnosis *</Label>
                  <Textarea
                    value={form.diagnosis}
                    onChange={e => setForm(prev => ({ ...prev, diagnosis: e.target.value }))}
                    placeholder="Enter the diagnosis with ICD code if applicable (e.g., Essential Hypertension I10)..."
                    className="mt-2 min-h-[200px] rounded-md border-stone-200 font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    data-testid="diagnosis-textarea"
                  />
                </TabsContent>

                <TabsContent value="treatment" className="mt-0">
                  <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Treatment Plan</Label>
                  <Textarea
                    value={form.treatment_plan}
                    onChange={e => setForm(prev => ({ ...prev, treatment_plan: e.target.value }))}
                    placeholder="Outline the treatment plan including lifestyle modifications, follow-up schedule..."
                    className="mt-2 min-h-[200px] rounded-md border-stone-200 font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    data-testid="treatment-plan-textarea"
                  />
                </TabsContent>

                <TabsContent value="prescription" className="mt-0">
                  <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Prescription</Label>

                  {form.prescription.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {form.prescription.map((med, i) => (
                        <div key={i} className="flex items-start justify-between bg-stone-50 border border-stone-200 rounded-md p-3" data-testid={`medication-${i}`}>
                          <div className="text-sm font-body">
                            <p className="font-medium text-stone-900">{med.name} - {med.dosage}</p>
                            <p className="text-stone-500 text-xs">{med.frequency} for {med.duration}</p>
                            {med.instructions && <p className="text-stone-400 text-xs italic">{med.instructions}</p>}
                          </div>
                          <button onClick={() => removeMedication(i)} className="text-stone-400 hover:text-red-500 shrink-0 ml-2"><X className="w-4 h-4" /></button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 border border-stone-200 rounded-md p-4 space-y-3 bg-stone-50/50">
                    <p className="text-sm font-medium text-stone-700 font-body">Add Medication</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div>
                        <Label className="text-[11px] text-stone-500 font-body">Name *</Label>
                        <Input value={newMed.name} onChange={e => setNewMed(prev => ({ ...prev, name: e.target.value }))} placeholder="e.g. Amoxicillin" className="mt-1 text-sm rounded-md border-stone-200 font-body" data-testid="med-name-input" />
                      </div>
                      <div>
                        <Label className="text-[11px] text-stone-500 font-body">Dosage</Label>
                        <Input value={newMed.dosage} onChange={e => setNewMed(prev => ({ ...prev, dosage: e.target.value }))} placeholder="e.g. 500mg" className="mt-1 text-sm rounded-md border-stone-200 font-body" data-testid="med-dosage-input" />
                      </div>
                      <div>
                        <Label className="text-[11px] text-stone-500 font-body">Frequency</Label>
                        <Input value={newMed.frequency} onChange={e => setNewMed(prev => ({ ...prev, frequency: e.target.value }))} placeholder="e.g. 3x daily" className="mt-1 text-sm rounded-md border-stone-200 font-body" data-testid="med-frequency-input" />
                      </div>
                      <div>
                        <Label className="text-[11px] text-stone-500 font-body">Duration</Label>
                        <Input value={newMed.duration} onChange={e => setNewMed(prev => ({ ...prev, duration: e.target.value }))} placeholder="e.g. 7 days" className="mt-1 text-sm rounded-md border-stone-200 font-body" data-testid="med-duration-input" />
                      </div>
                      <div className="col-span-2">
                        <Label className="text-[11px] text-stone-500 font-body">Instructions</Label>
                        <Input value={newMed.instructions} onChange={e => setNewMed(prev => ({ ...prev, instructions: e.target.value }))} placeholder="e.g. Take after meals" className="mt-1 text-sm rounded-md border-stone-200 font-body" data-testid="med-instructions-input" />
                      </div>
                    </div>
                    <Button type="button" variant="outline" onClick={addMedication} className="rounded-md border-stone-200 font-body text-sm" data-testid="add-medication-btn">
                      <Plus className="w-4 h-4 mr-1.5" /> Add Medication
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="summary" className="mt-0">
                  <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Consultation Summary *</Label>
                  <Textarea
                    value={form.summary}
                    onChange={e => setForm(prev => ({ ...prev, summary: e.target.value }))}
                    placeholder="Write a concise summary of the consultation including key findings, diagnosis, and next steps..."
                    className="mt-2 min-h-[200px] rounded-md border-stone-200 font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    data-testid="summary-textarea"
                  />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsultationWorkspace;
