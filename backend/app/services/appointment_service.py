from datetime import datetime, timezone
import random
from bson import ObjectId
from fastapi import HTTPException
from app.database.mongodb import get_database
from app.schemas.appointment import AppointmentCreate, AppointmentUpdate

class AppointmentService:
    @staticmethod
    async def get_appointments(search: str = "", doctor_id: str = "", patient_id: str = "", status: str = "", date: str = "", page: int = 1, limit: int = 10, current_user: dict = None):
        db = get_database()
        query = {}

        # If logged in user is a patient, restrict to their own appointments only
        if current_user and current_user.get("role", "").lower() == "patient":
            patient_name = current_user.get("full_name", "")
            user_id = str(current_user.get("_id", ""))
            query["$or"] = [
                {"patient_name": {"$regex": f"^{patient_name}$", "$options": "i"}},
                {"created_by_user_id": user_id},
                {"user_id": user_id}
            ]
        elif patient_id:
            query["patient_id"] = patient_id

        if doctor_id:
            query["doctor_id"] = doctor_id
        if status:
            query["status"] = status
        if date:
            query["appointment_date"] = date
        if search:
            search_clause = [
                {"appointment_code": {"$regex": search, "$options": "i"}},
                {"patient_name": {"$regex": search, "$options": "i"}},
                {"doctor_name": {"$regex": search, "$options": "i"}},
                {"reason": {"$regex": search, "$options": "i"}}
            ]
            if "$or" in query:
                query = {"$and": [{"$or": query["$or"]}, {"$or": search_clause}]}
            else:
                query["$or"] = search_clause

        skip = (page - 1) * limit
        total = await db.appointments.count_documents(query)
        cursor = db.appointments.find(query).sort("appointment_date", -1).skip(skip).limit(limit)
        
        items = []
        async for doc in cursor:
            doc["id"] = str(doc["_id"])
            del doc["_id"]
            items.append(doc)

        pages = (total + limit - 1) // limit if limit > 0 else 1
        return {
            "items": items,
            "total": total,
            "page": page,
            "limit": limit,
            "pages": pages
        }

    @staticmethod
    async def create_appointment(data: AppointmentCreate, current_user: dict = None):
        db = get_database()
        
        # Resolve patient name
        patient_name = "Unknown Patient"
        patient_id_stored = data.patient_id or ""

        # Patient self-booking: patient_id is None/missing, use current user info
        if current_user and current_user.get("role", "").lower() == "patient":
            patient_name = current_user.get("full_name", "Unknown Patient")
            patient_id_stored = str(current_user.get("_id", ""))
        elif data.patient_id:
            try:
                patient = await db.patients.find_one({"_id": ObjectId(data.patient_id)})
                if patient:
                    patient_name = patient.get("full_name", patient_name)
            except Exception:
                pass

        # Resolve doctor name & department
        doctor_name = "Unknown Doctor"
        department = data.department if hasattr(data, 'department') and data.department else "General"
        try:
            doctor = await db.doctors.find_one({"_id": ObjectId(data.doctor_id)})
            if doctor:
                doctor_name = doctor.get("full_name", doctor_name)
                department = doctor.get("department", department)
        except Exception:
            pass

        code = f"APT-{random.randint(1000, 9999)}"
        doc = data.model_dump()
        doc.update({
            "patient_id": patient_id_stored,
            "appointment_code": code,
            "patient_name": patient_name,
            "doctor_name": doctor_name,
            "department": department,
            "created_by_user_id": str(current_user.get("_id", "")) if current_user else "",
            "user_id": str(current_user.get("_id", "")) if current_user else "",
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        
        result = await db.appointments.insert_one(doc)
        doc["id"] = str(result.inserted_id)
        if "_id" in doc:
            del doc["_id"]
        return doc


    @staticmethod
    async def update_appointment(appointment_id: str, data: AppointmentUpdate):
        db = get_database()
        updates = {k: v for k, v in data.model_dump().items() if v is not None}
        if not updates:
            raise HTTPException(status_code=400, detail="No valid fields to update.")

        try:
            result = await db.appointments.update_one({"_id": ObjectId(appointment_id)}, {"$set": updates})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Appointment ID.")

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Appointment not found.")

        doc = await db.appointments.find_one({"_id": ObjectId(appointment_id)})
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        return doc

    @staticmethod
    async def delete_appointment(appointment_id: str):
        db = get_database()
        try:
            result = await db.appointments.delete_one({"_id": ObjectId(appointment_id)})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Appointment ID.")
            
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Appointment not found.")
        return {"message": "Appointment cancelled/deleted successfully"}
