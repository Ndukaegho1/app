from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, File, UploadFile, Query, Response, Header
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import secrets
import random
import string
import requests

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get("JWT_SECRET", secrets.token_hex(32))
JWT_ALGORITHM = "HS256"
FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:3000")

# Object Storage Configuration
STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY")
APP_NAME = "lumina-os"
storage_key = None

# Create the main app
app = FastAPI(title="Lumina OS API", description="Healthcare SaaS Platform API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== HELPER FUNCTIONS ====================

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

def get_jwt_secret() -> str:
    return JWT_SECRET

def create_access_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=60),
        "type": "access"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "refresh"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def generate_otp() -> str:
    return ''.join(random.choices(string.digits, k=6))

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["id"] = str(user["_id"])
        del user["_id"]
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def require_role(*roles):
    async def role_checker(request: Request):
        user = await get_current_user(request)
        if user.get("role") not in roles:
            raise HTTPException(status_code=403, detail="Insufficient permissions")
        return user
    return role_checker

# Object Storage Functions
def init_storage():
    global storage_key
    if storage_key:
        return storage_key
    if not EMERGENT_KEY:
        logger.warning("EMERGENT_LLM_KEY not set, storage disabled")
        return None
    try:
        resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
        resp.raise_for_status()
        storage_key = resp.json()["storage_key"]
        logger.info("Object storage initialized successfully")
        return storage_key
    except Exception as e:
        logger.error(f"Storage init failed: {e}")
        return None

def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    if not key:
        raise HTTPException(status_code=500, detail="Storage not available")
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str) -> tuple:
    key = init_storage()
    if not key:
        raise HTTPException(status_code=500, detail="Storage not available")
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key}, timeout=60
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

# ==================== PYDANTIC MODELS ====================

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "patient"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class OTPVerify(BaseModel):
    email: EmailStr
    otp: str

class PasswordReset(BaseModel):
    email: EmailStr

class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    specialization: Optional[str] = None
    department: Optional[str] = None
    profile_image: Optional[str] = None

class PatientCreate(BaseModel):
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    date_of_birth: Optional[str] = None
    gender: Optional[str] = None
    blood_type: Optional[str] = None
    address: Optional[str] = None
    emergency_contact: Optional[str] = None
    medical_history: Optional[List[str]] = []
    allergies: Optional[List[str]] = []

class AppointmentCreate(BaseModel):
    patient_id: str
    doctor_id: str
    date: str
    time: str
    type: str  # in-person, telemedicine
    reason: Optional[str] = None
    notes: Optional[str] = None

class AppointmentUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None
    diagnosis: Optional[str] = None

class PrescriptionCreate(BaseModel):
    patient_id: str
    appointment_id: Optional[str] = None
    medications: List[Dict[str, Any]]
    diagnosis: str
    instructions: Optional[str] = None

class LabTestCreate(BaseModel):
    patient_id: str
    appointment_id: Optional[str] = None
    test_type: str
    test_name: str
    instructions: Optional[str] = None

class LabResultCreate(BaseModel):
    lab_test_id: str
    results: Dict[str, Any]
    notes: Optional[str] = None

class VitalCreate(BaseModel):
    patient_id: str
    blood_pressure: Optional[str] = None
    heart_rate: Optional[int] = None
    temperature: Optional[float] = None
    weight: Optional[float] = None
    height: Optional[float] = None
    oxygen_saturation: Optional[int] = None
    notes: Optional[str] = None

class BillingCreate(BaseModel):
    patient_id: str
    appointment_id: Optional[str] = None
    items: List[Dict[str, Any]]
    total_amount: float
    discount: Optional[float] = 0
    notes: Optional[str] = None

class ContactMessage(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str

class DocumentCreate(BaseModel):
    name: str
    folder_id: Optional[str] = None
    classification: Optional[str] = None
    linked_patient_id: Optional[str] = None
    linked_staff_id: Optional[str] = None
    tags: Optional[List[str]] = []

class FolderCreate(BaseModel):
    name: str
    parent_id: Optional[str] = None
    description: Optional[str] = None

class AvailabilityCreate(BaseModel):
    day_of_week: int  # 0=Monday, 6=Sunday
    start_time: str  # HH:MM
    end_time: str

class BlogPostCreate(BaseModel):
    title: str
    content: str
    category: str
    excerpt: Optional[str] = None
    cover_image: Optional[str] = None
    tags: Optional[List[str]] = []

# ==================== QUEUE & CONSULTATION MODELS ====================

class QueueEntryCreate(BaseModel):
    patient_id: str
    patient_name: str
    chief_complaint: str
    priority: str = "normal"
    vitals: Optional[Dict[str, Any]] = None
    allergies: Optional[List[str]] = []
    medical_history: Optional[List[str]] = []
    current_medications: Optional[List[str]] = []
    notes: Optional[str] = None

class QueueEntryUpdate(BaseModel):
    status: Optional[str] = None
    assigned_doctor_id: Optional[str] = None
    assigned_doctor_name: Optional[str] = None
    vitals: Optional[Dict[str, Any]] = None
    priority: Optional[str] = None
    notes: Optional[str] = None
    chief_complaint: Optional[str] = None
    allergies: Optional[List[str]] = None
    medical_history: Optional[List[str]] = None
    current_medications: Optional[List[str]] = None

class ConsultationCreate(BaseModel):
    queue_entry_id: str
    patient_id: str
    patient_name: str

class ConsultationUpdate(BaseModel):
    symptoms: Optional[str] = None
    clinical_notes: Optional[str] = None
    findings: Optional[str] = None
    diagnosis: Optional[str] = None
    treatment_plan: Optional[str] = None
    prescription: Optional[List[Dict[str, Any]]] = None
    summary: Optional[str] = None
    status: Optional[str] = None

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/register")
async def register(response: Response, user_data: UserRegister):
    email = user_data.email.lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    otp = generate_otp()
    otp_expires = datetime.now(timezone.utc) + timedelta(minutes=10)
    
    user_doc = {
        "email": email,
        "password_hash": hash_password(user_data.password),
        "name": user_data.name,
        "role": user_data.role if user_data.role in ["doctor", "nurse", "admin", "patient"] else "patient",
        "is_verified": False,
        "otp": otp,
        "otp_expires": otp_expires.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "onboarding_completed": False
    }
    
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    
    # Log OTP for testing
    logger.info(f"OTP for {email}: {otp}")
    
    return {
        "message": "Registration successful. Please verify your email with the OTP sent.",
        "user_id": user_id,
        "email": email,
        "otp_for_testing": otp  # Remove in production
    }

@api_router.post("/auth/verify-otp")
async def verify_otp(response: Response, data: OTPVerify):
    email = data.email.lower()
    user = await db.users.find_one({"email": email})
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.get("is_verified"):
        raise HTTPException(status_code=400, detail="Email already verified")
    
    if user.get("otp") != data.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    otp_expires = datetime.fromisoformat(user.get("otp_expires", "2000-01-01T00:00:00"))
    if datetime.now(timezone.utc) > otp_expires.replace(tzinfo=timezone.utc):
        raise HTTPException(status_code=400, detail="OTP expired")
    
    await db.users.update_one(
        {"email": email},
        {"$set": {"is_verified": True}, "$unset": {"otp": "", "otp_expires": ""}}
    )
    
    user_id = str(user["_id"])
    access_token = create_access_token(user_id, email, user.get("role", "patient"))
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {
        "message": "Email verified successfully",
        "user": {
            "id": user_id,
            "email": email,
            "name": user.get("name"),
            "role": user.get("role"),
            "onboarding_completed": user.get("onboarding_completed", False)
        },
        "access_token": access_token
    }

@api_router.post("/auth/resend-otp")
async def resend_otp(data: PasswordReset):
    email = data.email.lower()
    user = await db.users.find_one({"email": email})
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.get("is_verified"):
        raise HTTPException(status_code=400, detail="Email already verified")
    
    otp = generate_otp()
    otp_expires = datetime.now(timezone.utc) + timedelta(minutes=10)
    
    await db.users.update_one(
        {"email": email},
        {"$set": {"otp": otp, "otp_expires": otp_expires.isoformat()}}
    )
    
    logger.info(f"New OTP for {email}: {otp}")
    
    return {"message": "OTP resent successfully", "otp_for_testing": otp}

@api_router.post("/auth/login")
async def login(response: Response, credentials: UserLogin):
    email = credentials.email.lower()
    
    # Check brute force
    identifier = f"login:{email}"
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    if attempt and attempt.get("count", 0) >= 5:
        lockout_time = datetime.fromisoformat(attempt.get("locked_until", "2000-01-01T00:00:00"))
        if datetime.now(timezone.utc) < lockout_time.replace(tzinfo=timezone.utc):
            raise HTTPException(status_code=429, detail="Too many failed attempts. Try again later.")
        else:
            await db.login_attempts.delete_one({"identifier": identifier})
    
    user = await db.users.find_one({"email": email})
    if not user:
        await increment_login_attempts(identifier)
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user.get("password_hash", "")):
        await increment_login_attempts(identifier)
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not user.get("is_verified"):
        raise HTTPException(status_code=403, detail="Please verify your email first")
    
    # Clear failed attempts
    await db.login_attempts.delete_one({"identifier": identifier})
    
    user_id = str(user["_id"])
    access_token = create_access_token(user_id, email, user.get("role", "patient"))
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {
        "user": {
            "id": user_id,
            "email": email,
            "name": user.get("name"),
            "role": user.get("role"),
            "onboarding_completed": user.get("onboarding_completed", False),
            "profile_image": user.get("profile_image")
        },
        "access_token": access_token
    }

async def increment_login_attempts(identifier: str):
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    if attempt:
        new_count = attempt.get("count", 0) + 1
        update = {"$set": {"count": new_count}}
        if new_count >= 5:
            update["$set"]["locked_until"] = (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()
        await db.login_attempts.update_one({"identifier": identifier}, update)
    else:
        await db.login_attempts.insert_one({
            "identifier": identifier,
            "count": 1,
            "created_at": datetime.now(timezone.utc).isoformat()
        })

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"message": "Logged out successfully"}

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {"user": user}

@api_router.post("/auth/forgot-password")
async def forgot_password(data: PasswordReset):
    email = data.email.lower()
    user = await db.users.find_one({"email": email})
    
    if not user:
        return {"message": "If email exists, a reset link has been sent"}
    
    token = secrets.token_urlsafe(32)
    expires = datetime.now(timezone.utc) + timedelta(hours=1)
    
    await db.password_reset_tokens.insert_one({
        "email": email,
        "token": token,
        "expires_at": expires,
        "used": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    reset_link = f"{FRONTEND_URL}/reset-password?token={token}"
    logger.info(f"Password reset link for {email}: {reset_link}")
    
    return {"message": "If email exists, a reset link has been sent", "reset_link_for_testing": reset_link}

@api_router.post("/auth/reset-password")
async def reset_password(data: PasswordResetConfirm):
    token_doc = await db.password_reset_tokens.find_one({"token": data.token, "used": False})
    
    if not token_doc:
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    
    expires = token_doc.get("expires_at")
    if isinstance(expires, str):
        expires = datetime.fromisoformat(expires)
    if datetime.now(timezone.utc) > expires.replace(tzinfo=timezone.utc):
        raise HTTPException(status_code=400, detail="Token expired")
    
    await db.users.update_one(
        {"email": token_doc["email"]},
        {"$set": {"password_hash": hash_password(data.new_password)}}
    )
    
    await db.password_reset_tokens.update_one({"token": data.token}, {"$set": {"used": True}})
    
    return {"message": "Password reset successfully"}

@api_router.post("/auth/refresh")
async def refresh_token(request: Request, response: Response):
    refresh = request.cookies.get("refresh_token")
    if not refresh:
        raise HTTPException(status_code=401, detail="Refresh token missing")
    
    try:
        payload = jwt.decode(refresh, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        user_id = str(user["_id"])
        access_token = create_access_token(user_id, user["email"], user.get("role", "patient"))
        
        response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
        
        return {"access_token": access_token}
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

@api_router.put("/auth/complete-onboarding")
async def complete_onboarding(update: UserUpdate, user: dict = Depends(get_current_user)):
    update_doc = {k: v for k, v in update.model_dump().items() if v is not None}
    update_doc["onboarding_completed"] = True
    
    await db.users.update_one({"_id": ObjectId(user["id"])}, {"$set": update_doc})
    
    return {"message": "Onboarding completed"}

# ==================== USER MANAGEMENT ====================

@api_router.get("/users")
async def list_users(
    role: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    user: dict = Depends(require_role("admin"))
):
    query = {}
    if role:
        query["role"] = role
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}}
        ]
    
    cursor = db.users.find(query, {"password_hash": 0, "_id": 0}).skip(skip).limit(limit)
    users = []
    async for u in cursor:
        if "_id" not in u and "id" not in u:
            continue
        users.append(u)
    
    # Get users with proper ID
    cursor = db.users.find(query, {"password_hash": 0}).skip(skip).limit(limit)
    users = []
    async for u in cursor:
        u["id"] = str(u["_id"])
        del u["_id"]
        users.append(u)
    
    total = await db.users.count_documents(query)
    
    return {"users": users, "total": total}

@api_router.get("/users/{user_id}")
async def get_user(user_id: str, current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"_id": ObjectId(user_id)}, {"password_hash": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user["id"] = str(user["_id"])
    del user["_id"]
    return user

@api_router.put("/users/{user_id}")
async def update_user(user_id: str, update: UserUpdate, current_user: dict = Depends(get_current_user)):
    # Only admin or self can update
    if current_user["role"] != "admin" and current_user["id"] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    update_doc = {k: v for k, v in update.model_dump().items() if v is not None}
    if not update_doc:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    await db.users.update_one({"_id": ObjectId(user_id)}, {"$set": update_doc})
    return {"message": "User updated"}

@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, user: dict = Depends(require_role("admin"))):
    result = await db.users.delete_one({"_id": ObjectId(user_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User deleted"}

@api_router.get("/doctors")
async def list_doctors(
    search: Optional[str] = None,
    specialization: Optional[str] = None,
    skip: int = 0,
    limit: int = 50
):
    query = {"role": "doctor"}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"specialization": {"$regex": search, "$options": "i"}}
        ]
    if specialization:
        query["specialization"] = specialization
    
    cursor = db.users.find(query, {"password_hash": 0}).skip(skip).limit(limit)
    doctors = []
    async for d in cursor:
        d["id"] = str(d["_id"])
        del d["_id"]
        doctors.append(d)
    
    return {"doctors": doctors}

@api_router.get("/nurses")
async def list_nurses(skip: int = 0, limit: int = 50, user: dict = Depends(get_current_user)):
    cursor = db.users.find({"role": "nurse"}, {"password_hash": 0}).skip(skip).limit(limit)
    nurses = []
    async for n in cursor:
        n["id"] = str(n["_id"])
        del n["_id"]
        nurses.append(n)
    return {"nurses": nurses}

# ==================== PATIENT MANAGEMENT ====================

@api_router.post("/patients")
async def create_patient(patient: PatientCreate, user: dict = Depends(require_role("admin", "doctor", "nurse"))):
    patient_doc = patient.model_dump()
    patient_doc["id"] = str(uuid.uuid4())
    patient_doc["created_at"] = datetime.now(timezone.utc).isoformat()
    patient_doc["created_by"] = user["id"]
    
    await db.patients.insert_one({**patient_doc})
    return {"patient": patient_doc}

@api_router.get("/patients")
async def list_patients(
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    user: dict = Depends(get_current_user)
):
    query = {}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
            {"phone": {"$regex": search, "$options": "i"}}
        ]
    
    # Doctors see only their assigned patients
    if user["role"] == "doctor":
        appointments = await db.appointments.distinct("patient_id", {"doctor_id": user["id"]})
        query["id"] = {"$in": appointments}
    
    cursor = db.patients.find(query, {"_id": 0}).skip(skip).limit(limit)
    patients = await cursor.to_list(limit)
    total = await db.patients.count_documents(query)
    
    return {"patients": patients, "total": total}

@api_router.get("/patients/{patient_id}")
async def get_patient(patient_id: str, user: dict = Depends(get_current_user)):
    patient = await db.patients.find_one({"id": patient_id}, {"_id": 0})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient

@api_router.put("/patients/{patient_id}")
async def update_patient(patient_id: str, update: Dict[str, Any], user: dict = Depends(require_role("admin", "doctor", "nurse"))):
    update["updated_at"] = datetime.now(timezone.utc).isoformat()
    update["updated_by"] = user["id"]
    
    result = await db.patients.update_one({"id": patient_id}, {"$set": update})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Patient not found")
    return {"message": "Patient updated"}

@api_router.get("/patients/{patient_id}/medical-records")
async def get_patient_medical_records(patient_id: str, user: dict = Depends(get_current_user)):
    records = {
        "patient_id": patient_id,
        "vitals": await db.vitals.find({"patient_id": patient_id}, {"_id": 0}).sort("created_at", -1).to_list(50),
        "prescriptions": await db.prescriptions.find({"patient_id": patient_id}, {"_id": 0}).sort("created_at", -1).to_list(50),
        "lab_tests": await db.lab_tests.find({"patient_id": patient_id}, {"_id": 0}).sort("created_at", -1).to_list(50),
        "appointments": await db.appointments.find({"patient_id": patient_id}, {"_id": 0}).sort("date", -1).to_list(50),
        "documents": await db.documents.find({"linked_patient_id": patient_id, "is_deleted": False}, {"_id": 0}).to_list(50)
    }
    return records

# ==================== APPOINTMENTS ====================

@api_router.post("/appointments")
async def create_appointment(appointment: AppointmentCreate, user: dict = Depends(get_current_user)):
    appt_doc = appointment.model_dump()
    appt_doc["id"] = str(uuid.uuid4())
    appt_doc["status"] = "scheduled"
    appt_doc["created_at"] = datetime.now(timezone.utc).isoformat()
    appt_doc["created_by"] = user["id"]
    
    await db.appointments.insert_one({**appt_doc})
    return {"appointment": appt_doc}

@api_router.get("/appointments")
async def list_appointments(
    status: Optional[str] = None,
    date: Optional[str] = None,
    patient_id: Optional[str] = None,
    doctor_id: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    user: dict = Depends(get_current_user)
):
    query = {}
    if status:
        query["status"] = status
    if date:
        query["date"] = date
    if patient_id:
        query["patient_id"] = patient_id
    if doctor_id:
        query["doctor_id"] = doctor_id
    
    # Role-based filtering
    if user["role"] == "doctor":
        query["doctor_id"] = user["id"]
    elif user["role"] == "patient":
        # Find patient record linked to user
        patient = await db.patients.find_one({"email": user["email"]})
        if patient:
            query["patient_id"] = patient["id"]
    
    cursor = db.appointments.find(query, {"_id": 0}).sort("date", -1).skip(skip).limit(limit)
    appointments = await cursor.to_list(limit)
    
    # Enrich with patient and doctor names
    for appt in appointments:
        patient = await db.patients.find_one({"id": appt.get("patient_id")}, {"_id": 0, "name": 1})
        doctor = await db.users.find_one({"_id": ObjectId(appt.get("doctor_id"))}, {"name": 1, "specialization": 1})
        appt["patient_name"] = patient.get("name") if patient else "Unknown"
        if doctor:
            appt["doctor_name"] = doctor.get("name")
            appt["doctor_specialization"] = doctor.get("specialization")
    
    total = await db.appointments.count_documents(query)
    return {"appointments": appointments, "total": total}

@api_router.get("/appointments/{appointment_id}")
async def get_appointment(appointment_id: str, user: dict = Depends(get_current_user)):
    appt = await db.appointments.find_one({"id": appointment_id}, {"_id": 0})
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    # Enrich
    patient = await db.patients.find_one({"id": appt.get("patient_id")}, {"_id": 0})
    appt["patient"] = patient
    
    return appt

@api_router.put("/appointments/{appointment_id}")
async def update_appointment(appointment_id: str, update: AppointmentUpdate, user: dict = Depends(get_current_user)):
    update_doc = {k: v for k, v in update.model_dump().items() if v is not None}
    update_doc["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.appointments.update_one({"id": appointment_id}, {"$set": update_doc})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Appointment updated"}

@api_router.delete("/appointments/{appointment_id}")
async def cancel_appointment(appointment_id: str, user: dict = Depends(get_current_user)):
    result = await db.appointments.update_one(
        {"id": appointment_id},
        {"$set": {"status": "cancelled", "cancelled_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Appointment cancelled"}

# ==================== TELEMEDICINE ====================

@api_router.post("/telemedicine/session")
async def create_telemedicine_session(appointment_id: str, user: dict = Depends(require_role("doctor"))):
    # Generate mock session for telemedicine
    session = {
        "id": str(uuid.uuid4()),
        "appointment_id": appointment_id,
        "channel_name": f"lumina-{appointment_id[:8]}",
        "token": secrets.token_urlsafe(32),  # Mock token
        "created_at": datetime.now(timezone.utc).isoformat(),
        "expires_at": (datetime.now(timezone.utc) + timedelta(hours=2)).isoformat(),
        "status": "active"
    }
    
    await db.telemedicine_sessions.insert_one({**session, "_id": ObjectId()})
    
    # Update appointment
    await db.appointments.update_one(
        {"id": appointment_id},
        {"$set": {"telemedicine_session_id": session["id"], "status": "in-progress"}}
    )
    
    return {"session": session}

@api_router.get("/telemedicine/session/{session_id}")
async def get_telemedicine_session(session_id: str, user: dict = Depends(get_current_user)):
    session = await db.telemedicine_sessions.find_one({"id": session_id}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session

@api_router.post("/telemedicine/session/{session_id}/end")
async def end_telemedicine_session(session_id: str, user: dict = Depends(require_role("doctor"))):
    await db.telemedicine_sessions.update_one(
        {"id": session_id},
        {"$set": {"status": "ended", "ended_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Session ended"}

# ==================== PRESCRIPTIONS ====================

@api_router.post("/prescriptions")
async def create_prescription(prescription: PrescriptionCreate, user: dict = Depends(require_role("doctor"))):
    presc_doc = prescription.model_dump()
    presc_doc["id"] = str(uuid.uuid4())
    presc_doc["doctor_id"] = user["id"]
    presc_doc["doctor_name"] = user.get("name")
    presc_doc["created_at"] = datetime.now(timezone.utc).isoformat()
    presc_doc["status"] = "active"
    
    await db.prescriptions.insert_one({**presc_doc})
    return {"prescription": presc_doc}

@api_router.get("/prescriptions")
async def list_prescriptions(
    patient_id: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    user: dict = Depends(get_current_user)
):
    query = {}
    if patient_id:
        query["patient_id"] = patient_id
    if user["role"] == "doctor":
        query["doctor_id"] = user["id"]
    
    cursor = db.prescriptions.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit)
    prescriptions = await cursor.to_list(limit)
    return {"prescriptions": prescriptions}

@api_router.get("/prescriptions/{prescription_id}")
async def get_prescription(prescription_id: str, user: dict = Depends(get_current_user)):
    presc = await db.prescriptions.find_one({"id": prescription_id}, {"_id": 0})
    if not presc:
        raise HTTPException(status_code=404, detail="Prescription not found")
    return presc

# ==================== LAB TESTS ====================

@api_router.post("/lab-tests")
async def create_lab_test(lab_test: LabTestCreate, user: dict = Depends(require_role("doctor"))):
    test_doc = lab_test.model_dump()
    test_doc["id"] = str(uuid.uuid4())
    test_doc["requested_by"] = user["id"]
    test_doc["requested_by_name"] = user.get("name")
    test_doc["created_at"] = datetime.now(timezone.utc).isoformat()
    test_doc["status"] = "pending"
    
    await db.lab_tests.insert_one({**test_doc})
    return {"lab_test": test_doc}

@api_router.get("/lab-tests")
async def list_lab_tests(
    patient_id: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    user: dict = Depends(get_current_user)
):
    query = {}
    if patient_id:
        query["patient_id"] = patient_id
    if status:
        query["status"] = status
    
    cursor = db.lab_tests.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit)
    tests = await cursor.to_list(limit)
    return {"lab_tests": tests}

@api_router.post("/lab-tests/{test_id}/results")
async def add_lab_results(test_id: str, result: LabResultCreate, user: dict = Depends(require_role("admin", "nurse"))):
    result_doc = {
        "results": result.results,
        "notes": result.notes,
        "recorded_by": user["id"],
        "recorded_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.lab_tests.update_one(
        {"id": test_id},
        {"$set": {"status": "completed", "result": result_doc}}
    )
    return {"message": "Results added"}

@api_router.get("/lab-tests/{test_id}")
async def get_lab_test(test_id: str, user: dict = Depends(get_current_user)):
    test = await db.lab_tests.find_one({"id": test_id}, {"_id": 0})
    if not test:
        raise HTTPException(status_code=404, detail="Lab test not found")
    return test

# ==================== VITALS ====================

@api_router.post("/vitals")
async def record_vitals(vital: VitalCreate, user: dict = Depends(require_role("doctor", "nurse"))):
    vital_doc = vital.model_dump()
    vital_doc["id"] = str(uuid.uuid4())
    vital_doc["recorded_by"] = user["id"]
    vital_doc["recorded_by_name"] = user.get("name")
    vital_doc["created_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.vitals.insert_one({**vital_doc})
    return {"vital": vital_doc}

@api_router.get("/vitals")
async def list_vitals(
    patient_id: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    user: dict = Depends(get_current_user)
):
    query = {}
    if patient_id:
        query["patient_id"] = patient_id
    
    cursor = db.vitals.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit)
    vitals = await cursor.to_list(limit)
    return {"vitals": vitals}

# ==================== BILLING ====================

@api_router.post("/billing")
async def create_bill(billing: BillingCreate, user: dict = Depends(require_role("admin"))):
    bill_doc = billing.model_dump()
    bill_doc["id"] = str(uuid.uuid4())
    bill_doc["invoice_number"] = f"INV-{datetime.now().strftime('%Y%m%d')}-{secrets.token_hex(3).upper()}"
    bill_doc["final_amount"] = bill_doc["total_amount"] - bill_doc.get("discount", 0)
    bill_doc["status"] = "pending"
    bill_doc["created_at"] = datetime.now(timezone.utc).isoformat()
    bill_doc["created_by"] = user["id"]
    
    await db.billing.insert_one({**bill_doc})
    return {"bill": bill_doc}

@api_router.get("/billing")
async def list_bills(
    patient_id: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    user: dict = Depends(require_role("admin"))
):
    query = {}
    if patient_id:
        query["patient_id"] = patient_id
    if status:
        query["status"] = status
    
    cursor = db.billing.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit)
    bills = await cursor.to_list(limit)
    
    # Enrich with patient names
    for bill in bills:
        patient = await db.patients.find_one({"id": bill.get("patient_id")}, {"_id": 0, "name": 1})
        bill["patient_name"] = patient.get("name") if patient else "Unknown"
    
    total = await db.billing.count_documents(query)
    return {"bills": bills, "total": total}

@api_router.put("/billing/{bill_id}/pay")
async def mark_bill_paid(bill_id: str, user: dict = Depends(require_role("admin"))):
    await db.billing.update_one(
        {"id": bill_id},
        {"$set": {"status": "paid", "paid_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Bill marked as paid"}

# ==================== DOCUMENTS ====================

@api_router.post("/folders")
async def create_folder(folder: FolderCreate, user: dict = Depends(get_current_user)):
    folder_doc = folder.model_dump()
    folder_doc["id"] = str(uuid.uuid4())
    folder_doc["created_at"] = datetime.now(timezone.utc).isoformat()
    folder_doc["created_by"] = user["id"]
    
    await db.folders.insert_one({**folder_doc})
    return {"folder": folder_doc}

@api_router.get("/folders")
async def list_folders(parent_id: Optional[str] = None, user: dict = Depends(get_current_user)):
    query = {"parent_id": parent_id}
    cursor = db.folders.find(query, {"_id": 0})
    folders = await cursor.to_list(100)
    return {"folders": folders}

@api_router.post("/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    name: Optional[str] = None,
    folder_id: Optional[str] = None,
    classification: Optional[str] = None,
    linked_patient_id: Optional[str] = None,
    linked_staff_id: Optional[str] = None,
    user: dict = Depends(get_current_user)
):
    ext = file.filename.split(".")[-1] if "." in file.filename else "bin"
    path = f"{APP_NAME}/documents/{user['id']}/{uuid.uuid4()}.{ext}"
    data = await file.read()
    
    result = put_object(path, data, file.content_type or "application/octet-stream")
    
    doc = {
        "id": str(uuid.uuid4()),
        "name": name or file.filename,
        "storage_path": result["path"],
        "original_filename": file.filename,
        "content_type": file.content_type,
        "size": result.get("size", len(data)),
        "folder_id": folder_id,
        "classification": classification,
        "linked_patient_id": linked_patient_id,
        "linked_staff_id": linked_staff_id,
        "version": 1,
        "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "created_by": user["id"],
        "activity": [{
            "action": "uploaded",
            "by": user["id"],
            "at": datetime.now(timezone.utc).isoformat()
        }]
    }
    
    await db.documents.insert_one({**doc})
    return {"document": doc}

@api_router.get("/documents")
async def list_documents(
    folder_id: Optional[str] = None,
    classification: Optional[str] = None,
    linked_patient_id: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    user: dict = Depends(get_current_user)
):
    query = {"is_deleted": False}
    if folder_id:
        query["folder_id"] = folder_id
    if classification:
        query["classification"] = classification
    if linked_patient_id:
        query["linked_patient_id"] = linked_patient_id
    if search:
        query["name"] = {"$regex": search, "$options": "i"}
    
    cursor = db.documents.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit)
    documents = await cursor.to_list(limit)
    total = await db.documents.count_documents(query)
    
    return {"documents": documents, "total": total}

@api_router.get("/documents/{document_id}")
async def get_document(document_id: str, user: dict = Depends(get_current_user)):
    doc = await db.documents.find_one({"id": document_id, "is_deleted": False}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc

@api_router.get("/documents/{document_id}/download")
async def download_document(document_id: str, user: dict = Depends(get_current_user)):
    doc = await db.documents.find_one({"id": document_id, "is_deleted": False})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    data, content_type = get_object(doc["storage_path"])
    
    # Log activity
    await db.documents.update_one(
        {"id": document_id},
        {"$push": {"activity": {"action": "downloaded", "by": user["id"], "at": datetime.now(timezone.utc).isoformat()}}}
    )
    
    return Response(
        content=data,
        media_type=doc.get("content_type", content_type),
        headers={"Content-Disposition": f"attachment; filename={doc.get('original_filename', 'document')}"}
    )

@api_router.delete("/documents/{document_id}")
async def delete_document(document_id: str, user: dict = Depends(get_current_user)):
    await db.documents.update_one(
        {"id": document_id},
        {
            "$set": {"is_deleted": True},
            "$push": {"activity": {"action": "deleted", "by": user["id"], "at": datetime.now(timezone.utc).isoformat()}}
        }
    )
    return {"message": "Document deleted"}

# ==================== AVAILABILITY ====================

@api_router.post("/availability")
async def set_availability(availability: AvailabilityCreate, user: dict = Depends(require_role("doctor"))):
    avail_doc = availability.model_dump()
    avail_doc["id"] = str(uuid.uuid4())
    avail_doc["doctor_id"] = user["id"]
    
    # Upsert - replace existing for same day
    await db.availability.update_one(
        {"doctor_id": user["id"], "day_of_week": availability.day_of_week},
        {"$set": avail_doc},
        upsert=True
    )
    return {"availability": avail_doc}

@api_router.get("/availability")
async def get_availability(doctor_id: Optional[str] = None, user: dict = Depends(get_current_user)):
    query = {}
    if doctor_id:
        query["doctor_id"] = doctor_id
    elif user["role"] == "doctor":
        query["doctor_id"] = user["id"]
    
    cursor = db.availability.find(query, {"_id": 0})
    availability = await cursor.to_list(7)
    return {"availability": availability}

@api_router.delete("/availability/{availability_id}")
async def delete_availability(availability_id: str, user: dict = Depends(require_role("doctor"))):
    await db.availability.delete_one({"id": availability_id, "doctor_id": user["id"]})
    return {"message": "Availability deleted"}

# ==================== BLOG/INSIGHTS ====================

@api_router.post("/blog/posts")
async def create_blog_post(post: BlogPostCreate, user: dict = Depends(require_role("admin"))):
    post_doc = post.model_dump()
    post_doc["id"] = str(uuid.uuid4())
    post_doc["slug"] = "-".join(post.title.lower().split()[:6])
    post_doc["author_id"] = user["id"]
    post_doc["author_name"] = user.get("name")
    post_doc["created_at"] = datetime.now(timezone.utc).isoformat()
    post_doc["published"] = True
    post_doc["views"] = 0
    
    await db.blog_posts.insert_one({**post_doc})
    return {"post": post_doc}

@api_router.get("/blog/posts")
async def list_blog_posts(
    category: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 20
):
    query = {"published": True}
    if category:
        query["category"] = category
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"content": {"$regex": search, "$options": "i"}}
        ]
    
    cursor = db.blog_posts.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit)
    posts = await cursor.to_list(limit)
    total = await db.blog_posts.count_documents(query)
    
    return {"posts": posts, "total": total}

@api_router.get("/blog/posts/{post_id}")
async def get_blog_post(post_id: str):
    post = await db.blog_posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # Increment views
    await db.blog_posts.update_one({"id": post_id}, {"$inc": {"views": 1}})
    
    return post

@api_router.get("/blog/categories")
async def get_blog_categories():
    categories = await db.blog_posts.distinct("category")
    return {"categories": categories}

# ==================== CONTACT ====================

@api_router.post("/contact")
async def submit_contact(message: ContactMessage):
    msg_doc = message.model_dump()
    msg_doc["id"] = str(uuid.uuid4())
    msg_doc["created_at"] = datetime.now(timezone.utc).isoformat()
    msg_doc["status"] = "new"
    
    await db.contact_messages.insert_one({**msg_doc})
    return {"message": "Message sent successfully", "id": msg_doc["id"]}

@api_router.get("/contact/messages")
async def list_contact_messages(user: dict = Depends(require_role("admin"))):
    cursor = db.contact_messages.find({}, {"_id": 0}).sort("created_at", -1)
    messages = await cursor.to_list(100)
    return {"messages": messages}

# ==================== ANALYTICS ====================

@api_router.get("/analytics/dashboard")
async def get_dashboard_analytics(user: dict = Depends(require_role("admin"))):
    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    
    stats = {
        "total_patients": await db.patients.count_documents({}),
        "total_doctors": await db.users.count_documents({"role": "doctor"}),
        "total_nurses": await db.users.count_documents({"role": "nurse"}),
        "total_appointments": await db.appointments.count_documents({}),
        "appointments_today": await db.appointments.count_documents({"date": now.strftime("%Y-%m-%d")}),
        "pending_lab_tests": await db.lab_tests.count_documents({"status": "pending"}),
        "total_revenue": 0,
        "pending_bills": await db.billing.count_documents({"status": "pending"})
    }
    
    # Calculate revenue
    bills = await db.billing.find({"status": "paid"}, {"final_amount": 1}).to_list(1000)
    stats["total_revenue"] = sum(b.get("final_amount", 0) for b in bills)
    
    # Appointments by status
    appt_pipeline = [
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ]
    appt_stats = await db.appointments.aggregate(appt_pipeline).to_list(10)
    stats["appointments_by_status"] = {s["_id"]: s["count"] for s in appt_stats}
    
    return stats

@api_router.get("/analytics/appointments")
async def get_appointments_analytics(user: dict = Depends(require_role("admin", "doctor"))):
    pipeline = [
        {"$group": {
            "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": {"$dateFromString": {"dateString": "$date"}}}},
            "count": {"$sum": 1}
        }},
        {"$sort": {"_id": 1}},
        {"$limit": 30}
    ]
    
    try:
        data = await db.appointments.aggregate(pipeline).to_list(30)
    except:
        data = []
    
    return {"data": data}

# ==================== QUEUE MANAGEMENT ====================

@api_router.post("/queue")
async def create_queue_entry(entry: QueueEntryCreate, user: dict = Depends(require_role("nurse", "admin"))):
    entry_doc = entry.model_dump()
    entry_doc["id"] = str(uuid.uuid4())
    entry_doc["status"] = "intake"
    entry_doc["intake_nurse_id"] = user["id"]
    entry_doc["intake_nurse_name"] = user.get("name")
    entry_doc["created_at"] = datetime.now(timezone.utc).isoformat()
    entry_doc["updated_at"] = datetime.now(timezone.utc).isoformat()

    await db.queue_entries.insert_one({**entry_doc})
    return {"queue_entry": entry_doc}

@api_router.get("/queue")
async def list_queue_entries(
    status: Optional[str] = None,
    doctor_id: Optional[str] = None,
    priority: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    user: dict = Depends(get_current_user)
):
    query = {}
    if status:
        query["status"] = status
    if doctor_id:
        query["assigned_doctor_id"] = doctor_id
    if priority:
        query["priority"] = priority
    if user["role"] == "doctor":
        query["assigned_doctor_id"] = user["id"]
        query["status"] = {"$nin": ["completed"]} if not status else status

    cursor = db.queue_entries.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit)
    entries = await cursor.to_list(limit)
    total = await db.queue_entries.count_documents(query)

    return {"queue_entries": entries, "total": total}

@api_router.get("/queue/stats")
async def get_queue_stats(user: dict = Depends(get_current_user)):
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    stats = {
        "intake": await db.queue_entries.count_documents({"status": "intake"}),
        "assigned": await db.queue_entries.count_documents({"status": "assigned"}),
        "in_consultation": await db.queue_entries.count_documents({"status": "in_consultation"}),
        "completed_today": await db.queue_entries.count_documents({"status": "completed", "completed_at": {"$regex": f"^{today}"}}),
        "total_active": await db.queue_entries.count_documents({"status": {"$nin": ["completed"]}}),
    }
    if user["role"] == "doctor":
        stats["my_queue"] = await db.queue_entries.count_documents({"assigned_doctor_id": user["id"], "status": "assigned"})
        stats["my_in_consultation"] = await db.queue_entries.count_documents({"assigned_doctor_id": user["id"], "status": "in_consultation"})
    return stats

@api_router.get("/queue/{entry_id}")
async def get_queue_entry(entry_id: str, user: dict = Depends(get_current_user)):
    entry = await db.queue_entries.find_one({"id": entry_id}, {"_id": 0})
    if not entry:
        raise HTTPException(status_code=404, detail="Queue entry not found")
    return entry

@api_router.put("/queue/{entry_id}")
async def update_queue_entry(entry_id: str, update: QueueEntryUpdate, user: dict = Depends(get_current_user)):
    update_doc = {k: v for k, v in update.model_dump().items() if v is not None}
    update_doc["updated_at"] = datetime.now(timezone.utc).isoformat()

    if "status" in update_doc:
        if update_doc["status"] == "assigned":
            update_doc["assigned_at"] = datetime.now(timezone.utc).isoformat()
        elif update_doc["status"] == "in_consultation":
            update_doc["consultation_started_at"] = datetime.now(timezone.utc).isoformat()
        elif update_doc["status"] == "completed":
            update_doc["completed_at"] = datetime.now(timezone.utc).isoformat()

    if user["role"] == "nurse" and update_doc.get("status") in ("in_consultation", "completed"):
        raise HTTPException(status_code=403, detail="Nurses cannot set this status")

    result = await db.queue_entries.update_one({"id": entry_id}, {"$set": update_doc})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Queue entry not found")

    updated = await db.queue_entries.find_one({"id": entry_id}, {"_id": 0})
    return {"queue_entry": updated}

@api_router.delete("/queue/{entry_id}")
async def delete_queue_entry(entry_id: str, user: dict = Depends(require_role("nurse", "admin"))):
    result = await db.queue_entries.delete_one({"id": entry_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Queue entry not found")
    return {"message": "Queue entry removed"}

# ==================== CONSULTATIONS ====================

@api_router.post("/consultations")
async def create_consultation(consultation: ConsultationCreate, user: dict = Depends(require_role("doctor"))):
    cons_doc = consultation.model_dump()
    cons_doc["id"] = str(uuid.uuid4())
    cons_doc["doctor_id"] = user["id"]
    cons_doc["doctor_name"] = user.get("name")
    cons_doc["status"] = "in_progress"
    cons_doc["symptoms"] = ""
    cons_doc["clinical_notes"] = ""
    cons_doc["findings"] = ""
    cons_doc["diagnosis"] = ""
    cons_doc["treatment_plan"] = ""
    cons_doc["prescription"] = []
    cons_doc["summary"] = ""
    cons_doc["created_at"] = datetime.now(timezone.utc).isoformat()
    cons_doc["updated_at"] = datetime.now(timezone.utc).isoformat()

    await db.queue_entries.update_one(
        {"id": consultation.queue_entry_id},
        {"$set": {"status": "in_consultation", "consultation_started_at": datetime.now(timezone.utc).isoformat(), "updated_at": datetime.now(timezone.utc).isoformat()}}
    )

    await db.consultations.insert_one({**cons_doc})
    return {"consultation": cons_doc}

@api_router.get("/consultations")
async def list_consultations(
    patient_id: Optional[str] = None,
    doctor_id: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    user: dict = Depends(get_current_user)
):
    query = {}
    if patient_id:
        query["patient_id"] = patient_id
    if doctor_id:
        query["doctor_id"] = doctor_id
    if status:
        query["status"] = status
    if user["role"] == "doctor":
        query["doctor_id"] = user["id"]

    cursor = db.consultations.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit)
    consultations = await cursor.to_list(limit)
    total = await db.consultations.count_documents(query)

    return {"consultations": consultations, "total": total}

@api_router.get("/consultations/{consultation_id}")
async def get_consultation(consultation_id: str, user: dict = Depends(get_current_user)):
    cons = await db.consultations.find_one({"id": consultation_id}, {"_id": 0})
    if not cons:
        raise HTTPException(status_code=404, detail="Consultation not found")
    return cons

@api_router.put("/consultations/{consultation_id}")
async def update_consultation(consultation_id: str, update: ConsultationUpdate, user: dict = Depends(get_current_user)):
    if user["role"] == "nurse":
        raise HTTPException(status_code=403, detail="Nurses cannot modify consultations")

    update_doc = {k: v for k, v in update.model_dump().items() if v is not None}
    update_doc["updated_at"] = datetime.now(timezone.utc).isoformat()

    if update_doc.get("status") == "completed":
        update_doc["completed_at"] = datetime.now(timezone.utc).isoformat()
        cons = await db.consultations.find_one({"id": consultation_id})
        if cons:
            await db.queue_entries.update_one(
                {"id": cons.get("queue_entry_id")},
                {"$set": {"status": "completed", "completed_at": datetime.now(timezone.utc).isoformat(), "updated_at": datetime.now(timezone.utc).isoformat()}}
            )

    result = await db.consultations.update_one({"id": consultation_id}, {"$set": update_doc})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Consultation not found")

    updated = await db.consultations.find_one({"id": consultation_id}, {"_id": 0})
    return {"consultation": updated}

# ==================== PATIENT FOLDER ====================

@api_router.get("/patients/{patient_id}/folder")
async def get_patient_folder(patient_id: str, user: dict = Depends(get_current_user)):
    patient = await db.patients.find_one({"id": patient_id}, {"_id": 0})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    vitals = await db.vitals.find({"patient_id": patient_id}, {"_id": 0}).sort("created_at", -1).to_list(50)
    consultations = await db.consultations.find({"patient_id": patient_id}, {"_id": 0}).sort("created_at", -1).to_list(50)
    documents = await db.documents.find({"linked_patient_id": patient_id, "is_deleted": False}, {"_id": 0}).to_list(50)
    queue_history = await db.queue_entries.find({"patient_id": patient_id}, {"_id": 0}).sort("created_at", -1).to_list(50)

    return {
        "patient": patient,
        "vitals": vitals,
        "consultations": consultations,
        "documents": documents,
        "queue_history": queue_history
    }

# ==================== HEALTH CHECK ====================

@api_router.get("/")
async def root():
    return {"message": "Lumina OS API", "status": "healthy"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# ==================== STARTUP EVENTS ====================

@app.on_event("startup")
async def startup_event():
    # Initialize storage
    try:
        init_storage()
    except Exception as e:
        logger.warning(f"Storage initialization skipped: {e}")
    
    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.patients.create_index("id", unique=True)
    await db.appointments.create_index("id", unique=True)
    await db.login_attempts.create_index("identifier")
    await db.password_reset_tokens.create_index("expires_at", expireAfterSeconds=0)
    await db.queue_entries.create_index("id", unique=True)
    await db.queue_entries.create_index("status")
    await db.queue_entries.create_index("assigned_doctor_id")
    await db.consultations.create_index("id", unique=True)
    await db.consultations.create_index("patient_id")
    
    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@lumina.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin@123")
    
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": "System Admin",
            "role": "admin",
            "is_verified": True,
            "onboarding_completed": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        logger.info(f"Admin user created: {admin_email}")
    
    # Seed demo data
    await seed_demo_data()
    
    # Write test credentials
    Path("/app/memory").mkdir(exist_ok=True)
    with open("/app/memory/test_credentials.md", "w") as f:
        f.write(f"""# Test Credentials

## Admin
- Email: {admin_email}
- Password: {admin_password}
- Role: admin

## Demo Doctor
- Email: doctor@lumina.com
- Password: Doctor@123
- Role: doctor

## Demo Nurse
- Email: nurse@lumina.com
- Password: Nurse@123
- Role: nurse

## Auth Endpoints
- POST /api/auth/register
- POST /api/auth/verify-otp
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me
- POST /api/auth/forgot-password
- POST /api/auth/reset-password
""")
    
    logger.info("Startup complete")

async def seed_demo_data():
    # Seed demo doctor
    doctor_email = "doctor@lumina.com"
    existing_doctor = await db.users.find_one({"email": doctor_email})
    if not existing_doctor:
        result = await db.users.insert_one({
            "email": doctor_email,
            "password_hash": hash_password("Doctor@123"),
            "name": "Dr. Sarah Chen",
            "role": "doctor",
            "specialization": "Cardiology",
            "department": "Cardiology",
            "phone": "+1-555-0101",
            "is_verified": True,
            "onboarding_completed": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        doctor_id = str(result.inserted_id)
        logger.info(f"Demo doctor created: {doctor_email}")
    else:
        doctor_id = str(existing_doctor["_id"])
    
    # Seed demo nurse
    nurse_email = "nurse@lumina.com"
    existing_nurse = await db.users.find_one({"email": nurse_email})
    if not existing_nurse:
        result_nurse = await db.users.insert_one({
            "email": nurse_email,
            "password_hash": hash_password("Nurse@123"),
            "name": "Emily Johnson",
            "role": "nurse",
            "department": "General Ward",
            "phone": "+1-555-0102",
            "is_verified": True,
            "onboarding_completed": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        nurse_id = str(result_nurse.inserted_id)
        logger.info(f"Demo nurse created: {nurse_email}")
    else:
        nurse_id = str(existing_nurse["_id"])
    
    # Seed demo patients
    patients = [
        {"id": "patient-001", "name": "John Williams", "email": "john.w@email.com", "phone": "+1-555-1001", "date_of_birth": "1985-03-15", "gender": "male", "blood_type": "A+"},
        {"id": "patient-002", "name": "Maria Garcia", "email": "maria.g@email.com", "phone": "+1-555-1002", "date_of_birth": "1990-07-22", "gender": "female", "blood_type": "O+"},
        {"id": "patient-003", "name": "David Lee", "email": "david.l@email.com", "phone": "+1-555-1003", "date_of_birth": "1978-11-08", "gender": "male", "blood_type": "B-"},
    ]
    
    for patient in patients:
        existing = await db.patients.find_one({"id": patient["id"]})
        if not existing:
            patient["created_at"] = datetime.now(timezone.utc).isoformat()
            patient["medical_history"] = []
            patient["allergies"] = []
            await db.patients.insert_one(patient)
    
    # Seed appointments
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    tomorrow = (datetime.now(timezone.utc) + timedelta(days=1)).strftime("%Y-%m-%d")
    
    appointments = [
        {"id": "appt-001", "patient_id": "patient-001", "doctor_id": doctor_id, "date": today, "time": "09:00", "type": "in-person", "status": "scheduled", "reason": "Regular checkup"},
        {"id": "appt-002", "patient_id": "patient-002", "doctor_id": doctor_id, "date": today, "time": "10:30", "type": "telemedicine", "status": "scheduled", "reason": "Follow-up consultation"},
        {"id": "appt-003", "patient_id": "patient-003", "doctor_id": doctor_id, "date": tomorrow, "time": "14:00", "type": "in-person", "status": "scheduled", "reason": "Lab results review"},
    ]
    
    for appt in appointments:
        existing = await db.appointments.find_one({"id": appt["id"]})
        if not existing:
            appt["created_at"] = datetime.now(timezone.utc).isoformat()
            await db.appointments.insert_one(appt)

    # Seed queue entries
    now_iso = datetime.now(timezone.utc).isoformat()
    queue_entries = [
        {
            "id": "queue-001",
            "patient_id": "patient-001",
            "patient_name": "John Williams",
            "chief_complaint": "Persistent chest pain and shortness of breath for 3 days",
            "priority": "urgent",
            "status": "assigned",
            "assigned_doctor_id": doctor_id,
            "assigned_doctor_name": "Dr. Sarah Chen",
            "intake_nurse_id": nurse_id,
            "intake_nurse_name": "Emily Johnson",
            "vitals": {"blood_pressure": "140/90", "heart_rate": 88, "temperature": 98.8, "weight": 82.5, "height": 175, "oxygen_saturation": 96, "respiratory_rate": 18},
            "allergies": ["Penicillin", "Latex"],
            "medical_history": ["Hypertension", "Type 2 Diabetes"],
            "current_medications": ["Metformin 500mg", "Lisinopril 10mg"],
            "notes": "Patient reports pain worsening with exertion",
            "created_at": now_iso, "updated_at": now_iso, "assigned_at": now_iso
        },
        {
            "id": "queue-002",
            "patient_id": "patient-002",
            "patient_name": "Maria Garcia",
            "chief_complaint": "Recurring migraine with visual aura",
            "priority": "normal",
            "status": "assigned",
            "assigned_doctor_id": doctor_id,
            "assigned_doctor_name": "Dr. Sarah Chen",
            "intake_nurse_id": nurse_id,
            "intake_nurse_name": "Emily Johnson",
            "vitals": {"blood_pressure": "118/76", "heart_rate": 72, "temperature": 98.4, "weight": 63.0, "height": 162, "oxygen_saturation": 99, "respiratory_rate": 16},
            "allergies": ["Sulfa drugs"],
            "medical_history": ["Migraine disorder"],
            "current_medications": ["Sumatriptan 50mg PRN"],
            "notes": "Episodes occurring 3-4 times per week",
            "created_at": now_iso, "updated_at": now_iso, "assigned_at": now_iso
        },
        {
            "id": "queue-003",
            "patient_id": "patient-003",
            "patient_name": "David Lee",
            "chief_complaint": "Follow-up for post-surgical wound check",
            "priority": "normal",
            "status": "intake",
            "intake_nurse_id": nurse_id,
            "intake_nurse_name": "Emily Johnson",
            "vitals": {"blood_pressure": "122/78", "heart_rate": 68, "temperature": 98.2, "weight": 78.0, "height": 180, "oxygen_saturation": 98, "respiratory_rate": 15},
            "allergies": [],
            "medical_history": ["Appendectomy (2025)"],
            "current_medications": ["Ibuprofen 400mg PRN"],
            "notes": "Surgical wound healing well, no signs of infection",
            "created_at": now_iso, "updated_at": now_iso
        },
    ]

    for qe in queue_entries:
        existing = await db.queue_entries.find_one({"id": qe["id"]})
        if not existing:
            await db.queue_entries.insert_one(qe)

    # Seed a completed consultation
    existing_cons = await db.consultations.find_one({"id": "cons-001"})
    if not existing_cons:
        await db.consultations.insert_one({
            "id": "cons-001",
            "queue_entry_id": "queue-prev-001",
            "patient_id": "patient-001",
            "patient_name": "John Williams",
            "doctor_id": doctor_id,
            "doctor_name": "Dr. Sarah Chen",
            "status": "completed",
            "symptoms": "Patient presented with elevated blood pressure readings over 2 weeks. Reports occasional headaches and dizziness.",
            "clinical_notes": "BP consistently above 140/90 across multiple readings. No signs of end-organ damage.",
            "findings": "Stage 1 hypertension confirmed. Fundoscopic exam normal. No peripheral edema.",
            "diagnosis": "Essential Hypertension (I10)",
            "treatment_plan": "Initiate lifestyle modifications. Start ACE inhibitor therapy. Follow-up in 4 weeks.",
            "prescription": [
                {"name": "Lisinopril", "dosage": "10mg", "frequency": "Once daily", "duration": "30 days", "instructions": "Take in the morning with water"},
                {"name": "Hydrochlorothiazide", "dosage": "12.5mg", "frequency": "Once daily", "duration": "30 days", "instructions": "Take with food"}
            ],
            "summary": "New diagnosis of essential hypertension. Started on ACE inhibitor plus low-dose diuretic. Advised DASH diet and regular exercise. Return in 4 weeks for BP check.",
            "created_at": (datetime.now(timezone.utc) - timedelta(days=3)).isoformat(),
            "updated_at": (datetime.now(timezone.utc) - timedelta(days=3)).isoformat(),
            "completed_at": (datetime.now(timezone.utc) - timedelta(days=3)).isoformat()
        })
    
    # Seed blog posts
    posts = [
        {
            "id": "post-001",
            "title": "The Future of Telemedicine in Rural Healthcare",
            "slug": "future-telemedicine-rural-healthcare",
            "content": """Telemedicine has revolutionized healthcare delivery, particularly in rural areas where access to specialists was once limited. This article explores how digital health solutions are bridging the gap between urban medical centers and remote communities.

## Key Benefits

1. **Increased Access**: Patients no longer need to travel hours for consultations
2. **Cost Savings**: Reduced transportation and time off work
3. **Better Outcomes**: Earlier intervention through easier access

## Implementation Challenges

While the benefits are clear, implementing telemedicine in rural areas comes with unique challenges including internet connectivity, digital literacy, and regulatory compliance.

The integration of AI-powered diagnostic tools with telemedicine platforms promises even greater improvements in rural healthcare delivery.""",
            "excerpt": "How digital health solutions are transforming healthcare access in remote communities.",
            "category": "Telemedicine",
            "tags": ["telemedicine", "rural health", "digital health"],
            "cover_image": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800",
            "author_name": "Dr. Sarah Chen",
            "published": True,
            "views": 245
        },
        {
            "id": "post-002",
            "title": "AI in Healthcare: Transforming Diagnosis and Treatment",
            "slug": "ai-healthcare-diagnosis-treatment",
            "content": """Artificial intelligence is rapidly transforming the healthcare landscape, from improving diagnostic accuracy to personalizing treatment plans.

## Current Applications

- **Medical Imaging**: AI algorithms can detect abnormalities in X-rays, MRIs, and CT scans with remarkable accuracy
- **Predictive Analytics**: Machine learning models help identify at-risk patients before conditions worsen
- **Drug Discovery**: AI accelerates the identification of potential therapeutic compounds

## The Human Element

Despite these advances, the human element remains crucial. AI serves as a powerful tool that augments, rather than replaces, clinical expertise.""",
            "excerpt": "Exploring how artificial intelligence is revolutionizing medical diagnosis and patient care.",
            "category": "AI in Healthcare",
            "tags": ["AI", "machine learning", "diagnostics"],
            "cover_image": "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800",
            "author_name": "Dr. Michael Roberts",
            "published": True,
            "views": 189
        },
        {
            "id": "post-003",
            "title": "Implementing Electronic Health Records: Best Practices",
            "slug": "implementing-ehr-best-practices",
            "content": """Electronic Health Records (EHR) systems are fundamental to modern healthcare operations. This guide covers best practices for successful EHR implementation.

## Planning Phase

1. Assess current workflows and pain points
2. Define clear objectives and success metrics
3. Engage stakeholders from all departments

## Implementation Strategies

- **Phased Rollout**: Implement in stages to manage change effectively
- **Training**: Invest heavily in staff training before go-live
- **Support**: Maintain robust support systems during transition

## Common Pitfalls

Avoid rushing implementation, underestimating training needs, and neglecting workflow optimization.""",
            "excerpt": "A comprehensive guide to successfully implementing EHR systems in healthcare facilities.",
            "category": "Healthcare Technology",
            "tags": ["EHR", "health IT", "implementation"],
            "cover_image": "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800",
            "author_name": "Jennifer Walsh",
            "published": True,
            "views": 312
        }
    ]
    
    for post in posts:
        existing = await db.blog_posts.find_one({"id": post["id"]})
        if not existing:
            post["created_at"] = datetime.now(timezone.utc).isoformat()
            await db.blog_posts.insert_one(post)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

# Include the router
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_URL", "http://localhost:3000"), "https://clinic-hub-162.preview.emergentagent.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
