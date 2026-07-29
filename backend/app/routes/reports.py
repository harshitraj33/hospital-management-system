from datetime import datetime, timezone
import random
from bson import ObjectId
from fastapi import APIRouter, Depends, Query, HTTPException, status
from typing import Optional
from app.schemas.report import MedicalReportCreate, MedicalReportResponse, MedicalReportListResponse
from app.utils.dependencies import get_current_active_user, require_roles
from app.database.mongodb import get_database

router = APIRouter(prefix="/api/reports", tags=["Medical Reports"])

@router.get("", response_model=MedicalReportListResponse, dependencies=[Depends(get_current_active_user)])
async def get_reports(
    patient_id: Optional[str] = Query(""),
    doctor_id: Optional[str] = Query(""),
    search: Optional[str] = Query(""),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1)
):
    db = get_database()
    query = {}
    if patient_id:
        query["patient_id"] = patient_id
    if doctor_id:
        query["doctor_id"] = doctor_id
    if search:
        query["$or"] = [
            {"report_code": {"$regex": search, "$options": "i"}},
            {"patient_name": {"$regex": search, "$options": "i"}},
            {"diagnosis": {"$regex": search, "$options": "i"}}
        ]

    skip = (page - 1) * limit
    total = await db.reports.count_documents(query)
    cursor = db.reports.find(query).sort("created_at", -1).skip(skip).limit(limit)
    
    items = []
    async for doc in cursor:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        items.append(doc)

    pages = (total + limit - 1) // limit if limit > 0 else 1
    return {"items": items, "total": total, "page": page, "limit": limit, "pages": pages}

@router.post("", response_model=MedicalReportResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_roles(["Admin", "Doctor"]))])
async def create_report(data: MedicalReportCreate):
    db = get_database()
    
    patient_name = "Unknown Patient"
    patient_mrn = "N/A"
    try:
        p = await db.patients.find_one({"_id": ObjectId(data.patient_id)})
        if p:
            patient_name = p.get("full_name", patient_name)
            patient_mrn = p.get("mrn", patient_mrn)
    except Exception:
        pass

    doctor_name = "Unknown Doctor"
    try:
        d = await db.doctors.find_one({"_id": ObjectId(data.doctor_id)})
        if d:
            doctor_name = d.get("full_name", doctor_name)
    except Exception:
        pass

    doc = data.model_dump()
    doc.update({
        "patient_name": patient_name,
        "patient_mrn": patient_mrn,
        "doctor_name": doctor_name,
        "created_at": datetime.now(timezone.utc).isoformat()
    })

    result = await db.reports.insert_one(doc)
    doc["id"] = str(result.inserted_id)
    if "_id" in doc:
        del doc["_id"]
    return doc

@router.delete("/{report_id}", dependencies=[Depends(require_roles(["Admin", "Doctor"]))])
async def delete_report(report_id: str):
    db = get_database()
    try:
        res = await db.reports.delete_one({"_id": ObjectId(report_id)})
    except Exception:
        raise HTTPException(status_code=404, detail="Invalid Report ID.")
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Medical Report not found.")
    return {"message": "Medical Report deleted."}
