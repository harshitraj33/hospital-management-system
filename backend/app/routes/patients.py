from fastapi import APIRouter, Depends, Query, status
from typing import Optional
from app.schemas.patient import PatientCreate, PatientUpdate, PatientResponse, PatientListResponse
from app.services.patient_service import PatientService
from app.utils.dependencies import get_current_active_user, require_roles

router = APIRouter(prefix="/api/patients", tags=["Patients Management"])

@router.get("", response_model=PatientListResponse, dependencies=[Depends(get_current_active_user)])
async def get_patients(
    search: Optional[str] = Query(""),
    gender: Optional[str] = Query(""),
    status: Optional[str] = Query(""),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1)
):
    return await PatientService.get_patients(search=search, gender=gender, status=status, page=page, limit=limit)

@router.get("/{patient_id}", response_model=PatientResponse, dependencies=[Depends(get_current_active_user)])
async def get_patient(patient_id: str):
    return await PatientService.get_patient(patient_id)

@router.post("", response_model=PatientResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_roles(["Admin", "Doctor", "Pharmacist"]))])
async def create_patient(data: PatientCreate):
    return await PatientService.create_patient(data)

@router.put("/{patient_id}", response_model=PatientResponse, dependencies=[Depends(require_roles(["Admin", "Doctor"]))])
async def update_patient(patient_id: str, data: PatientUpdate):
    return await PatientService.update_patient(patient_id, data)

@router.delete("/{patient_id}", dependencies=[Depends(require_roles(["Admin"]))])
async def delete_patient(patient_id: str):
    return await PatientService.delete_patient(patient_id)
