# Lumina OS - Healthcare SaaS Platform PRD

## Original Problem Statement
Build a production-ready Nurse and Doctor Dashboard system for a hospital management platform focusing on patient intake, nurse-led patient preparation, doctor queue-based consultation, live video consultation (mocked for now), patient folder management, consultation documentation, and medical file storage.

## Core Requirements
- Queue-based system (NOT calendar-based)
- Nurse Dashboard: Patient Intake, Vitals, File Uploads, Doctor Assignment
- Doctor Dashboard: Patient Queue, Consultation Workspace, Video Room (mocked)
- Structured consultation forms (Symptoms, Notes, Findings, Diagnosis, Treatment Plan, Prescription, Summary)
- Role-based access control
- Medical file storage via Emergent Object Storage

## Tech Stack
- Frontend: React, Tailwind CSS, Shadcn UI, Framer Motion
- Backend: FastAPI, Python
- Database: MongoDB
- Auth: Custom JWT with OTP verification
- Storage: Emergent Object Storage (pending)
- Fonts: Manrope (headings), IBM Plex Sans (body)
- Theme: Organic & Earthy (teal-700 primary)

## Architecture
```
/app/
├── backend/
│   ├── server.py (FastAPI, all models + routes)
│   └── tests/test_phase2_queue_consultations.py
├── frontend/src/
│   ├── pages/dashboard/
│   │   ├── NurseDashboard.js (router)
│   │   ├── DoctorDashboard.js (router)
│   │   ├── nurse/ (NurseOverview, PatientIntake, PatientFolders, PatientFolderView, QueueBoard)
│   │   └── doctor/ (DoctorOverview, PatientQueue, ConsultationWorkspace, ConsultationRecords, PatientFolderView, VideoConsultation)
│   ├── layouts/DashboardLayout.js
│   └── contexts/AuthContext.js
└── memory/PRD.md
```

## What's Implemented

### Phase 1 (Completed)
- JWT Authentication (login, register, OTP verify, password reset)
- Marketing pages (Landing, Product, About, Contact, Insights/Blog)
- Admin Dashboard (user management, patient management, analytics)
- MongoDB integration with proper _id handling

### Phase 2 (Completed - April 10, 2026)
- **Queue Management System**: Full CRUD for queue entries with status transitions (intake → assigned → in_consultation → completed)
- **Nurse Dashboard**:
  - Overview with queue stats (intake, assigned, in consultation, completed today)
  - Patient Intake (2-step form: patient selection + vitals/history recording)
  - Patient Folders (browse patients, view folder with tabs)
  - Queue Board (4-column kanban: Intake, Assigned, In Consultation, Completed)
  - Doctor Assignment dialog
- **Doctor Dashboard**:
  - Overview with stats (my queue, in consultation, completed today)
  - Patient Queue (assigned patients with vitals, allergies, medications)
  - Consultation Workspace (7-tab structured form: Symptoms, Clinical Notes, Findings, Diagnosis, Treatment Plan, Prescription, Summary)
  - Prescription Management (add/remove medications with dosage details)
  - Consultation Records (history with status badges)
  - Video Consultation (MOCKED UI with controls)
  - Patient Folder Viewer
- **Role-Based Access Control**:
  - Nurses cannot modify consultations (403)
  - Nurses cannot set in_consultation/completed status
  - Doctors only see their assigned queue entries
- **Backend API Endpoints**:
  - POST/GET/PUT/DELETE /api/queue
  - GET /api/queue/stats
  - POST/GET/PUT /api/consultations
  - GET /api/patients/{id}/folder (aggregated data)
- **Seed Data**: 3 queue entries + 1 completed consultation

## Prioritized Backlog

### P1 - Next Up
- File Uploads via Emergent Object Storage (wound images, PDFs, reports into patient folder)
- Enhanced RBAC (backend middleware for more granular permissions)

### P2 - Future
- Real video integration (Agora/WebRTC)
- Email/SMS notifications
- PDF consultation report generation
- Real-time WebSocket updates for queue changes
- Advanced patient search and filters

## Test Results
- Phase 1: 12/12 backend tests passed
- Phase 2: 22/22 backend tests passed, all frontend flows passed
- Test reports: /app/test_reports/iteration_1.json, /app/test_reports/iteration_2.json

## Demo Accounts
- Admin: admin@lumina.com / Admin@123
- Doctor: doctor@lumina.com / Doctor@123
- Nurse: nurse@lumina.com / Nurse@123
