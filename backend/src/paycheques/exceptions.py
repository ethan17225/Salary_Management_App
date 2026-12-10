from fastapi import status

from src.exceptions import AppError, ConflictError, NotFoundError
from src.paycheques.constants import MAX_UPLOAD_BYTES, ErrorCode


class UnsupportedFileType(AppError):
    status_code = status.HTTP_415_UNSUPPORTED_MEDIA_TYPE
    detail = "Unsupported file. Upload a CSV, TSV, XLSX, PDF, PNG, JPG, or WEBP file."


class FileTooLarge(AppError):
    status_code = status.HTTP_413_CONTENT_TOO_LARGE
    detail = f"Files must be {MAX_UPLOAD_BYTES // (1024 * 1024)} MB or smaller."


class PaychequeNotFound(NotFoundError):
    detail = ErrorCode.PAYCHEQUE_NOT_FOUND


class InvalidSourceReference(ConflictError):
    detail = ErrorCode.SOURCE_DOES_NOT_EXIST


class BatchHasCompletedSplitsError(ConflictError):
    def __init__(self, completed_split_count: int) -> None:
        self.completed_split_count = completed_split_count
        noun = "transfer is" if completed_split_count == 1 else "transfers are"
        super().__init__(
            f"{completed_split_count} {noun} already marked moved in this import batch."
        )

