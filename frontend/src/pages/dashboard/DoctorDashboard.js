import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import DoctorOverview from './doctor/DoctorOverview';
import PatientQueue from './doctor/PatientQueue';
import ConsultationWorkspace from './doctor/ConsultationWorkspace';
import ConsultationRecords from './doctor/ConsultationRecords';
import PatientFolderView from './doctor/PatientFolderView';
import VideoConsultation from './doctor/VideoConsultation';

const DoctorDashboard = () => {
  return (
    <DashboardLayout role="doctor">
      <Routes>
        <Route index element={<DoctorOverview />} />
        <Route path="queue" element={<PatientQueue />} />
        <Route path="consultation/:id" element={<ConsultationWorkspace />} />
        <Route path="records" element={<ConsultationRecords />} />
        <Route path="folder/:patientId" element={<PatientFolderView />} />
        <Route path="video/:id" element={<VideoConsultation />} />
      </Routes>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
