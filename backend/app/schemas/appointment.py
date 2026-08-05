from pydantic import BaseModel, Field
from typing import Optional, List

class AppointmentCreate(BaseModel):
    patient_id: Optional[str] = None   # Optional: omit for patient self-booking
    doctor_id: str
    appointment_date: str = Field(..., description="YYYY-MM-DD")
    appointment_time: str = Field(..., description="10:30 AM")
    reason: str
    status: str = Field("Scheduled", description="Scheduled, In-Progress, Completed, Cancelled")
    type: str = Field("Consultation", description="Consultation, Follow-up, Emergency, Routine Checkup")
    notes: Optional[str] = None

class AppointmentUpdate(BaseModel):
    patient_id: Optional[str] = None
    doctor_id: Optional[str] = None
    appointment_date: Optional[str] = None
    appointment_time: Optional[str] = None
    reason: Optional[str] = None
    status: Optional[str] = None
    type: Optional[str] = None
    notes: Optional[str] = None

class AppointmentResponse(BaseModel):
    id: str
    appointment_code: str
    patient_id: Optional[str] = None
    patient_name: Optional[str] = "Unknown Patient"
    doctor_id: str
    doctor_name: Optional[str] = "Unknown Doctor"
    department: Optional[str] = "General"
    appointment_date: str
    appointment_time: str
    reason: str
    status: str
    type: str
    notes: Optional[str] = None
    created_at: Optional[str] = None

class AppointmentListResponse(BaseModel):
    items: List[AppointmentResponse]
    total: int
    page: int
    limit: int
    pages: int
