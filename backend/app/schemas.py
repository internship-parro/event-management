import re
from datetime import datetime
from typing import List, Optional

from email_validator import EmailNotValidError, validate_email
from pydantic import BaseModel, ConfigDict, ValidationInfo, field_validator


def _naive(value: datetime) -> datetime:
    """Everything is stored as plain local time, so convert aware values first."""
    if value.tzinfo is not None:
        value = value.astimezone().replace(tzinfo=None)
    return value


# ---------------------------------------------------------------- public side
class EventOut(BaseModel):
    id: int
    title: str
    description: str
    venue: str
    start_at: datetime
    registration_deadline: Optional[datetime] = None
    capacity: Optional[int] = None
    banner_url: Optional[str] = None
    registered_count: int
    spots_left: Optional[int] = None
    status: str                          # "open", "closed" or "past"
    closed_reason: Optional[str] = None  # "deadline", "full" or None


class RegistrationCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    full_name: str
    email: str
    phone: str

    @field_validator("full_name")
    @classmethod
    def check_name(cls, value: str) -> str:
        value = re.sub(r"\s+", " ", value)
        if not value:
            raise ValueError("This field is required.")
        if len(value) < 2:
            raise ValueError("Name must be at least 2 characters.")
        if len(value) > 120:
            raise ValueError("Name must be 120 characters or fewer.")
        if not all(ch.isalpha() or ch in " .'-" for ch in value):
            raise ValueError(
                "Name can contain only letters, spaces, dots, apostrophes and hyphens."
            )
        return value

    @field_validator("email")
    @classmethod
    def check_email(cls, value: str) -> str:
        value = value.lower()
        if not value:
            raise ValueError("This field is required.")
        if len(value) > 254:
            raise ValueError("Email address is too long.")
        try:
            validate_email(value, check_deliverability=False)
        except EmailNotValidError:
            raise ValueError("Enter a valid email address.") from None
        return value

    @field_validator("phone")
    @classmethod
    def check_phone(cls, value: str) -> str:
        value = re.sub(r"[\s\-()]", "", value)
        if not value:
            raise ValueError("This field is required.")
        if not re.fullmatch(r"\+?\d{10,15}", value):
            raise ValueError(
                "Enter a valid phone number (10 to 15 digits, optionally starting with +)."
            )
        return value


class RegistrationResult(BaseModel):
    message: str
    event_id: int
    full_name: str
    email: str


# ----------------------------------------------------------------- admin side
class LoginIn(BaseModel):
    username: str
    password: str

    @field_validator("username")
    @classmethod
    def clean_username(cls, value: str) -> str:
        return value.strip()


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int  # seconds


class StatsOut(BaseModel):
    total_events: int
    total_registrations: int
    upcoming_events: int


class EventBase(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str
    description: str
    venue: str
    start_at: datetime
    registration_deadline: Optional[datetime] = None
    capacity: Optional[int] = None
    banner_url: Optional[str] = None

    @field_validator("title")
    @classmethod
    def check_title(cls, value: str) -> str:
        value = " ".join(value.split())
        if not value:
            raise ValueError("This field is required.")
        if len(value) < 3:
            raise ValueError("Title must be at least 3 characters.")
        if len(value) > 200:
            raise ValueError("Title must be 200 characters or fewer.")
        return value

    @field_validator("description")
    @classmethod
    def check_description(cls, value: str) -> str:
        if not value:
            raise ValueError("This field is required.")
        if len(value) < 10:
            raise ValueError("Description must be at least 10 characters.")
        if len(value) > 5000:
            raise ValueError("Description must be 5000 characters or fewer.")
        return value

    @field_validator("venue")
    @classmethod
    def check_venue(cls, value: str) -> str:
        value = " ".join(value.split())
        if not value:
            raise ValueError("This field is required.")
        if len(value) < 2:
            raise ValueError("Venue must be at least 2 characters.")
        if len(value) > 200:
            raise ValueError("Venue must be 200 characters or fewer.")
        return value

    @field_validator("start_at")
    @classmethod
    def check_start(cls, value: datetime) -> datetime:
        return _naive(value)

    @field_validator("registration_deadline")
    @classmethod
    def check_deadline(cls, value: Optional[datetime], info: ValidationInfo):
        if value is None:
            return None
        value = _naive(value)
        start = info.data.get("start_at")
        if start is not None and value > start:
            raise ValueError("The registration deadline must be on or before the event start.")
        return value

    @field_validator("capacity")
    @classmethod
    def check_capacity(cls, value: Optional[int]) -> Optional[int]:
        if value is not None and not 1 <= value <= 100000:
            raise ValueError("Capacity must be between 1 and 100000, or empty for no limit.")
        return value

    @field_validator("banner_url")
    @classmethod
    def check_banner(cls, value: Optional[str]) -> Optional[str]:
        if not value:
            return None
        if len(value) > 500:
            raise ValueError("The banner link must be 500 characters or fewer.")
        if not re.fullmatch(r"https?://\S+", value):
            raise ValueError("Enter a valid link starting with http:// or https://")
        return value


class EventCreate(EventBase):
    @field_validator("start_at")
    @classmethod
    def must_be_future(cls, value: datetime) -> datetime:
        if _naive(value) <= datetime.now():
            raise ValueError("The start time must be in the future.")
        return value


class EventUpdate(EventBase):
    pass


class RegistrationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str
    phone: str
    created_at: datetime


class EventRegistrationsOut(BaseModel):
    event_id: int
    event_title: str
    total_registered: int  # everyone registered for this event
    matched: int           # how many match the search
    search: str
    items: List[RegistrationOut]


class DeleteOut(BaseModel):
    message: str
    deleted_registrations: int