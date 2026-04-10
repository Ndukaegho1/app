import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../../components/ui/badge';
import axios from 'axios';
import { FileText, Stethoscope, ChevronRight, Clock } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ConsultationRecords = () => {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchRecords(); }, []);

  const fetchRecords = async () => {
    try {
      const { data } = await axios.get(`${API}/consultations?limit=50`, { withCredentials: true });
      setConsultations(data.consultations || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6" data-testid="consultation-records">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 font-heading">Consultation Records</h1>
        <p className="text-sm text-stone-500 font-body mt-1">History of all your consultations</p>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 bg-stone-100 rounded-md animate-pulse" />)}</div>
      ) : consultations.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-md p-12 text-center">
          <FileText className="w-12 h-12 mx-auto mb-3 text-stone-300" />
          <p className="text-stone-500 font-body">No consultation records yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {consultations.map(c => (
            <div key={c.id} className="bg-white border border-stone-200 rounded-md p-4" data-testid={`record-${c.id}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-9 h-9 rounded-full bg-teal-700 text-white flex items-center justify-center text-sm font-medium shrink-0 mt-0.5">
                    {c.patient_name?.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-medium text-stone-900 font-body">{c.patient_name}</h3>
                      <Badge variant="outline" className={`text-xs rounded-sm px-2 py-0.5 ${c.status === 'completed' ? 'border-emerald-200 text-emerald-700' : 'border-orange-200 text-orange-700'}`}>
                        {c.status}
                      </Badge>
                    </div>
                    {c.diagnosis && (
                      <p className="text-sm text-stone-700 font-body mt-1">
                        <Stethoscope className="w-3.5 h-3.5 inline mr-1 text-teal-600" />
                        {c.diagnosis}
                      </p>
                    )}
                    {c.summary && <p className="text-sm text-stone-500 font-body mt-1 line-clamp-2">{c.summary}</p>}
                    {c.prescription?.length > 0 && (
                      <p className="text-xs text-stone-400 font-body mt-1">{c.prescription.length} medication(s) prescribed</p>
                    )}
                    <p className="text-[11px] text-stone-400 font-body mt-2 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(c.created_at).toLocaleString()}
                      {c.completed_at && ` - Completed ${new Date(c.completed_at).toLocaleString()}`}
                    </p>
                  </div>
                </div>
                {c.status === 'in_progress' && (
                  <Link to={`/dashboard/doctor/consultation/${c.id}`}>
                    <span className="text-sm text-teal-700 hover:text-teal-800 font-medium font-body inline-flex items-center gap-1">
                      Continue <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ConsultationRecords;
