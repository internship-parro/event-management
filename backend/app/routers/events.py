from datetime import datetime
from typing import List, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Event, Registration
from ..schemas import EventOut, RegistrationCreate, RegistrationResult
from ..services import build_event_out, compute_status, registration_counts

router = APIRouter(prefix="/api/events", tags=["Events"])


def count_registrations(db: Session, event_id: int) -> int:
    return (
        db.scalar(
            select(func.count(Registration.id)).where(Registration.event_id == event_id)
        )
        or 0
    )


@router.get("", response_model=List[EventOut])
def list_events(
    status: Optional[Literal["open", "closed", "past"]] = Query(None),
    db: Session = Depends(get_db),
):
    events = db.scalars(select(Event).order_by(Event.start_at)).all()
    counts = registration_counts(db)
    now = datetime.now()
    result = [build_event_out(e, counts.get(e.id, 0), now) for e in events]
    if status:
        result = [e for e in result if e.status == status]
    return result


@router.get("/{event_id}", response_model=EventOut)
def get_event(event_id: int, db: Session = Depends(get_db)):
    event = db.get(Event, event_id)
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found.")
    return build_event_out(event, count_registrations(db, event_id))


@router.post("/{event_id}/register", response_model=RegistrationResult, status_code=201)
def register(event_id: int, payload: RegistrationCreate, db: Session = Depends(get_db)):
    # Lock the event row so two people cannot take the last spot at the same time.
    # (The lock matters on PostgreSQL; SQLite already allows one writer at a time.)
    event = db.scalar(select(Event).where(Event.id == event_id).with_for_update())
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found.")

    already = db.scalar(
        select(Registration.id).where(
            Registration.event_id == event_id, Registration.email == payload.email
        )
    )
    if already:
        raise HTTPException(
            status_code=409, detail="This email is already registered for this event."
        )

    total = count_registrations(db, event_id)
    status, reason = compute_status(event, total, datetime.now())
    if status == "past":
        raise HTTPException(status_code=400, detail="This event has already taken place.")
    if status == "closed":
        if reason == "full":
            raise HTTPException(status_code=409, detail="Sorry, this event is full.")
        raise HTTPException(
            status_code=400, detail="Registration for this event has closed."
        )

    db.add(
        Registration(
            event_id=event_id,
            full_name=payload.full_name,
            email=payload.email,
            phone=payload.phone,
        )
    )
    try:
        db.flush()  # the unique (event, email) rule is enforced here
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409, detail="This email is already registered for this event."
        ) from None

    # Final safety check for two people registering at the same moment.
    if event.capacity is not None and count_registrations(db, event_id) > event.capacity:
        db.rollback()
        raise HTTPException(status_code=409, detail="Sorry, this event is full.")

    db.commit()
    return RegistrationResult(
        message=f'You are registered for "{event.title}". See you there!',
        event_id=event_id,
        full_name=payload.full_name,
        email=payload.email,
    )