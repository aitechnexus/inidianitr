"""Bank accounts router"""
from fastapi import APIRouter

router = APIRouter()

@router.post("/accounts")
async def add_bank_account():
    """Add bank account"""
    return {"message": "Add bank account endpoint"}

@router.get("/accounts")
async def list_bank_accounts():
    """List bank accounts"""
    return {"accounts": []}

@router.patch("/accounts/{account_id}")
async def update_bank_account(account_id: str):
    """Update bank account"""
    return {"account_id": account_id}

@router.delete("/accounts/{account_id}")
async def delete_bank_account(account_id: str):
    """Delete bank account"""
    return {"message": "Account deleted"}

@router.post("/accounts/{account_id}/set-primary")
async def set_primary_account(account_id: str):
    """Set primary refund account"""
    return {"account_id": account_id}

