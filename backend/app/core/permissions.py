from fastapi import Depends, HTTPException, status

from app.core.security import get_current_user
from app.models.user import User

PLAN_ORDER = {"free": 0, "pro": 1, "premium": 2}


def require_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return user


def require_plan(minimum: str):
    """Dependency factory that gates a route behind a subscription plan."""

    def checker(user: User = Depends(get_current_user)) -> User:
        if user.role == "admin":
            return user
        if PLAN_ORDER.get(user.plan, 0) < PLAN_ORDER[minimum]:
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
                detail=f"This feature requires the '{minimum}' plan",
            )
        return user

    return checker
