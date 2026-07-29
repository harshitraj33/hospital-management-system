from fastapi import APIRouter, Depends, Query, Response, status
from typing import Optional
from app.schemas.billing import BillingCreate, BillingUpdate, BillingResponse, BillingListResponse
from app.services.billing_service import BillingService
from app.utils.dependencies import get_current_active_user, require_roles
from app.utils.pdf_generator import generate_invoice_pdf

router = APIRouter(prefix="/api/billing", tags=["Billing & Invoices"])

@router.get("", response_model=BillingListResponse, dependencies=[Depends(get_current_active_user)])
async def get_invoices(
    search: Optional[str] = Query(""),
    status: Optional[str] = Query(""),
    patient_id: Optional[str] = Query(""),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1)
):
    return await BillingService.get_invoices(search=search, status=status, patient_id=patient_id, page=page, limit=limit)

@router.get("/{invoice_id}", response_model=BillingResponse, dependencies=[Depends(get_current_active_user)])
async def get_invoice(invoice_id: str):
    return await BillingService.get_invoice(invoice_id)

@router.post("", response_model=BillingResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_roles(["Admin", "Doctor", "Pharmacist"]))])
async def create_invoice(data: BillingCreate):
    return await BillingService.create_invoice(data)

@router.put("/{invoice_id}", response_model=BillingResponse, dependencies=[Depends(require_roles(["Admin", "Doctor", "Pharmacist"]))])
async def update_invoice(invoice_id: str, data: BillingUpdate):
    return await BillingService.update_invoice(invoice_id, data)

@router.delete("/{invoice_id}", dependencies=[Depends(require_roles(["Admin"]))])
async def delete_invoice(invoice_id: str):
    return await BillingService.delete_invoice(invoice_id)

@router.get("/{invoice_id}/pdf", dependencies=[Depends(get_current_active_user)])
async def download_invoice_pdf(invoice_id: str):
    invoice = await BillingService.get_invoice(invoice_id)
    pdf_bytes = generate_invoice_pdf(invoice)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=invoice_{invoice.get('invoice_number', invoice_id)}.pdf"}
    )
