import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/button';
import axios from 'axios';
import {
  ArrowLeft, Phone, Mic, MicOff, Video, VideoOff,
  Monitor, Users, MessageSquare,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const VideoConsultation = () => {
  const { id } = useParams(); // consultation id
  const navigate = useNavigate();
  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  useEffect(() => { fetchConsultation(); }, [id]);

  const fetchConsultation = async () => {
    try {
      const { data } = await axios.get(`${API}/consultations/${id}`, { withCredentials: true });
      setConsultation(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="h-96 bg-stone-900 rounded-md animate-pulse" />;

  return (
    <div className="space-y-4" data-testid="video-consultation">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(`/dashboard/doctor/consultation/${id}`)} className="text-stone-500">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-stone-900 font-heading">
            Video Consultation - {consultation?.patient_name}
          </h1>
          <p className="text-xs text-stone-500 font-body">Mock video interface - real integration pending</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-4">
        {/* Video area */}
        <div className="lg:col-span-3">
          <div className="bg-stone-900 rounded-md overflow-hidden">
            {/* Main video feed */}
            <div className="aspect-video relative flex items-center justify-center">
              <div className="text-center text-white/40">
                <Users className="w-20 h-20 mx-auto mb-3" />
                <p className="text-lg font-body">Waiting for patient to join...</p>
                <p className="text-sm text-white/25 font-body mt-1">Video functionality requires integration credentials</p>
              </div>

              {/* Self video preview */}
              <div className="absolute bottom-4 right-4 w-40 h-28 bg-stone-800 rounded-lg flex items-center justify-center border border-white/10">
                <div className="text-center text-white/50">
                  <Users className="w-8 h-8 mx-auto mb-1" />
                  <p className="text-xs font-body">You</p>
                </div>
              </div>
            </div>

            {/* Controls bar */}
            <div className="flex items-center justify-center gap-3 p-4 bg-stone-950">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMicOn(!micOn)}
                className={`w-12 h-12 rounded-full ${micOn ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-red-500 text-white hover:bg-red-600'}`}
                data-testid="mic-toggle"
              >
                {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCamOn(!camOn)}
                className={`w-12 h-12 rounded-full ${camOn ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-red-500 text-white hover:bg-red-600'}`}
                data-testid="cam-toggle"
              >
                {camOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </Button>
              <Button variant="ghost" size="icon" className="w-12 h-12 rounded-full bg-white/10 text-white hover:bg-white/20">
                <Monitor className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                onClick={() => navigate(`/dashboard/doctor/consultation/${id}`)}
                className="w-14 h-14 rounded-full bg-red-500 hover:bg-red-600 text-white"
                data-testid="end-call-btn"
              >
                <Phone className="w-6 h-6 rotate-[135deg]" />
              </Button>
            </div>
          </div>
        </div>

        {/* Side panel */}
        <div className="space-y-3">
          <div className="bg-white border border-stone-200 rounded-md p-4">
            <p className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Patient</p>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-9 h-9 rounded-full bg-teal-700 text-white flex items-center justify-center text-sm font-medium">
                {consultation?.patient_name?.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-medium text-stone-900 font-body">{consultation?.patient_name}</p>
                <p className="text-xs text-stone-500 font-body">ID: {consultation?.patient_id}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-md p-4">
            <p className="text-xs font-semibold tracking-wide uppercase text-stone-500 font-body">Chat</p>
            <div className="mt-3 h-48 bg-stone-50 rounded-md flex items-center justify-center">
              <div className="text-center text-stone-400">
                <MessageSquare className="w-8 h-8 mx-auto mb-2" />
                <p className="text-xs font-body">Chat available during live call</p>
              </div>
            </div>
          </div>

          <Button
            onClick={() => navigate(`/dashboard/doctor/consultation/${id}`)}
            variant="outline"
            className="w-full rounded-md border-stone-200 font-body"
            data-testid="back-to-workspace-btn"
          >
            Back to Workspace
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VideoConsultation;
