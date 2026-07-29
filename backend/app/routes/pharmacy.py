from fastapi import APIRouter, Depends, Query, status
from typing import Optional
from app.schemas.pharmacy import PharmacyCreate, PharmacyUpdate, PharmacyResponse, PharmacyListResponse
from app.services.pharmacy_service import PharmacyService
from app.utils.dependencies import get_current_active_user, require_roles

router = APIRouter(prefix="/api/pharmacy", tags=["Pharmacy & Inventory"])

@router.get("", response_model=PharmacyListResponse, dependencies=[Depends(get_current_active_user)])
async def get_inventory(
    search: Optional[str] = Query(""),
    category: Optional[str] = Query(""),
    status: Optional[str] = Query(""),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1)
):
    return await PharmacyService.get_inventory(search=search, category=category, status=status, page=page, limit=limit)

@router.post("", response_model=PharmacyResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_roles(["Admin", "Pharmacist"]))])
async def create_item(data: PharmacyCreate):
    return await PharmacyService.create_item(data)

@router.put("/{item_id}", response_model=PharmacyResponse, dependencies=[Depends(require_roles(["Admin", "Pharmacist"]))])
async def update_item(item_id: str, data: PharmacyUpdate):
    return await PharmacyService.update_item(item_id, data)

@router.delete("/{item_id}", dependencies=[Depends(require_roles(["Admin", "Pharmacist"]))])
async def delete_item(item_id: str):
    return await PharmacyService.delete_item(item_id)
