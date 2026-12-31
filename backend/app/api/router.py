from fastapi import APIRouter

from app.modules.agents.router import router as agents_router
from app.modules.applications.router import router as applications_router
from app.modules.assessments.router import router as assessments_router
from app.modules.authentication.router import router as auth_router
from app.modules.coding.router import router as coding_router
from app.modules.communication.router import router as communication_router
from app.modules.ecosystem.router import router as ecosystem_router
from app.modules.gamification.router import router as gamification_router
from app.modules.jobs.router import router as jobs_router
from app.modules.learning.router import router as learning_router
from app.modules.mentors.router import router as mentors_router
from app.modules.notifications.router import router as notifications_router
from app.modules.passport.router import router as passport_router
from app.modules.payments.router import router as payments_router
from app.modules.rolefit.router import router as rolefit_router
from app.modules.skills.router import router as skills_router
from app.modules.users.router import router as users_router

api_router = APIRouter(prefix="/api")
for module_router in (
    auth_router,
    users_router,
    assessments_router,
    skills_router,
    rolefit_router,
    coding_router,
    communication_router,
    learning_router,
    agents_router,
    jobs_router,
    applications_router,
    passport_router,
    payments_router,
    notifications_router,
    gamification_router,
    mentors_router,
    ecosystem_router,
):
    api_router.include_router(module_router)
