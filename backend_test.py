#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Lumina OS Healthcare Platform
Tests authentication, user management, patient management, appointments, and other core features.
"""

import requests
import sys
import json
from datetime import datetime, timedelta
import time

class LuminaAPITester:
    def __init__(self, base_url="https://clinic-hub-162.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.session = requests.Session()
        self.admin_session = requests.Session()
        self.doctor_session = requests.Session()
        self.nurse_session = requests.Session()
        self.admin_token = None
        self.doctor_token = None
        self.nurse_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
            self.failed_tests.append(f"{name}: {details}")

    def make_request(self, method, endpoint, data=None, token=None, expected_status=200, use_session=None):
        """Make HTTP request with proper headers and cookies"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        # Use specific session if provided, otherwise use default session
        session = use_session if use_session else self.session
        
        if token:
            headers['Authorization'] = f'Bearer {token}'

        try:
            if method == 'GET':
                response = session.get(url, headers=headers)
            elif method == 'POST':
                response = session.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = session.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = session.delete(url, headers=headers)
            else:
                return False, f"Unsupported method: {method}"

            success = response.status_code == expected_status
            return success, response.json() if success else f"Status: {response.status_code}, Response: {response.text[:200]}"

        except Exception as e:
            return False, f"Request failed: {str(e)}"

    def test_health_check(self):
        """Test basic health endpoints"""
        print("\n🔍 Testing Health Check Endpoints...")
        
        # Test root endpoint
        success, response = self.make_request('GET', '')
        self.log_test("Root endpoint", success, response if not success else "")
        
        # Test health endpoint
        success, response = self.make_request('GET', 'health')
        self.log_test("Health check endpoint", success, response if not success else "")

    def test_authentication(self):
        """Test authentication flow"""
        print("\n🔍 Testing Authentication...")
        
        # Test login with admin credentials
        login_data = {
            "email": "admin@lumina.com",
            "password": "Admin@123"
        }
        success, response = self.make_request('POST', 'auth/login', login_data, use_session=self.admin_session)
        if success and 'access_token' in response:
            self.admin_token = response['access_token']
            self.log_test("Admin login", True)
        else:
            self.log_test("Admin login", False, response)

        # Test login with doctor credentials
        login_data = {
            "email": "doctor@lumina.com",
            "password": "Doctor@123"
        }
        success, response = self.make_request('POST', 'auth/login', login_data, use_session=self.doctor_session)
        if success and 'access_token' in response:
            self.doctor_token = response['access_token']
            self.log_test("Doctor login", True)
        else:
            self.log_test("Doctor login", False, response)

        # Test login with nurse credentials
        login_data = {
            "email": "nurse@lumina.com",
            "password": "Nurse@123"
        }
        success, response = self.make_request('POST', 'auth/login', login_data, use_session=self.nurse_session)
        if success and 'access_token' in response:
            self.nurse_token = response['access_token']
            self.log_test("Nurse login", True)
        else:
            self.log_test("Nurse login", False, response)

        # Test invalid login
        invalid_login = {
            "email": "invalid@test.com",
            "password": "wrongpassword"
        }
        success, response = self.make_request('POST', 'auth/login', invalid_login, expected_status=401)
        self.log_test("Invalid login rejection", success, response if not success else "")

        # Test /auth/me endpoint with admin session
        if self.admin_token:
            success, response = self.make_request('GET', 'auth/me', use_session=self.admin_session)
            self.log_test("Get current user (admin)", success, response if not success else "")

    def test_user_registration(self):
        """Test user registration and OTP verification"""
        print("\n🔍 Testing User Registration...")
        
        # Test user registration
        timestamp = int(time.time())
        register_data = {
            "email": f"test_user_{timestamp}@test.com",
            "password": "TestPass123!",
            "name": "Test User",
            "role": "patient"
        }
        
        success, response = self.make_request('POST', 'auth/register', register_data)
        if success and 'otp_for_testing' in response:
            otp = response['otp_for_testing']
            email = response['email']
            self.log_test("User registration", True)
            
            # Test OTP verification
            otp_data = {
                "email": email,
                "otp": otp
            }
            success, response = self.make_request('POST', 'auth/verify-otp', otp_data)
            self.log_test("OTP verification", success, response if not success else "")
        else:
            self.log_test("User registration", False, response)

    def test_user_management(self):
        """Test user management endpoints"""
        print("\n🔍 Testing User Management...")
        
        if not self.admin_token:
            print("⚠️ Skipping user management tests - no admin token")
            return

        # Test list users
        success, response = self.make_request('GET', 'users', use_session=self.admin_session)
        self.log_test("List users", success, response if not success else "")

        # Test list doctors
        success, response = self.make_request('GET', 'doctors')
        self.log_test("List doctors", success, response if not success else "")

        # Test list nurses
        success, response = self.make_request('GET', 'nurses', use_session=self.admin_session)
        self.log_test("List nurses", success, response if not success else "")

    def test_patient_management(self):
        """Test patient management endpoints"""
        print("\n🔍 Testing Patient Management...")
        
        if not self.admin_token:
            print("⚠️ Skipping patient management tests - no admin token")
            return

        # Test list patients
        success, response = self.make_request('GET', 'patients', use_session=self.admin_session)
        self.log_test("List patients", success, response if not success else "")

        # Test create patient
        patient_data = {
            "name": "Test Patient",
            "email": "testpatient@test.com",
            "phone": "+1-555-0123",
            "date_of_birth": "1990-01-01",
            "gender": "male",
            "blood_type": "O+"
        }
        success, response = self.make_request('POST', 'patients', patient_data, use_session=self.admin_session)
        if success:
            patient_id = response['patient']['id']
            self.log_test("Create patient", True)
            
            # Test get patient
            success, response = self.make_request('GET', f'patients/{patient_id}', use_session=self.admin_session)
            self.log_test("Get patient by ID", success, response if not success else "")
        else:
            self.log_test("Create patient", False, response)

    def test_appointments(self):
        """Test appointment management"""
        print("\n🔍 Testing Appointment Management...")
        
        if not self.doctor_token:
            print("⚠️ Skipping appointment tests - no doctor token")
            return

        # Test list appointments
        success, response = self.make_request('GET', 'appointments', use_session=self.doctor_session)
        self.log_test("List appointments", success, response if not success else "")

        # Test appointments with date filter
        today = datetime.now().strftime('%Y-%m-%d')
        success, response = self.make_request('GET', f'appointments?date={today}', use_session=self.doctor_session)
        self.log_test("List appointments by date", success, response if not success else "")

    def test_telemedicine(self):
        """Test telemedicine endpoints"""
        print("\n🔍 Testing Telemedicine...")
        
        if not self.doctor_token:
            print("⚠️ Skipping telemedicine tests - no doctor token")
            return

        # Test create telemedicine session (mock)
        success, response = self.make_request('POST', 'telemedicine/session?appointment_id=test-appt-001', use_session=self.doctor_session)
        if success and 'session' in response:
            session_id = response['session']['id']
            self.log_test("Create telemedicine session", True)
            
            # Test get session
            success, response = self.make_request('GET', f'telemedicine/session/{session_id}', use_session=self.doctor_session)
            self.log_test("Get telemedicine session", success, response if not success else "")
            
            # Test end session
            success, response = self.make_request('POST', f'telemedicine/session/{session_id}/end', use_session=self.doctor_session)
            self.log_test("End telemedicine session", success, response if not success else "")
        else:
            self.log_test("Create telemedicine session", False, response)

    def test_prescriptions(self):
        """Test prescription management"""
        print("\n🔍 Testing Prescriptions...")
        
        if not self.doctor_token:
            print("⚠️ Skipping prescription tests - no doctor token")
            return

        # Test list prescriptions
        success, response = self.make_request('GET', 'prescriptions', use_session=self.doctor_session)
        self.log_test("List prescriptions", success, response if not success else "")

        # Test create prescription
        prescription_data = {
            "patient_id": "patient-001",
            "medications": [
                {
                    "name": "Amoxicillin",
                    "dosage": "500mg",
                    "frequency": "3 times daily",
                    "duration": "7 days"
                }
            ],
            "diagnosis": "Bacterial infection",
            "instructions": "Take with food"
        }
        success, response = self.make_request('POST', 'prescriptions', prescription_data, use_session=self.doctor_session)
        self.log_test("Create prescription", success, response if not success else "")

    def test_lab_tests(self):
        """Test lab test management"""
        print("\n🔍 Testing Lab Tests...")
        
        if not self.doctor_token:
            print("⚠️ Skipping lab test tests - no doctor token")
            return

        # Test list lab tests
        success, response = self.make_request('GET', 'lab-tests', use_session=self.doctor_session)
        self.log_test("List lab tests", success, response if not success else "")

        # Test create lab test
        lab_test_data = {
            "patient_id": "patient-001",
            "test_type": "Blood Test",
            "test_name": "Complete Blood Count",
            "instructions": "Fasting required"
        }
        success, response = self.make_request('POST', 'lab-tests', lab_test_data, use_session=self.doctor_session)
        self.log_test("Create lab test", success, response if not success else "")

    def test_vitals(self):
        """Test vitals recording"""
        print("\n🔍 Testing Vitals Recording...")
        
        if not self.nurse_token:
            print("⚠️ Skipping vitals tests - no nurse token")
            return

        # Test list vitals
        success, response = self.make_request('GET', 'vitals', use_session=self.nurse_session)
        self.log_test("List vitals", success, response if not success else "")

        # Test record vitals
        vitals_data = {
            "patient_id": "patient-001",
            "blood_pressure": "120/80",
            "heart_rate": 72,
            "temperature": 98.6,
            "weight": 70.5,
            "height": 175,
            "oxygen_saturation": 98,
            "notes": "Patient feeling well"
        }
        success, response = self.make_request('POST', 'vitals', vitals_data, use_session=self.nurse_session)
        self.log_test("Record vitals", success, response if not success else "")

    def test_billing(self):
        """Test billing management"""
        print("\n🔍 Testing Billing...")
        
        if not self.admin_token:
            print("⚠️ Skipping billing tests - no admin token")
            return

        # Test list bills
        success, response = self.make_request('GET', 'billing', use_session=self.admin_session)
        self.log_test("List bills", success, response if not success else "")

        # Test create bill
        bill_data = {
            "patient_id": "patient-001",
            "items": [
                {
                    "description": "Consultation",
                    "amount": 150.00,
                    "quantity": 1
                }
            ],
            "total_amount": 150.00,
            "discount": 0,
            "notes": "Regular consultation"
        }
        success, response = self.make_request('POST', 'billing', bill_data, use_session=self.admin_session)
        self.log_test("Create bill", success, response if not success else "")

    def test_documents(self):
        """Test document management"""
        print("\n🔍 Testing Document Management...")
        
        if not self.admin_token:
            print("⚠️ Skipping document tests - no admin token")
            return

        # Test list documents
        success, response = self.make_request('GET', 'documents', use_session=self.admin_session)
        self.log_test("List documents", success, response if not success else "")

        # Test list folders
        success, response = self.make_request('GET', 'folders', use_session=self.admin_session)
        self.log_test("List folders", success, response if not success else "")

    def test_analytics(self):
        """Test analytics endpoints"""
        print("\n🔍 Testing Analytics...")
        
        if not self.admin_token:
            print("⚠️ Skipping analytics tests - no admin token")
            return

        # Test dashboard analytics
        success, response = self.make_request('GET', 'analytics/dashboard', use_session=self.admin_session)
        self.log_test("Dashboard analytics", success, response if not success else "")

        # Test appointments analytics
        success, response = self.make_request('GET', 'analytics/appointments', use_session=self.admin_session)
        self.log_test("Appointments analytics", success, response if not success else "")

    def test_blog_posts(self):
        """Test blog/insights endpoints"""
        print("\n🔍 Testing Blog Posts...")
        
        # Test list blog posts (public)
        success, response = self.make_request('GET', 'blog/posts')
        self.log_test("List blog posts", success, response if not success else "")

        # Test blog categories
        success, response = self.make_request('GET', 'blog/categories')
        self.log_test("Get blog categories", success, response if not success else "")

    def test_contact(self):
        """Test contact form"""
        print("\n🔍 Testing Contact Form...")
        
        # Test submit contact message
        contact_data = {
            "name": "Test User",
            "email": "test@example.com",
            "subject": "Test Message",
            "message": "This is a test message from the API testing suite."
        }
        success, response = self.make_request('POST', 'contact', contact_data)
        self.log_test("Submit contact message", success, response if not success else "")

    def test_logout(self):
        """Test logout functionality"""
        print("\n🔍 Testing Logout...")
        
        # Test logout
        success, response = self.make_request('POST', 'auth/logout')
        self.log_test("Logout", success, response if not success else "")

    def run_all_tests(self):
        """Run all test suites"""
        print("🚀 Starting Lumina OS Backend API Tests")
        print("=" * 50)
        
        # Run test suites in order
        self.test_health_check()
        self.test_authentication()
        self.test_user_registration()
        self.test_user_management()
        self.test_patient_management()
        self.test_appointments()
        self.test_telemedicine()
        self.test_prescriptions()
        self.test_lab_tests()
        self.test_vitals()
        self.test_billing()
        self.test_documents()
        self.test_analytics()
        self.test_blog_posts()
        self.test_contact()
        self.test_logout()
        
        # Print summary
        print("\n" + "=" * 50)
        print("📊 TEST SUMMARY")
        print("=" * 50)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in self.failed_tests:
                print(f"  - {test}")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test runner"""
    tester = LuminaAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())