from pydantic import BaseModel, Field
from typing import Optional, List

class PrescriptionItem(BaseModel):
    medicine_name: str
    dosage: str
    frequency: str
    duration: str

class MedicalReportCreate(BaseModel):
    report_code: str = Field(..., description="REP-801")
    patient_id: str
    doctor_id: str
    diagnosis: str
    symptoms: List[str]
    prescriptions: List[PrescriptionItem] = []
    lab_tests: Optional[List[str]] = []
    doctor_notes: Optional[str] = None
    follow_up_date: Optional[str] = None

class MedicalReportResponse(BaseModel):
    id: str
    report_code: str
    patient_id: str
    patient_name: Optional[str] = "Unknown Patient"
    patient_mrn: Optional[str] = "N/A"
    doctor_id: str
    doctor_name: Optional[str] = "Unknown Doctor"
    diagnosis: str
    symptoms: List[str]
    prescriptions: List[PrescriptionItem]
    lab_tests: Optional[List[str]] = []
    doctor_notes: Optional[str] = None
    follow_up_date: Optional[str] = None
    created_at: Optional[str] = None

class MedicalReportListResponse(BaseModel):
    items: List[MedicalReportResponse]
    total: int
    page: int
    limit: int
    pages: int
