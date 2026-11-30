from datetime import datetime
from typing import Dict, Optional, Tuple

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .models import Event, Registration
from .schemas import EventOut


def registration_counts(db: Session) -> Dict[int, int]:
    rows = db.execute(
        select(Registration.event_id, func.count(Registration.id)).group_by(
            Registration.event_id
        )
    ).all()
    return {event_id: total for event_id, total in rows}


def compute_status(
    event: Event, registered_count: int, now: datetime
) -> Tuple[str, Optional[str]]:
    if event.start_at <= now:
        return "past", None
    if event.registration_deadline is not None and event.registration_deadline <= now:
        return "closed", "deadline"
    if event.capacity is not None and registered_count >= event.capacity:
        return "closed", "full"
    return "open", None


def build_event_out(
    event: Event, registered_count: int, now: Optional[datetime] = None
) -> EventOut:
    now = now or datetime.now()
    status, reason = compute_status(event, registered_count, now)
    spots_left = (
        None if event.capacity is None else max(event.capacity - registered_count, 0)
    )
    return EventOut(
        id=event.id,
        title=event.title,
        description=event.description,
        venue=event.venue,
        start_at=event.start_at,
        registration_deadline=event.registration_deadline,
        capacity=event.capacity,
        banner_url=event.banner_url,
        registered_count=registered_count,
        spots_left=spots_left,
        status=status,
        closed_reason=reason,
    )