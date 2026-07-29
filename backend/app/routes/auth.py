from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from app.schemas.auth import UserRegister, UserLogin, Token, UserResponse, UserProfileUpdate
from app.services.auth_service import AuthService
from app.utils.dependencies import get_current_active_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserRegister):
    return await AuthService.register_user(user_data)

@router.post("/login", response_model=Token)
async def login(login_data: UserLogin):
    return await AuthService.authenticate_user(login_data)

@router.post("/login/form", response_model=Token)
async def login_form(form_data: OAuth2PasswordRequestForm = Depends()):
    login_dto = UserLogin(email=form_data.username, password=form_data.password)
    return await AuthService.authenticate_user(login_dto)

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_active_user)):
    return current_user

@router.put("/profile", response_model=UserResponse)
async def update_profile(
    profile_data: UserProfileUpdate,
    current_user: dict = Depends(get_current_active_user)
):
    return await AuthService.update_profile(current_user["id"], profile_data)
