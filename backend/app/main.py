from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse

from app.core.config import get_settings, setup_logging
from app.db.mongo import close_mongo, ensure_indexes, init_mongo
from app.routes import auth, estimates, users
from app.routes.estimations import router as estimations_router
from app.routes.pricing import router as pricing_router
from app.routes.dashboard import router as dashboard_router
from app.routes.tools import router as tools_router
from app.services.users import create_default_admin


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager."""
    # Startup
    setup_logging()
    await init_mongo()
    await ensure_indexes()
    await create_default_admin()
    
    yield
    
    # Shutdown
    await close_mongo()


def create_app() -> FastAPI:
    """Create FastAPI application."""
    settings = get_settings()
    
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.VERSION,
        description="Enterprise-ready estimation management API",
        lifespan=lifespan,
        docs_url="/api/docs" if settings.DEBUG else None,
        redoc_url="/api/redoc" if settings.DEBUG else None
    )
    
    # Security middleware
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["*"])
    
    # CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
        allow_headers=["*"],
    )
    
    # Global exception handler
    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        logging.error(f"Global exception: {exc}", exc_info=True)
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error"}
        )
    
    # Health check
    @app.get("/health")
    async def health_check():
        return {"status": "healthy", "version": settings.VERSION}
    
    # Include routers
    app.include_router(auth.router)
    app.include_router(estimates.router)
    app.include_router(users.router)
    
    # Legacy routers (for backwards compatibility)
    app.include_router(estimations_router, prefix="/estimations", tags=["estimations"])
    app.include_router(pricing_router, prefix="/pricing", tags=["pricing"])
    app.include_router(dashboard_router, prefix="/dashboard", tags=["dashboard"])
    app.include_router(tools_router, prefix="/tools", tags=["tools"])
    
    return app

app = create_app()


