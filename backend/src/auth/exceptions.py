from src.auth.constants import ErrorCode
from src.exceptions import ConflictError, UnauthorizedError


class InvalidCredentialsError(UnauthorizedError):
    detail = ErrorCode.INVALID_CREDENTIALS


class DuplicateEmailError(ConflictError):
    detail = ErrorCode.DUPLICATE_EMAIL
