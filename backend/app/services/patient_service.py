from datetime import datetime, timezone
from bson import ObjectId
from fastapi import HTTPException
from app.database.mongodb import get_database
from app.schemas.patient import PatientCreate, PatientUpdate

class PatientService:
    @staticmethod
    async def get_patients(search: str = "", gender: str = "", status: str = "", page: int = 1, limit: int = 10):
        db = get_database()
        query = {}
        if search:
            query["$or"] = [
                {"full_name": {"$regex": search, "$options": "i"}},
                {"mrn": {"$regex": search, "$options": "i"}},
                {"phone": {"$regex": search, "$options": "i"}},
                {"email": {"$regex": search, "$options": "i"}}
            ]
        if gender:
            query["gender"] = gender
        if status:
            query["status"] = status

        skip = (page - 1) * limit
        total = await db.patients.count_documents(query)
        cursor = db.patients.find(query).sort("created_at", -1).skip(skip).limit(limit)
        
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
    async def create_patient(data: PatientCreate):
        db = get_database()
        existing = await db.patients.find_one({"mrn": data.mrn})
        if existing:
            raise HTTPException(status_code=400, detail=f"Patient with MRN '{data.mrn}' already exists.")
            
        doc = data.model_dump()
        doc["created_at"] = datetime.now(timezone.utc).isoformat()
        result = await db.patients.insert_one(doc)
        doc["id"] = str(result.inserted_id)
        if "_id" in doc:
            del doc["_id"]
        return doc

    @staticmethod
    async def get_patient(patient_id: str):
        db = get_database()
        try:
            doc = await db.patients.find_one({"_id": ObjectId(patient_id)})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Patient ID format.")
            
        if not doc:
            raise HTTPException(status_code=404, detail="Patient not found.")
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        return doc

    @staticmethod
    async def update_patient(patient_id: str, data: PatientUpdate):
        db = get_database()
        updates = {k: v for k, v in data.model_dump().items() if v is not None}
        if not updates:
            raise HTTPException(status_code=400, detail="No valid fields to update.")
            
        try:
            result = await db.patients.update_one({"_id": ObjectId(patient_id)}, {"$set": updates})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Patient ID.")
            
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Patient not found.")
            
        return await PatientService.get_patient(patient_id)

    @staticmethod
    async def delete_patient(patient_id: str):
        db = get_database()
        try:
            result = await db.patients.delete_one({"_id": ObjectId(patient_id)})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Patient ID.")
            
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Patient not found.")
        return {"message": "Patient record deleted successfully"}
