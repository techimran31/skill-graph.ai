from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.config import settings
from app.core.database import Base, SessionLocal, engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    import app.models  # noqa: F401  (register metadata)

    if settings.auto_create_tables:
        Base.metadata.create_all(bind=engine)
    if settings.seed_data:
        from app.seed import seed

        with SessionLocal() as db:
            seed(db)
    yield


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="Career readiness platform: assessments, AI evaluation, role fit, learning, passport and jobs.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/health", tags=["system"])
def health():
    return {"status": "ok", "environment": settings.environment}


@app.get("/", tags=["system"])
def root():
    return {"name": settings.app_name, "docs": "/docs", "api": "/api"}
