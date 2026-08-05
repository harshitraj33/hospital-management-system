from fastapi import APIRouter, Depends, Query, status
from typing import Optional
from app.schemas.appointment import AppointmentCreate, AppointmentUpdate, AppointmentResponse, AppointmentListResponse
from app.services.appointment_service import AppointmentService
from app.utils.dependencies import get_current_active_user, require_roles

router = APIRouter(prefix="/api/appointments", tags=["Appointments Management"])

@router.get("", response_model=AppointmentListResponse)
async def get_appointments(
    search: Optional[str] = Query(""),
    doctor_id: Optional[str] = Query(""),
    patient_id: Optional[str] = Query(""),
    status: Optional[str] = Query(""),
    date: Optional[str] = Query(""),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1),
    current_user: dict = Depends(get_current_active_user)
):
    return await AppointmentService.get_appointments(
        search=search, 
        doctor_id=doctor_id, 
        patient_id=patient_id, 
        status=status, 
        date=date, 
        page=page, 
        limit=limit,
        current_user=current_user
    )

@router.post("", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
async def create_appointment(data: AppointmentCreate, current_user: dict = Depends(get_current_active_user)):
    return await AppointmentService.create_appointment(data, current_user=current_user)

@router.put("/{appointment_id}", response_model=AppointmentResponse, dependencies=[Depends(get_current_active_user)])
async def update_appointment(appointment_id: str, data: AppointmentUpdate):
    return await AppointmentService.update_appointment(appointment_id, data)

@router.delete("/{appointment_id}", dependencies=[Depends(get_current_active_user)])
async def delete_appointment(appointment_id: str):
    return await AppointmentService.delete_appointment(appointment_id)
