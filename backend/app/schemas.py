import re
from datetime import datetime
from typing import Optional

from email_validator import EmailNotValidError, validate_email
from pydantic import BaseModel, ConfigDict, field_validator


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