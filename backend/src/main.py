from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator

from fastapi import FastAPI
from fastapi.responses import JSONResponse

from src.core.config import settings
from src.core.exceptions import register_exception_handlers
from src.core.middleware import register_middleware
from src.auth.router import router as auth_router
from src.users.router import router as users_router


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    # Startup
    yield
    # Shutdown


app = FastAPI(
    title="Base Agentic Development Template API",
    version="0.1.0",
    lifespan=lifespan,
)

register_exception_handlers(app)
register_middleware(app)

app.include_router(auth_router, prefix=settings.api_v1_prefix)
app.include_router(users_router, prefix=settings.api_v1_prefix)


@app.get("/health")
async def health_check() -> JSONResponse:
    return JSONResponse(content={"status": "ok"})
