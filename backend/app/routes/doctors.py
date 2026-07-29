from fastapi import APIRouter, Depends, Query, status
from typing import Optional
from app.schemas.doctor import DoctorCreate, DoctorUpdate, DoctorResponse, DoctorListResponse
from app.services.doctor_service import DoctorService
from app.utils.dependencies import get_current_active_user, require_roles

router = APIRouter(prefix="/api/doctors", tags=["Doctors Management"])

@router.get("", response_model=DoctorListResponse, dependencies=[Depends(get_current_active_user)])
async def get_doctors(
    search: Optional[str] = Query(""),
    department: Optional[str] = Query(""),
    status: Optional[str] = Query(""),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1)
):
    return await DoctorService.get_doctors(search=search, department=department, status=status, page=page, limit=limit)

@router.get("/{doctor_id}", response_model=DoctorResponse, dependencies=[Depends(get_current_active_user)])
async def get_doctor(doctor_id: str):
    return await DoctorService.get_doctor(doctor_id)

@router.post("", response_model=DoctorResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_roles(["Admin"]))])
async def create_doctor(data: DoctorCreate):
    return await DoctorService.create_doctor(data)

@router.put("/{doctor_id}", response_model=DoctorResponse, dependencies=[Depends(require_roles(["Admin", "Doctor"]))])
async def update_doctor(doctor_id: str, data: DoctorUpdate):
    return await DoctorService.update_doctor(doctor_id, data)

@router.delete("/{doctor_id}", dependencies=[Depends(require_roles(["Admin"]))])
async def delete_doctor(doctor_id: str):
    return await DoctorService.delete_doctor(doctor_id)
