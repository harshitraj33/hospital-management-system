import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.database.mongodb import connect_to_mongo, close_mongo_connection, db_instance
from app.config.settings import settings
from app.routes import auth, users, patients, doctors, appointments, pharmacy, billing, reports, dashboard

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("app.main")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing MedPulse HMS Backend...")
    await connect_to_mongo()
    yield
    logger.info("Shutting down MedPulse HMS Backend...")
    await close_mongo_connection()

app = FastAPI(
    title="MedPulse Hospital Management System API",
    description="Full-stack Hospital Management System backend REST API providing complete access to patient records, doctor scheduling, appointments, pharmacy inventory, billing, and reports.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS Middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred.", "error": str(exc)}
    )

# Include Routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(patients.router)
app.include_router(doctors.router)
app.include_router(appointments.router)
app.include_router(pharmacy.router)
app.include_router(billing.router)
app.include_router(reports.router)
app.include_router(dashboard.router)

@app.get("/", tags=["Health Check"])
async def root():
    mongo_status = "connected"
    try:
        if db_instance.client:
            await db_instance.client.admin.command('ping')
        else:
            mongo_status = "disconnected"
    except Exception:
        mongo_status = "error"

    return {
        "status": "online",
        "database": mongo_status,
        "database_name": settings.DATABASE_NAME,
        "app": "MedPulse Hospital Management System Backend API",
        "docs": "/docs",
        "version": "1.0.0"
    }
