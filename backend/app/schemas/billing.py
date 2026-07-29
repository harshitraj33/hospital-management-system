from pydantic import BaseModel, Field
from typing import Optional, List

class BillItem(BaseModel):
    name: str
    quantity: int = 1
    unit_price: float
    total: float

class BillingCreate(BaseModel):
    invoice_number: str = Field(..., description="INV-2026-001")
    patient_id: str
    doctor_id: Optional[str] = None
    items: List[BillItem]
    total_amount: float = Field(..., ge=0.0)
    tax: float = Field(0.0, ge=0.0)
    grand_total: float = Field(..., ge=0.0)
    status: str = Field("Pending", description="Pending, Paid, Partial, Cancelled")
    payment_method: str = Field("Credit Card", description="Cash, Credit Card, Insurance, UPI, Bank Transfer")
    due_date: Optional[str] = None

class BillingUpdate(BaseModel):
    status: Optional[str] = None
    payment_method: Optional[str] = None
    items: Optional[List[BillItem]] = None
    total_amount: Optional[float] = None
    tax: Optional[float] = None
    grand_total: Optional[float] = None

class BillingResponse(BaseModel):
    id: str
    invoice_number: str
    patient_id: str
    patient_name: Optional[str] = "Unknown Patient"
    patient_mrn: Optional[str] = "N/A"
    doctor_id: Optional[str] = None
    doctor_name: Optional[str] = "N/A"
    items: List[BillItem]
    total_amount: float
    tax: float
    grand_total: float
    status: str
    payment_method: str
    due_date: Optional[str] = None
    created_at: Optional[str] = None

class BillingListResponse(BaseModel):
    items: List[BillingResponse]
    total: int
    page: int
    limit: int
    pages: int
