from datetime import datetime, timezone
from bson import ObjectId
from fastapi import HTTPException, status
from app.database.mongodb import get_database
from app.schemas.auth import UserRegister, UserLogin, UserProfileUpdate
from app.utils.security import get_password_hash, verify_password, create_access_token

class AuthService:
    @staticmethod
    async def register_user(user_data: UserRegister):
        db = get_database()
        existing = await db.users.find_one({"email": user_data.email.lower()})
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User with this email already exists."
            )
        
        user_dict = {
            "full_name": user_data.full_name,
            "email": user_data.email.lower(),
            "hashed_password": get_password_hash(user_data.password),
            "role": user_data.role.lower(),
            "phone": user_data.phone,
            "department": user_data.department,
            "is_active": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        result = await db.users.insert_one(user_dict)
        user_id = str(result.inserted_id)
        user_dict["id"] = user_id
        del user_dict["hashed_password"]
        del user_dict["_id"]
        
        token = create_access_token({"sub": user_id, "role": user_dict["role"]})
        return {
            "access_token": token,
            "token_type": "bearer",
            "user": user_dict
        }

    @staticmethod
    async def authenticate_user(login_data: UserLogin):
        db = get_database()
        user = await db.users.find_one({"email": login_data.email.lower()})
        if not user or not verify_password(login_data.password, user["hashed_password"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password."
            )
        
        if not user.get("is_active", True):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Account is disabled."
            )
        
        user_id = str(user["_id"])
        token = create_access_token({"sub": user_id, "role": user["role"]})
        
        user_info = {
            "id": user_id,
            "full_name": user["full_name"],
            "email": user["email"],
            "role": user["role"],
            "phone": user.get("phone"),
            "department": user.get("department"),
            "created_at": user.get("created_at")
        }
        
        return {
            "access_token": token,
            "token_type": "bearer",
            "user": user_info
        }

    @staticmethod
    async def update_profile(user_id: str, update_data: UserProfileUpdate):
        db = get_database()
        updates = {}
        if update_data.full_name is not None:
            updates["full_name"] = update_data.full_name
        if update_data.phone is not None:
            updates["phone"] = update_data.phone
        if update_data.department is not None:
            updates["department"] = update_data.department
        if update_data.password:
            updates["hashed_password"] = get_password_hash(update_data.password)
            
        if not updates:
            raise HTTPException(status_code=400, detail="No fields to update.")
            
        await db.users.update_one({"_id": ObjectId(user_id)}, {"$set": updates})
        updated_user = await db.users.find_one({"_id": ObjectId(user_id)})
        updated_user["id"] = str(updated_user["_id"])
        del updated_user["_id"]
        if "hashed_password" in updated_user:
            del updated_user["hashed_password"]
        return updated_user
