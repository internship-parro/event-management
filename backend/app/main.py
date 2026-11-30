from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import models  # noqa: F401  (makes sure the tables are registered)
from .config import settings
from .database import Base, engine
from .routers import events

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Event Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, exc: RequestValidationError):
    errors = {}
    for err in exc.errors():
        names = [
            p for p in err["loc"]
            if isinstance(p, str) and p not in ("body", "query", "path")
        ]
        field = names[-1] if names else "request"
        message = err["msg"]
        if err["type"] == "missing":
            message = "This field is required."
        elif message.startswith("Value error, "):
            message = message[len("Value error, "):]
        errors.setdefault(field, message)
    return JSONResponse(
        status_code=422,
        content={"detail": "Please correct the highlighted fields.", "errors": errors},
    )


app.include_router(events.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}