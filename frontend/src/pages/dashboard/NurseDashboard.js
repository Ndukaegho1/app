import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import NurseOverview from './nurse/NurseOverview';
import PatientIntake from './nurse/PatientIntake';
import PatientFolders from './nurse/PatientFolders';
import PatientFolderView from './nurse/PatientFolderView';
import QueueBoard from './nurse/QueueBoard';

const NurseDashboard = () => {
  return (
    <DashboardLayout role="nurse">
      <Routes>
        <Route index element={<NurseOverview />} />
        <Route path="intake" element={<PatientIntake />} />
        <Route path="folders" element={<PatientFolders />} />
        <Route path="folders/:patientId" element={<PatientFolderView />} />
        <Route path="queue" element={<QueueBoard />} />
      </Routes>
    </DashboardLayout>
  );
};

export default NurseDashboard;
