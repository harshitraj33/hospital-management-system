from datetime import datetime, timezone
from bson import ObjectId
from fastapi import HTTPException
from app.database.mongodb import get_database
from app.schemas.billing import BillingCreate, BillingUpdate

class BillingService:
    @staticmethod
    async def get_invoices(search: str = "", status: str = "", patient_id: str = "", page: int = 1, limit: int = 10):
        db = get_database()
        query = {}
        if patient_id:
            query["patient_id"] = patient_id
        if status:
            query["status"] = status
        if search:
            query["$or"] = [
                {"invoice_number": {"$regex": search, "$options": "i"}},
                {"patient_name": {"$regex": search, "$options": "i"}},
                {"patient_mrn": {"$regex": search, "$options": "i"}}
            ]

        skip = (page - 1) * limit
        total = await db.billing.count_documents(query)
        cursor = db.billing.find(query).sort("created_at", -1).skip(skip).limit(limit)
        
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
    async def create_invoice(data: BillingCreate):
        db = get_database()
        existing = await db.billing.find_one({"invoice_number": data.invoice_number})
        if existing:
            raise HTTPException(status_code=400, detail=f"Invoice '{data.invoice_number}' already exists.")
            
        patient_name = "Unknown Patient"
        patient_mrn = "N/A"
        try:
            patient = await db.patients.find_one({"_id": ObjectId(data.patient_id)})
            if patient:
                patient_name = patient.get("full_name", patient_name)
                patient_mrn = patient.get("mrn", patient_mrn)
        except Exception:
            pass

        doctor_name = "N/A"
        if data.doctor_id:
            try:
                doctor = await db.doctors.find_one({"_id": ObjectId(data.doctor_id)})
                if doctor:
                    doctor_name = doctor.get("full_name", doctor_name)
            except Exception:
                pass

        doc = data.model_dump()
        doc.update({
            "patient_name": patient_name,
            "patient_mrn": patient_mrn,
            "doctor_name": doctor_name,
            "created_at": datetime.now(timezone.utc).isoformat()
        })

        result = await db.billing.insert_one(doc)
        doc["id"] = str(result.inserted_id)
        if "_id" in doc:
            del doc["_id"]
        return doc

    @staticmethod
    async def update_invoice(invoice_id: str, data: BillingUpdate):
        db = get_database()
        updates = {k: v for k, v in data.model_dump().items() if v is not None}
        if not updates:
            raise HTTPException(status_code=400, detail="No valid fields to update.")
            
        try:
            result = await db.billing.update_one({"_id": ObjectId(invoice_id)}, {"$set": updates})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Invoice ID.")
            
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Invoice not found.")

        doc = await db.billing.find_one({"_id": ObjectId(invoice_id)})
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        return doc

    @staticmethod
    async def get_invoice(invoice_id: str):
        db = get_database()
        try:
            doc = await db.billing.find_one({"_id": ObjectId(invoice_id)})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Invoice ID.")
            
        if not doc:
            raise HTTPException(status_code=404, detail="Invoice not found.")
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        return doc

    @staticmethod
    async def delete_invoice(invoice_id: str):
        db = get_database()
        try:
            result = await db.billing.delete_one({"_id": ObjectId(invoice_id)})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Invoice ID.")
            
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Invoice not found.")
        return {"message": "Invoice deleted successfully"}
