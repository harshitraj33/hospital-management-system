from datetime import datetime, timezone
from bson import ObjectId
from fastapi import HTTPException
from app.database.mongodb import get_database
from app.schemas.pharmacy import PharmacyCreate, PharmacyUpdate

class PharmacyService:
    @staticmethod
    async def get_inventory(search: str = "", category: str = "", status: str = "", page: int = 1, limit: int = 10):
        db = get_database()
        query = {}
        if search:
            query["$or"] = [
                {"name": {"$regex": search, "$options": "i"}},
                {"item_code": {"$regex": search, "$options": "i"}},
                {"manufacturer": {"$regex": search, "$options": "i"}},
                {"batch_number": {"$regex": search, "$options": "i"}}
            ]
        if category:
            query["category"] = category
        if status:
            query["status"] = status

        skip = (page - 1) * limit
        total = await db.pharmacy.count_documents(query)
        cursor = db.pharmacy.find(query).sort("name", 1).skip(skip).limit(limit)
        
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
    async def create_item(data: PharmacyCreate):
        db = get_database()
        existing = await db.pharmacy.find_one({"item_code": data.item_code})
        if existing:
            raise HTTPException(status_code=400, detail=f"Medicine code '{data.item_code}' already exists.")
            
        doc = data.model_dump()
        doc["created_at"] = datetime.now(timezone.utc).isoformat()
        result = await db.pharmacy.insert_one(doc)
        doc["id"] = str(result.inserted_id)
        if "_id" in doc:
            del doc["_id"]
        return doc

    @staticmethod
    async def update_item(item_id: str, data: PharmacyUpdate):
        db = get_database()
        updates = {k: v for k, v in data.model_dump().items() if v is not None}
        if not updates:
            raise HTTPException(status_code=400, detail="No valid fields to update.")
            
        # Update status dynamically if quantity is updated
        if "stock_quantity" in updates:
            qty = updates["stock_quantity"]
            if qty <= 0:
                updates["status"] = "Out of Stock"
            elif qty <= 20:
                updates["status"] = "Low Stock"
            else:
                updates["status"] = "In Stock"

        try:
            result = await db.pharmacy.update_one({"_id": ObjectId(item_id)}, {"$set": updates})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Pharmacy Item ID.")
            
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Item not found.")

        doc = await db.pharmacy.find_one({"_id": ObjectId(item_id)})
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        return doc

    @staticmethod
    async def delete_item(item_id: str):
        db = get_database()
        try:
            result = await db.pharmacy.delete_one({"_id": ObjectId(item_id)})
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid Pharmacy Item ID.")
            
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Item not found.")
        return {"message": "Medicine item removed from inventory."}
