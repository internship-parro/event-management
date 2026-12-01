from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..errors import FieldValidationError
from ..models import Event, Registration
from ..schemas import (
    DeleteOut,
    EventCreate,
    EventOut,
    EventRegistrationsOut,
    EventUpdate,
    LoginIn,
    StatsOut,
    TokenOut,
)
from ..security import create_access_token, get_current_admin, verify_password
from ..services import build_event_out, registration_counts
from .events import count_registrations

router = APIRouter(prefix="/api/admin", tags=["Admin"])
admin_only = [Depends(get_current_admin)]


def like_pattern(text: str) -> str:
    escaped = text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


@router.post("/login", response_model=TokenOut)
def login(payload: LoginIn):
    if not (settings.admin_username and settings.admin_password_hash and settings.secret_key):
        raise HTTPException(
            status_code=503, detail="Admin login is not configured on the server."
        )
    user_ok = payload.username == settings.admin_username
    password_ok = verify_password(payload.password, settings.admin_password_hash)
    if not (user_ok and password_ok):
        raise HTTPException(status_code=401, detail="Incorrect username or password.")
    return TokenOut(
        access_token=create_access_token(payload.username),
        expires_in=settings.token_expire_minutes * 60,
    )


@router.get("/stats", response_model=StatsOut, dependencies=admin_only)
def stats(db: Session = Depends(get_db)):
    return StatsOut(
        total_events=db.scalar(select(func.count(Event.id))) or 0,
        total_registrations=db.scalar(select(func.count(Registration.id))) or 0,
        upcoming_events=db.scalar(
            select(func.count(Event.id)).where(Event.start_at > datetime.now())
        )
        or 0,
    )


@router.get("/events", response_model=List[EventOut], dependencies=admin_only)
def list_events(db: Session = Depends(get_db)):
    events = db.scalars(select(Event).order_by(Event.start_at.desc())).all()
    counts = registration_counts(db)
    now = datetime.now()
    return [build_event_out(e, counts.get(e.id, 0), now) for e in events]


@router.post("/events", response_model=EventOut, status_code=201, dependencies=admin_only)
def create_event(payload: EventCreate, db: Session = Depends(get_db)):
    event = Event(**payload.model_dump())
    db.add(event)
    db.commit()
    db.refresh(event)
    return build_event_out(event, 0)


@router.put("/events/{event_id}", response_model=EventOut, dependencies=admin_only)
def update_event(event_id: int, payload: EventUpdate, db: Session = Depends(get_db)):
    event = db.get(Event, event_id)
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found.")

    if payload.start_at != event.start_at and payload.start_at <= datetime.now():
        raise FieldValidationError({"start_at": "The start time must be in the future."})

    total = count_registrations(db, event_id)
    if payload.capacity is not None and payload.capacity < total:
        raise FieldValidationError(
            {"capacity": f"Capacity cannot be lower than the {total} people already registered."}
        )

    for field, value in payload.model_dump().items():
        setattr(event, field, value)
    db.commit()
    db.refresh(event)
    return build_event_out(event, total)


@router.delete("/events/{event_id}", response_model=DeleteOut, dependencies=admin_only)
def delete_event(event_id: int, db: Session = Depends(get_db)):
    event = db.get(Event, event_id)
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found.")
    title = event.title

    removed = db.execute(
        delete(Registration).where(Registration.event_id == event_id)
    ).rowcount
    db.delete(event)
    db.commit()
    return DeleteOut(
        message=f'Event "{title}" and its {removed} registration(s) were deleted.',
        deleted_registrations=removed,
    )


@router.get(
    "/events/{event_id}/registrations",
    response_model=EventRegistrationsOut,
    dependencies=admin_only,
)
def event_registrations(
    event_id: int,
    search: Optional[str] = Query(None, max_length=100),
    db: Session = Depends(get_db),
):
    event = db.get(Event, event_id)
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found.")

    total = count_registrations(db, event_id)
    query = select(Registration).where(Registration.event_id == event_id)
    term = (search or "").strip()
    if term:
        pattern = like_pattern(term)
        query = query.where(
            Registration.full_name.ilike(pattern, escape="\\")
            | Registration.email.ilike(pattern, escape="\\")
        )
    items = db.scalars(query.order_by(Registration.created_at.desc())).all()

    return EventRegistrationsOut(
        event_id=event.id,
        event_title=event.title,
        total_registered=total,
        matched=len(items),
        search=term,
        items=items,
    )