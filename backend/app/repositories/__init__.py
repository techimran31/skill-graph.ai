from app.models.user import User


def apply_to_user(user: User, payload: dict) -> None:
    """Copy allowed profile fields from a validated payload onto the user's profile."""
    profile = user.profile
    if profile is None:
        return
    for field, value in payload.items():
        if value is not None:
            setattr(profile, field, value)
