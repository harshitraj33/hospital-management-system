from datetime import datetime, timezone
from bson import ObjectId
from fastapi import HTTPException
from app.database.mongodb import get_database
from app.schemas.doctor import DoctorCreate, DoctorUpdate

class DoctorService:
    @staticmethod
    async def get_doctors(search: str = "", department: str = "", status: str = "", page: int = 1, limit: int = 10):
        db = get_database()
        query = {}
        if search:
            query["$or"] = [
                {"full_name": {"$regex": search, "$options": "i"}},
                {"doctor_id": {"$regex": search, "$options": "i"}},
                {"specialization": {"$regex": search, "$options": "i"}},
                {"department": {"$regex": search, "$options": "i"}}
            ]
        if department:
            query["department"] = department
        if status:
            query["status"] = status

        skip = (page - 1) * limit
        total = await db.doctors.count_documents(query)
        cursor = db.doctors.find(query).sort("full_name", 1).skip(skip).limit(limit)
        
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
    async def create_doctor(data: DoctorCreate):
        db = get_database()
        existing = await db.doctors.find_one({"doctor_id": data.doctor_id})
        if existing:
            raise HTTPException(status_code=400, detail=f"Doctor ID '{data.doctor_id}' already exists.")
            
        doc = data.model_dump()
        doc["created_at"] = datetime.now(timezone.utc).isoformat()
        result = await db.doctors.insert_one(doc)
        doc["id"] = str(result.inserted_id)
        if "_id" in doc:
            del doc["_id"]
        return doc

    @staticmethod
    async def get_doctor(doctor_id: str):
        db = get_database()
        try:
            doc = await db.doctors.find_one({"_id": ObjectId(doctor_id)})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Doctor ID format.")
            
        if not doc:
            raise HTTPException(status_code=404, detail="Doctor not found.")
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        return doc

    @staticmethod
    async def update_doctor(doctor_id: str, data: DoctorUpdate):
        db = get_database()
        updates = {k: v for k, v in data.model_dump().items() if v is not None}
        if not updates:
            raise HTTPException(status_code=400, detail="No valid fields to update.")
            
        try:
            result = await db.doctors.update_one({"_id": ObjectId(doctor_id)}, {"$set": updates})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Doctor ID.")
            
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Doctor not found.")
            
        return await DoctorService.get_doctor(doctor_id)

    @staticmethod
    async def delete_doctor(doctor_id: str):
        db = get_database()
        try:
            result = await db.doctors.delete_one({"_id": ObjectId(doctor_id)})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Doctor ID.")
            
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Doctor not found.")
        return {"message": "Doctor record deleted successfully"}
