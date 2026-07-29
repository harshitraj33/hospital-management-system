from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List

class DoctorCreate(BaseModel):
    doctor_id: str = Field(..., description="Unique Doctor ID e.g. DOC-501")
    full_name: str = Field(..., min_length=2)
    email: EmailStr
    phone: str
    department: str = Field(..., description="Cardiology, Neurology, Pediatrics, Orthopedics, General Medicine, Dermatology, Oncology")
    specialization: str
    qualification: str
    experience_years: int = Field(..., ge=0)
    consultation_fee: float = Field(..., ge=0.0)
    available_days: List[str] = Field(default=["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"])
    shift_hours: str = Field("09:00 AM - 05:00 PM")
    status: str = Field("Active", description="Active, On Leave, Resigned")

class DoctorUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    department: Optional[str] = None
    specialization: Optional[str] = None
    qualification: Optional[str] = None
    experience_years: Optional[int] = None
    consultation_fee: Optional[float] = None
    available_days: Optional[List[str]] = None
    shift_hours: Optional[str] = None
    status: Optional[str] = None

class DoctorResponse(BaseModel):
    id: str
    doctor_id: str
    full_name: str
    email: str
    phone: str
    department: str
    specialization: str
    qualification: str
    experience_years: int
    consultation_fee: float
    available_days: List[str]
    shift_hours: str
    status: str
    created_at: Optional[str] = None

class DoctorListResponse(BaseModel):
    items: List[DoctorResponse]
    total: int
    page: int
    limit: int
    pages: int
