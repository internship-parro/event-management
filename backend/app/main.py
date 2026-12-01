from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import models  # noqa: F401  (makes sure the tables are registered)
from .config import settings
from .database import Base, engine
from .errors import FieldValidationError
from .routers import admin, events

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
        kind = err["type"]
        if kind == "missing":
            message = "This field is required."
        elif kind.startswith("datetime") or kind.startswith("date_"):
            message = "Enter a valid date and time."
        elif kind.startswith("int_"):
            message = "Enter a whole number."
        elif message.startswith("Value error, "):
            message = message[len("Value error, "):]
        errors.setdefault(field, message)
    return JSONResponse(
        status_code=422,
        content={"detail": "Please correct the highlighted fields.", "errors": errors},
    )


@app.exception_handler(FieldValidationError)
async def field_error_handler(request: Request, exc: FieldValidationError):
    return JSONResponse(
        status_code=422,
        content={"detail": "Please correct the highlighted fields.", "errors": exc.errors},
    )


app.include_router(events.router)
app.include_router(admin.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}