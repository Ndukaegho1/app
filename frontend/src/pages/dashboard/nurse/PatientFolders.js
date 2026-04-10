import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '../../../components/ui/input';
import { Badge } from '../../../components/ui/badge';
import axios from 'axios';
import { Search, Users, ChevronRight } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PatientFolders = () => {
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
      const { data } = await axios.get(`${API}/patients?${params}`, { withCredentials: true });
      setPatients(data.patients || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6" data-testid="patient-folders">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 font-heading">Patient Folders</h1>
          <p className="text-sm text-stone-500 font-body mt-1">Browse patient records and history</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <Input
            placeholder="Search patients..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10 w-64 rounded-md border-stone-200 font-body focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            data-testid="search-patients-input"
          />
        </div>
      </div>

      <div className="bg-white border border-stone-200 rounded-md overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50/50">
              <th className="text-left p-3 text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Patient</th>
              <th className="text-left p-3 text-xs font-semibold tracking-wide uppercase text-stone-500 font-body hidden sm:table-cell">Contact</th>
              <th className="text-left p-3 text-xs font-semibold tracking-wide uppercase text-stone-500 font-body hidden md:table-cell">DOB</th>
              <th className="text-left p-3 text-xs font-semibold tracking-wide uppercase text-stone-500 font-body hidden md:table-cell">Blood</th>
              <th className="text-right p-3 text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              [1,2,3].map(i => (
                <tr key={i}><td colSpan={5} className="p-4"><div className="h-10 bg-stone-100 rounded animate-pulse" /></td></tr>
              ))
            ) : patients.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-stone-500 font-body">
                  <Users className="w-10 h-10 mx-auto mb-2 text-stone-300" />
                  <p className="text-sm">No patients found</p>
                </td>
              </tr>
            ) : patients.map(p => (
              <tr key={p.id} className="hover:bg-stone-50 transition-colors" data-testid={`patient-row-${p.id}`}>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs font-medium shrink-0">
                      {p.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-stone-900 font-body">{p.name}</p>
                      <p className="text-xs text-stone-500 font-body">{p.gender || 'N/A'}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-sm text-stone-600 font-body hidden sm:table-cell">{p.phone || p.email || '-'}</td>
                <td className="p-3 text-sm text-stone-600 font-body hidden md:table-cell">{p.date_of_birth || '-'}</td>
                <td className="p-3 hidden md:table-cell">
                  {p.blood_type && <Badge variant="outline" className="border-orange-200 text-orange-700 text-xs rounded-sm px-2 py-0.5">{p.blood_type}</Badge>}
                </td>
                <td className="p-3 text-right">
                  <Link to={`/dashboard/nurse/folders/${p.id}`} data-testid={`view-folder-${p.id}`}>
                    <span className="text-sm text-teal-700 hover:text-teal-800 font-medium font-body inline-flex items-center gap-1">
                      View <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PatientFolders;
