class FieldValidationError(Exception):
    """Raised for rule violations that belong to specific form fields."""

    def __init__(self, errors: dict):
        self.errors = errors