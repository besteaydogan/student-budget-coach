import logging

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from psycopg import OperationalError

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.database import database_lifespan
from app.schemas.common import HealthResponse

logger = logging.getLogger(__name__)

app = FastAPI(
    title="Student Budget Coach API",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=database_lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(OperationalError)
def database_unavailable(request: Request, error: OperationalError) -> JSONResponse:
    logger.error("Database is unavailable", exc_info=error)
    return JSONResponse(
        {"detail": "Database is unavailable"},
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
    )


@app.get("/health", response_model=HealthResponse, tags=["health"])
def health_check() -> HealthResponse:
    return HealthResponse(status="ok", service="student-budget-coach-api")


app.include_router(api_router, prefix="/api/v1")
