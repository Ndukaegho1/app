import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Badge } from '../../../components/ui/badge';
import { toast } from 'sonner';
import axios from 'axios';
import {
  ArrowLeft,
  ArrowRight,
  User,
  Activity,
  Plus,
  X,
  Search,
  CheckCircle2,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PatientIntake = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    chief_complaint: '',
    priority: 'normal',
    notes: '',
    vitals: {
      blood_pressure: '', heart_rate: '', temperature: '',
      weight: '', height: '', oxygen_saturation: '', respiratory_rate: '',
    },
    allergies: [],
    medical_history: [],
    current_medications: [],
    assigned_doctor_id: '',
    assigned_doctor_name: '',
  });

  const [newAllergy, setNewAllergy] = useState('');
  const [newHistory, setNewHistory] = useState('');
  const [newMed, setNewMed] = useState('');

  useEffect(() => {
    fetchPatients();
    fetchDoctors();
  }, []);

  const fetchPatients = async () => {
    try {
      const { data } = await axios.get(`${API}/patients`, { withCredentials: true });
      setPatients(data.patients || []);
    } catch (err) { console.error(err); }
  };

  const fetchDoctors = async () => {
    try {
      const { data } = await axios.get(`${API}/doctors`, { withCredentials: true });
      setDoctors(data.doctors || []);
    } catch (err) { console.error(err); }
  };

  const filteredPatients = patients.filter(p =>
    p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.phone?.includes(searchQuery)
  );

  const addTag = (field, value, setter) => {
    if (value.trim() && !form[field].includes(value.trim())) {
      setForm(prev => ({ ...prev, [field]: [...prev[field], value.trim()] }));
      setter('');
    }
  };

  const removeTag = (field, index) => {
    setForm(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));
  };

  const handleSubmit = async () => {
    if (!selectedPatient) { toast.error('Please select a patient'); return; }
    if (!form.chief_complaint.trim()) { toast.error('Chief complaint is required'); return; }

    setSubmitting(true);
    try {
      const vitals = {};
      Object.entries(form.vitals).forEach(([k, v]) => {
        if (v) {
          if (['heart_rate', 'oxygen_saturation', 'respiratory_rate'].includes(k)) vitals[k] = parseInt(v);
          else if (['temperature', 'weight', 'height'].includes(k)) vitals[k] = parseFloat(v);
          else vitals[k] = v;
        }
      });

      const payload = {
        patient_id: selectedPatient.id,
        patient_name: selectedPatient.name,
        chief_complaint: form.chief_complaint,
        priority: form.priority,
        notes: form.notes,
        vitals: Object.keys(vitals).length > 0 ? vitals : null,
        allergies: form.allergies,
        medical_history: form.medical_history,
        current_medications: form.current_medications,
      };

      const { data } = await axios.post(`${API}/queue`, payload, { withCredentials: true });

      if (form.assigned_doctor_id) {
        await axios.put(`${API}/queue/${data.queue_entry.id}`, {
          status: 'assigned',
          assigned_doctor_id: form.assigned_doctor_id,
          assigned_doctor_name: form.assigned_doctor_name,
        }, { withCredentials: true });
      }

      // Also record vitals separately
      if (Object.keys(vitals).length > 0) {
        await axios.post(`${API}/vitals`, {
          patient_id: selectedPatient.id,
          ...vitals,
          notes: form.notes,
        }, { withCredentials: true }).catch(() => {});
      }

      toast.success('Patient intake completed');
      navigate('/dashboard/nurse/queue');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create queue entry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6" data-testid="patient-intake">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-stone-500" data-testid="back-btn">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 font-heading">Patient Intake</h1>
          <p className="text-sm text-stone-500 font-body">Step {step} of 2</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="flex gap-2">
        <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-teal-700' : 'bg-stone-200'}`} />
        <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? 'bg-teal-700' : 'bg-stone-200'}`} />
      </div>

      {step === 1 && (
        <div className="space-y-6">
          {/* Patient Selection */}
          <div className="bg-white border border-stone-200 rounded-md p-6 space-y-4">
            <h2 className="text-lg font-medium text-stone-800 font-heading flex items-center gap-2">
              <User className="w-5 h-5 text-teal-700" /> Select Patient
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <Input
                placeholder="Search by name, email, or phone..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10 rounded-md border-stone-200 font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                data-testid="search-patient-input"
              />
            </div>
            <div className="max-h-48 overflow-y-auto border border-stone-100 rounded-md divide-y divide-stone-100">
              {filteredPatients.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPatient(p)}
                  className={`w-full text-left px-4 py-3 flex items-center gap-3 transition-colors ${
                    selectedPatient?.id === p.id ? 'bg-teal-50 border-l-2 border-teal-700' : 'hover:bg-stone-50'
                  }`}
                  data-testid={`patient-option-${p.id}`}
                >
                  <div className="w-8 h-8 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs font-medium">
                    {p.name?.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-stone-900 font-body">{p.name}</p>
                    <p className="text-xs text-stone-500 font-body">{p.gender} {p.blood_type ? `- ${p.blood_type}` : ''} {p.phone ? `- ${p.phone}` : ''}</p>
                  </div>
                  {selectedPatient?.id === p.id && <CheckCircle2 className="w-4 h-4 text-teal-700 ml-auto" />}
                </button>
              ))}
              {filteredPatients.length === 0 && <p className="p-4 text-sm text-stone-500 text-center font-body">No patients found</p>}
            </div>
          </div>

          {/* Chief Complaint & Priority */}
          <div className="bg-white border border-stone-200 rounded-md p-6 space-y-4">
            <h2 className="text-lg font-medium text-stone-800 font-heading">Chief Complaint</h2>
            <div>
              <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Complaint *</Label>
              <Textarea
                value={form.chief_complaint}
                onChange={e => setForm(prev => ({ ...prev, chief_complaint: e.target.value }))}
                placeholder="Describe the patient's primary complaint..."
                className="mt-1.5 rounded-md border-stone-200 font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 min-h-[80px]"
                data-testid="chief-complaint-input"
              />
            </div>
            <div>
              <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Priority Level</Label>
              <div className="flex gap-2 mt-1.5">
                {['normal', 'urgent', 'critical'].map(p => (
                  <button
                    key={p}
                    onClick={() => setForm(prev => ({ ...prev, priority: p }))}
                    className={`px-4 py-2 rounded-md text-sm font-medium capitalize border transition-colors font-body ${
                      form.priority === p
                        ? p === 'critical' ? 'bg-red-100 text-red-800 border-red-300'
                        : p === 'urgent' ? 'bg-orange-100 text-orange-800 border-orange-300'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                    data-testid={`priority-${p}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={() => { if (!selectedPatient) { toast.error('Select a patient first'); return; } if (!form.chief_complaint.trim()) { toast.error('Enter chief complaint'); return; } setStep(2); }}
              className="bg-teal-700 hover:bg-teal-800 text-white rounded-md font-body"
              data-testid="next-step-btn"
            >
              Next: Vitals & Details <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          {/* Vitals */}
          <div className="bg-white border border-stone-200 rounded-md p-6 space-y-4">
            <h2 className="text-lg font-medium text-stone-800 font-heading flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-700" /> Vital Signs
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { key: 'blood_pressure', label: 'Blood Pressure', placeholder: '120/80', type: 'text' },
                { key: 'heart_rate', label: 'Heart Rate (bpm)', placeholder: '72', type: 'number' },
                { key: 'temperature', label: 'Temperature (F)', placeholder: '98.6', type: 'number' },
                { key: 'oxygen_saturation', label: 'SpO2 (%)', placeholder: '98', type: 'number' },
                { key: 'weight', label: 'Weight (kg)', placeholder: '70', type: 'number' },
                { key: 'height', label: 'Height (cm)', placeholder: '175', type: 'number' },
                { key: 'respiratory_rate', label: 'Resp. Rate', placeholder: '16', type: 'number' },
              ].map(field => (
                <div key={field.key}>
                  <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">{field.label}</Label>
                  <Input
                    type={field.type}
                    step={field.type === 'number' ? '0.1' : undefined}
                    value={form.vitals[field.key]}
                    onChange={e => setForm(prev => ({ ...prev, vitals: { ...prev.vitals, [field.key]: e.target.value } }))}
                    placeholder={field.placeholder}
                    className="mt-1.5 rounded-md border-stone-200 font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    data-testid={`vital-${field.key}`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Allergies, History, Medications */}
          <div className="bg-white border border-stone-200 rounded-md p-6 space-y-5">
            <h2 className="text-lg font-medium text-stone-800 font-heading">Medical Background</h2>

            {[
              { field: 'allergies', label: 'Allergies', value: newAllergy, setter: setNewAllergy, placeholder: 'e.g. Penicillin' },
              { field: 'medical_history', label: 'Medical History', value: newHistory, setter: setNewHistory, placeholder: 'e.g. Hypertension' },
              { field: 'current_medications', label: 'Current Medications', value: newMed, setter: setNewMed, placeholder: 'e.g. Metformin 500mg' },
            ].map(({ field, label, value, setter, placeholder }) => (
              <div key={field}>
                <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">{label}</Label>
                <div className="flex gap-2 mt-1.5">
                  <Input
                    value={value}
                    onChange={e => setter(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(field, value, setter); } }}
                    placeholder={placeholder}
                    className="rounded-md border-stone-200 font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    data-testid={`${field}-input`}
                  />
                  <Button type="button" variant="outline" size="icon" onClick={() => addTag(field, value, setter)} className="shrink-0 border-stone-200">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {form[field].length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {form[field].map((item, i) => (
                      <Badge key={i} variant="outline" className="border-stone-200 text-stone-700 font-body text-xs px-2 py-0.5 rounded-sm">
                        {item}
                        <button onClick={() => removeTag(field, i)} className="ml-1.5 text-stone-400 hover:text-stone-700"><X className="w-3 h-3" /></button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Doctor Assignment & Notes */}
          <div className="bg-white border border-stone-200 rounded-md p-6 space-y-4">
            <h2 className="text-lg font-medium text-stone-800 font-heading">Assignment & Notes</h2>
            <div>
              <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Assign to Doctor (optional)</Label>
              <select
                value={form.assigned_doctor_id}
                onChange={e => {
                  const doc = doctors.find(d => d.id === e.target.value);
                  setForm(prev => ({ ...prev, assigned_doctor_id: e.target.value, assigned_doctor_name: doc?.name || '' }));
                }}
                className="w-full mt-1.5 p-2.5 rounded-md border border-stone-200 text-sm font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 bg-white"
                data-testid="assign-doctor-select"
              >
                <option value="">Leave unassigned (intake only)</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>{d.name} {d.specialization ? `- ${d.specialization}` : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Additional Notes</Label>
              <Textarea
                value={form.notes}
                onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any additional observations or notes..."
                className="mt-1.5 rounded-md border-stone-200 font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                data-testid="notes-input"
              />
            </div>
          </div>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)} className="rounded-md border-stone-200 font-body" data-testid="prev-step-btn">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-teal-700 hover:bg-teal-800 text-white rounded-md font-body"
              data-testid="submit-intake-btn"
            >
              {submitting ? 'Submitting...' : 'Complete Intake'}
              <CheckCircle2 className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientIntake;
