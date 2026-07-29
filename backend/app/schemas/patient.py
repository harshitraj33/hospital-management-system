from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List

class PatientCreate(BaseModel):
    mrn: str = Field(..., description="Medical Record Number e.g. MRN-1002")
    full_name: str = Field(..., min_length=2)
    email: Optional[EmailStr] = None
    phone: str
    age: int = Field(..., ge=0, le=150)
    gender: str = Field(..., description="Male, Female, Other")
    blood_group: Optional[str] = "O+"
    address: Optional[str] = None
    emergency_contact: Optional[str] = None
    medical_history: Optional[List[str]] = []
    allergies: Optional[List[str]] = []
    status: str = Field("Active", description="Active, Admitted, Discharged, Inactive")

class PatientUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    address: Optional[str] = None
    emergency_contact: Optional[str] = None
    medical_history: Optional[List[str]] = None
    allergies: Optional[List[str]] = None
    status: Optional[str] = None

class PatientResponse(BaseModel):
    id: str
    mrn: str
    full_name: str
    email: Optional[str] = None
    phone: str
    age: int
    gender: str
    blood_group: Optional[str] = "O+"
    address: Optional[str] = None
    emergency_contact: Optional[str] = None
    medical_history: Optional[List[str]] = []
    allergies: Optional[List[str]] = []
    status: str = "Active"
    created_at: Optional[str] = None

class PatientListResponse(BaseModel):
    items: List[PatientResponse]
    total: int
    page: int
    limit: int
    pages: int
