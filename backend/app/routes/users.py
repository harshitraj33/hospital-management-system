from fastapi import APIRouter, Depends, Query, HTTPException
from typing import Optional
from app.utils.dependencies import require_roles
from app.database.mongodb import get_database

router = APIRouter(prefix="/api/users", tags=["User Management"])

@router.get("", dependencies=[Depends(require_roles(["Admin"]))])
async def list_users(
    search: Optional[str] = Query(""),
    role: Optional[str] = Query(""),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1)
):
    db = get_database()
    query = {}
    if search:
        query["$or"] = [
            {"full_name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}}
        ]
    if role:
        query["role"] = role.lower()

    skip = (page - 1) * limit
    total = await db.users.count_documents(query)
    cursor = db.users.find(query, {"hashed_password": 0}).sort("created_at", -1).skip(skip).limit(limit)
    
    items = []
    async for doc in cursor:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        items.append(doc)

    pages = (total + limit - 1) // limit if limit > 0 else 1
    return {"items": items, "total": total, "page": page, "limit": limit, "pages": pages}
