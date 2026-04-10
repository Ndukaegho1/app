"""
Phase 2 Testing: Nurse/Doctor Dashboard - Queue & Consultation System
Tests queue management, consultations, role-based access, and patient folder aggregation
"""
import pytest
import requests
import os
import time

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
DOCTOR_EMAIL = "doctor@lumina.com"
DOCTOR_PASSWORD = "Doctor@123"
NURSE_EMAIL = "nurse@lumina.com"
NURSE_PASSWORD = "Nurse@123"
ADMIN_EMAIL = "admin@lumina.com"
ADMIN_PASSWORD = "Admin@123"


class TestAuthAndSetup:
    """Authentication tests for all roles"""
    
    def test_health_check(self):
        """Verify API is running"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        print("✓ Health check passed")
    
    def test_nurse_login(self):
        """Test nurse login"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": NURSE_EMAIL,
            "password": NURSE_PASSWORD
        })
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["user"]["role"] == "nurse"
        print(f"✓ Nurse login successful: {data['user']['name']}")
        return data["access_token"]
    
    def test_doctor_login(self):
        """Test doctor login"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": DOCTOR_EMAIL,
            "password": DOCTOR_PASSWORD
        })
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["user"]["role"] == "doctor"
        print(f"✓ Doctor login successful: {data['user']['name']}")
        return data["access_token"]


@pytest.fixture(scope="class")
def nurse_session():
    """Get authenticated nurse session"""
    session = requests.Session()
    response = session.post(f"{BASE_URL}/api/auth/login", json={
        "email": NURSE_EMAIL,
        "password": NURSE_PASSWORD
    })
    if response.status_code == 200:
        token = response.json().get("access_token")
        session.headers.update({"Authorization": f"Bearer {token}"})
        return session
    pytest.skip("Nurse authentication failed")


@pytest.fixture(scope="class")
def doctor_session():
    """Get authenticated doctor session"""
    session = requests.Session()
    response = session.post(f"{BASE_URL}/api/auth/login", json={
        "email": DOCTOR_EMAIL,
        "password": DOCTOR_PASSWORD
    })
    if response.status_code == 200:
        token = response.json().get("access_token")
        session.headers.update({"Authorization": f"Bearer {token}"})
        # Get doctor ID
        me_response = session.get(f"{BASE_URL}/api/auth/me")
        if me_response.status_code == 200:
            session.doctor_id = me_response.json()["user"]["id"]
            session.doctor_name = me_response.json()["user"]["name"]
        return session
    pytest.skip("Doctor authentication failed")


class TestQueueStats:
    """Test queue statistics endpoint"""
    
    def test_nurse_queue_stats(self, nurse_session):
        """Nurse can view queue stats"""
        response = nurse_session.get(f"{BASE_URL}/api/queue/stats")
        assert response.status_code == 200
        data = response.json()
        # Verify expected stat fields
        assert "intake" in data
        assert "assigned" in data
        assert "in_consultation" in data
        assert "completed_today" in data
        assert "total_active" in data
        print(f"✓ Nurse queue stats: intake={data['intake']}, assigned={data['assigned']}, in_consultation={data['in_consultation']}")
    
    def test_doctor_queue_stats(self, doctor_session):
        """Doctor can view queue stats with personal queue count"""
        response = doctor_session.get(f"{BASE_URL}/api/queue/stats")
        assert response.status_code == 200
        data = response.json()
        # Doctor should see my_queue and my_in_consultation
        assert "my_queue" in data
        assert "my_in_consultation" in data
        print(f"✓ Doctor queue stats: my_queue={data['my_queue']}, my_in_consultation={data['my_in_consultation']}")


class TestQueueManagement:
    """Test queue CRUD operations"""
    
    def test_list_patients(self, nurse_session):
        """Nurse can list patients for intake"""
        response = nurse_session.get(f"{BASE_URL}/api/patients")
        assert response.status_code == 200
        data = response.json()
        assert "patients" in data
        print(f"✓ Listed {len(data['patients'])} patients")
        return data["patients"]
    
    def test_list_doctors(self, nurse_session):
        """Nurse can list doctors for assignment"""
        response = nurse_session.get(f"{BASE_URL}/api/doctors")
        assert response.status_code == 200
        data = response.json()
        assert "doctors" in data
        print(f"✓ Listed {len(data['doctors'])} doctors")
        return data["doctors"]
    
    def test_create_queue_entry(self, nurse_session):
        """Nurse can create a queue entry (patient intake)"""
        # First get a patient
        patients_response = nurse_session.get(f"{BASE_URL}/api/patients")
        patients = patients_response.json().get("patients", [])
        if not patients:
            pytest.skip("No patients available for testing")
        
        patient = patients[0]
        
        payload = {
            "patient_id": patient["id"],
            "patient_name": patient["name"],
            "chief_complaint": "TEST_Headache and dizziness for 2 days",
            "priority": "normal",
            "vitals": {
                "blood_pressure": "120/80",
                "heart_rate": 72,
                "temperature": 98.6,
                "oxygen_saturation": 98
            },
            "allergies": ["TEST_Aspirin"],
            "medical_history": ["TEST_Migraine"],
            "current_medications": ["TEST_Ibuprofen 400mg"]
        }
        
        response = nurse_session.post(f"{BASE_URL}/api/queue", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "queue_entry" in data
        assert data["queue_entry"]["status"] == "intake"
        assert data["queue_entry"]["patient_name"] == patient["name"]
        print(f"✓ Created queue entry: {data['queue_entry']['id']}")
        return data["queue_entry"]
    
    def test_list_queue_entries(self, nurse_session):
        """Nurse can list all queue entries"""
        response = nurse_session.get(f"{BASE_URL}/api/queue?limit=100")
        assert response.status_code == 200
        data = response.json()
        assert "queue_entries" in data
        print(f"✓ Listed {len(data['queue_entries'])} queue entries")
        return data["queue_entries"]
    
    def test_assign_doctor_to_queue_entry(self, nurse_session):
        """Nurse can assign a doctor to a queue entry"""
        # Get doctors
        doctors_response = nurse_session.get(f"{BASE_URL}/api/doctors")
        doctors = doctors_response.json().get("doctors", [])
        if not doctors:
            pytest.skip("No doctors available")
        
        doctor = doctors[0]
        
        # Get queue entries in intake status
        queue_response = nurse_session.get(f"{BASE_URL}/api/queue?status=intake")
        entries = queue_response.json().get("queue_entries", [])
        if not entries:
            pytest.skip("No intake queue entries available")
        
        entry = entries[0]
        
        # Assign doctor
        update_payload = {
            "status": "assigned",
            "assigned_doctor_id": doctor["id"],
            "assigned_doctor_name": doctor["name"]
        }
        
        response = nurse_session.put(f"{BASE_URL}/api/queue/{entry['id']}", json=update_payload)
        assert response.status_code == 200
        data = response.json()
        assert data["queue_entry"]["status"] == "assigned"
        assert data["queue_entry"]["assigned_doctor_id"] == doctor["id"]
        print(f"✓ Assigned {entry['patient_name']} to {doctor['name']}")
        return data["queue_entry"]


class TestDoctorQueue:
    """Test doctor's patient queue"""
    
    def test_doctor_sees_only_assigned_patients(self, doctor_session):
        """Doctor only sees patients assigned to them"""
        response = doctor_session.get(f"{BASE_URL}/api/queue?status=assigned")
        assert response.status_code == 200
        data = response.json()
        
        # All entries should be assigned to this doctor
        for entry in data.get("queue_entries", []):
            assert entry.get("assigned_doctor_id") == doctor_session.doctor_id
        
        print(f"✓ Doctor sees {len(data['queue_entries'])} assigned patients")
        return data["queue_entries"]


class TestConsultations:
    """Test consultation workflow"""
    
    def test_doctor_starts_consultation(self, doctor_session):
        """Doctor can start a consultation from queue"""
        # Get assigned queue entries
        queue_response = doctor_session.get(f"{BASE_URL}/api/queue?status=assigned")
        entries = queue_response.json().get("queue_entries", [])
        if not entries:
            pytest.skip("No assigned queue entries for doctor")
        
        entry = entries[0]
        
        # Start consultation
        payload = {
            "queue_entry_id": entry["id"],
            "patient_id": entry["patient_id"],
            "patient_name": entry["patient_name"]
        }
        
        response = doctor_session.post(f"{BASE_URL}/api/consultations", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "consultation" in data
        assert data["consultation"]["status"] == "in_progress"
        assert data["consultation"]["doctor_id"] == doctor_session.doctor_id
        print(f"✓ Started consultation: {data['consultation']['id']}")
        return data["consultation"]
    
    def test_get_consultation(self, doctor_session):
        """Doctor can view consultation details"""
        # Get consultations
        list_response = doctor_session.get(f"{BASE_URL}/api/consultations?limit=1")
        consultations = list_response.json().get("consultations", [])
        if not consultations:
            pytest.skip("No consultations available")
        
        consultation_id = consultations[0]["id"]
        
        response = doctor_session.get(f"{BASE_URL}/api/consultations/{consultation_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == consultation_id
        print(f"✓ Retrieved consultation: {consultation_id}")
        return data
    
    def test_update_consultation_progress(self, doctor_session):
        """Doctor can save consultation progress"""
        # Get in-progress consultation
        list_response = doctor_session.get(f"{BASE_URL}/api/consultations?status=in_progress")
        consultations = list_response.json().get("consultations", [])
        if not consultations:
            pytest.skip("No in-progress consultations")
        
        consultation_id = consultations[0]["id"]
        
        update_payload = {
            "symptoms": "TEST_Patient reports persistent headache, mild dizziness",
            "clinical_notes": "TEST_Alert and oriented, no focal deficits",
            "findings": "TEST_Vital signs stable, neurological exam normal",
            "diagnosis": "TEST_Tension-type headache (G44.2)",
            "treatment_plan": "TEST_Rest, hydration, OTC pain relief",
            "prescription": [
                {
                    "name": "TEST_Acetaminophen",
                    "dosage": "500mg",
                    "frequency": "Every 6 hours as needed",
                    "duration": "5 days",
                    "instructions": "Take with food"
                }
            ]
        }
        
        response = doctor_session.put(f"{BASE_URL}/api/consultations/{consultation_id}", json=update_payload)
        assert response.status_code == 200
        data = response.json()
        assert data["consultation"]["symptoms"] == update_payload["symptoms"]
        assert data["consultation"]["diagnosis"] == update_payload["diagnosis"]
        assert len(data["consultation"]["prescription"]) == 1
        print(f"✓ Updated consultation progress")
        return data["consultation"]
    
    def test_complete_consultation(self, doctor_session):
        """Doctor can complete a consultation"""
        # Get in-progress consultation
        list_response = doctor_session.get(f"{BASE_URL}/api/consultations?status=in_progress")
        consultations = list_response.json().get("consultations", [])
        if not consultations:
            pytest.skip("No in-progress consultations")
        
        consultation_id = consultations[0]["id"]
        
        # Complete with summary
        update_payload = {
            "summary": "TEST_Patient presented with tension headache. Prescribed acetaminophen. Follow up in 1 week if symptoms persist.",
            "status": "completed"
        }
        
        response = doctor_session.put(f"{BASE_URL}/api/consultations/{consultation_id}", json=update_payload)
        assert response.status_code == 200
        data = response.json()
        assert data["consultation"]["status"] == "completed"
        assert "completed_at" in data["consultation"]
        print(f"✓ Completed consultation: {consultation_id}")
        return data["consultation"]
    
    def test_list_consultation_records(self, doctor_session):
        """Doctor can view consultation history"""
        response = doctor_session.get(f"{BASE_URL}/api/consultations?limit=50")
        assert response.status_code == 200
        data = response.json()
        assert "consultations" in data
        print(f"✓ Listed {len(data['consultations'])} consultation records")


class TestRoleBasedAccess:
    """Test role-based permissions"""
    
    def test_nurse_cannot_modify_consultation(self, nurse_session, doctor_session):
        """Nurse cannot update consultations (403)"""
        # Get a consultation
        list_response = doctor_session.get(f"{BASE_URL}/api/consultations?limit=1")
        consultations = list_response.json().get("consultations", [])
        if not consultations:
            pytest.skip("No consultations available")
        
        consultation_id = consultations[0]["id"]
        
        # Nurse tries to update
        update_payload = {
            "diagnosis": "NURSE_SHOULD_NOT_BE_ABLE_TO_SET_THIS"
        }
        
        response = nurse_session.put(f"{BASE_URL}/api/consultations/{consultation_id}", json=update_payload)
        assert response.status_code == 403
        print(f"✓ Nurse correctly blocked from modifying consultation (403)")
    
    def test_nurse_cannot_create_consultation(self, nurse_session):
        """Nurse cannot create consultations (403)"""
        payload = {
            "queue_entry_id": "test-id",
            "patient_id": "test-patient",
            "patient_name": "Test Patient"
        }
        
        response = nurse_session.post(f"{BASE_URL}/api/consultations", json=payload)
        assert response.status_code == 403
        print(f"✓ Nurse correctly blocked from creating consultation (403)")
    
    def test_nurse_cannot_set_in_consultation_status(self, nurse_session):
        """Nurse cannot set queue status to in_consultation"""
        # Get a queue entry
        queue_response = nurse_session.get(f"{BASE_URL}/api/queue?limit=1")
        entries = queue_response.json().get("queue_entries", [])
        if not entries:
            pytest.skip("No queue entries available")
        
        entry_id = entries[0]["id"]
        
        # Nurse tries to set in_consultation status
        update_payload = {"status": "in_consultation"}
        
        response = nurse_session.put(f"{BASE_URL}/api/queue/{entry_id}", json=update_payload)
        assert response.status_code == 403
        print(f"✓ Nurse correctly blocked from setting in_consultation status (403)")


class TestPatientFolder:
    """Test patient folder aggregation"""
    
    def test_get_patient_folder(self, nurse_session):
        """Get aggregated patient folder data"""
        # Get a patient
        patients_response = nurse_session.get(f"{BASE_URL}/api/patients")
        patients = patients_response.json().get("patients", [])
        if not patients:
            pytest.skip("No patients available")
        
        patient_id = patients[0]["id"]
        
        response = nurse_session.get(f"{BASE_URL}/api/patients/{patient_id}/folder")
        assert response.status_code == 200
        data = response.json()
        
        # Verify folder structure
        assert "patient" in data
        assert "vitals" in data
        assert "consultations" in data
        assert "documents" in data
        assert "queue_history" in data
        
        print(f"✓ Patient folder retrieved: {data['patient']['name']}")
        print(f"  - Vitals: {len(data['vitals'])}")
        print(f"  - Consultations: {len(data['consultations'])}")
        print(f"  - Documents: {len(data['documents'])}")
        print(f"  - Queue history: {len(data['queue_history'])}")


class TestVitalsRecording:
    """Test vitals recording by nurse"""
    
    def test_nurse_can_record_vitals(self, nurse_session):
        """Nurse can record patient vitals"""
        # Get a patient
        patients_response = nurse_session.get(f"{BASE_URL}/api/patients")
        patients = patients_response.json().get("patients", [])
        if not patients:
            pytest.skip("No patients available")
        
        patient = patients[0]
        
        payload = {
            "patient_id": patient["id"],
            "blood_pressure": "118/76",
            "heart_rate": 68,
            "temperature": 98.4,
            "weight": 70.5,
            "height": 175,
            "oxygen_saturation": 99,
            "notes": "TEST_Routine vitals check"
        }
        
        response = nurse_session.post(f"{BASE_URL}/api/vitals", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "vital" in data
        assert data["vital"]["patient_id"] == patient["id"]
        print(f"✓ Recorded vitals for {patient['name']}")


class TestCleanup:
    """Cleanup test data"""
    
    def test_cleanup_test_queue_entries(self, nurse_session):
        """Remove TEST_ prefixed queue entries"""
        response = nurse_session.get(f"{BASE_URL}/api/queue?limit=100")
        entries = response.json().get("queue_entries", [])
        
        deleted = 0
        for entry in entries:
            if "TEST_" in entry.get("chief_complaint", ""):
                del_response = nurse_session.delete(f"{BASE_URL}/api/queue/{entry['id']}")
                if del_response.status_code == 200:
                    deleted += 1
        
        print(f"✓ Cleaned up {deleted} test queue entries")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
