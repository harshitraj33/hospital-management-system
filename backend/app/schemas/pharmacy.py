from pydantic import BaseModel, Field
from typing import Optional, List

class PharmacyCreate(BaseModel):
    item_code: str = Field(..., description="MED-101")
    name: str = Field(..., min_length=2)
    category: str = Field(..., description="Antibiotic, Painkiller, Supplement, Cardiac, Vaccine, Antiviral")
    manufacturer: str
    stock_quantity: int = Field(..., ge=0)
    unit_price: float = Field(..., ge=0.0)
    expiry_date: str = Field(..., description="YYYY-MM-DD")
    batch_number: str
    dosage: Optional[str] = "500mg"
    status: str = Field("In Stock", description="In Stock, Low Stock, Out of Stock, Expired")

class PharmacyUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    manufacturer: Optional[str] = None
    stock_quantity: Optional[int] = None
    unit_price: Optional[float] = None
    expiry_date: Optional[str] = None
    batch_number: Optional[str] = None
    dosage: Optional[str] = None
    status: Optional[str] = None

class PharmacyResponse(BaseModel):
    id: str
    item_code: str
    name: str
    category: str
    manufacturer: str
    stock_quantity: int
    unit_price: float
    expiry_date: str
    batch_number: str
    dosage: Optional[str] = "500mg"
    status: str
    created_at: Optional[str] = None

class PharmacyListResponse(BaseModel):
    items: List[PharmacyResponse]
    total: int
    page: int
    limit: int
    pages: int
