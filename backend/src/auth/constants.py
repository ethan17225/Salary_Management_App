from enum import StrEnum

DEMO_USER_EMAIL = "demo@payday.local"
SHOWCASE_DEMO_EMAIL = "alex@payday.local"
DEMO_USER_NAME = "Demo User"
DEMO_USER_PASSWORD = "payday123"

MIN_PASSWORD_LENGTH = 8
MAX_PASSWORD_LENGTH = 128
MAX_USER_NAME_LENGTH = 80
MAX_EMAIL_LENGTH = 254
IMPERSONATION_TOKEN_TTL_SECONDS = 60 * 60 * 2


class UserRole(StrEnum):
    USER = "USER"
    DEVELOPER = "DEVELOPER"
    ADMIN = "ADMIN"


class ErrorCode(StrEnum):
    AUTH_REQUIRED = "Authentication required."
    INVALID_CREDENTIALS = "Invalid email or password."
    DUPLICATE_EMAIL = "An account with that email already exists."
    NAME_REQUIRED = "Name is required."
    NAME_TOO_LONG = f"Name must be {MAX_USER_NAME_LENGTH} characters or fewer."
    INVALID_EMAIL = "Enter a valid email address."
    EMAIL_TOO_LONG = f"Email must be {MAX_EMAIL_LENGTH} characters or fewer."
    PASSWORD_TOO_SHORT = f"Password must be at least {MIN_PASSWORD_LENGTH} characters."
    PASSWORD_TOO_LONG = f"Password must be {MAX_PASSWORD_LENGTH} characters or fewer."
    CURRENT_PASSWORD_REQUIRED = "Enter your current password to set a new password."
    CURRENT_PASSWORD_INCORRECT = "Current password is incorrect."
    ACCOUNT_SUSPENDED = "Your account has been suspended. Contact an administrator."
    REGISTRATION_DISABLED = "New account registration is currently disabled."
    MAINTENANCE_MODE = "ChequeMate is currently undergoing maintenance."
    FORBIDDEN = "You do not have permission to perform this action."
