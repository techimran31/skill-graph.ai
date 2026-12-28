import secrets

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.misc import Payment
from app.models.user import User
from app.schemas import CheckoutRequest, PaymentOut
from app.services.skill_service import notify

router = APIRouter(prefix="/payments", tags=["payments"])

PLANS = {
    "pro": {"price": 49900, "label": "Pro"},
    "premium": {"price": 99900, "label": "Premium"},
}


@router.get("/plans", response_model=dict)
def plans():
    return PLANS


@router.post("/checkout", response_model=PaymentOut)
def checkout(
    payload: CheckoutRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Mock checkout.

    Replace the provider reference with a real gateway (Razorpay/Stripe) webhook:
    create an order, verify the signature, then call this same upgrade path.
    """
    plan = PLANS.get(payload.plan)
    if plan is None:
        raise HTTPException(status_code=422, detail="Unknown plan")
    if user.plan == payload.plan:
        raise HTTPException(status_code=409, detail="Already subscribed to this plan")

    payment = Payment(
        user_id=user.id,
        plan=payload.plan,
        amount=plan["price"],
        provider_ref=f"mock_{secrets.token_hex(8)}",
    )
    db.add(payment)
    user.plan = payload.plan
    notify(db, user.id, "Subscription active", f"You're now on the {plan['label']} plan.", "/pricing")
    db.commit()
    db.refresh(payment)
    return payment


@router.get("/history", response_model=list[PaymentOut])
def history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return list(
        db.scalars(select(Payment).where(Payment.user_id == user.id).order_by(Payment.created_at.desc()))
    )
