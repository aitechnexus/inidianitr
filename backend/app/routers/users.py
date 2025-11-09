"""Users router"""
from fastapi import APIRouter

router = APIRouter()

@router.get("/me")
async def get_user_profile():
    """Get current user profile"""
    return {"message": "User profile endpoint"}

@router.patch("/me/profile")
async def update_user_profile():
    """Update user profile"""
    return {"message": "Update profile endpoint"}

