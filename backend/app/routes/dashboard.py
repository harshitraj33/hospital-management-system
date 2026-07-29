from fastapi import APIRouter, Depends
from app.services.dashboard_service import DashboardService
from app.utils.dependencies import get_current_active_user

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard Statistics"])

@router.get("/stats", dependencies=[Depends(get_current_active_user)])
async def get_dashboard_stats():
    return await DashboardService.get_stats()
