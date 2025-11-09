"""Payments router (Stripe)"""
from fastapi import APIRouter

router = APIRouter()

@router.post("/{filing_id}/create-session")
async def create_checkout_session(filing_id: str):
    """Create Stripe checkout session"""
    return {"checkout_url": "https://checkout.stripe.com/..."}

@router.post("/webhook")
async def stripe_webhook():
    """Handle Stripe webhooks"""
    return {"received": True}

