from fastapi import APIRouter, Response, status

from src.auth import service
from src.auth.dependencies import CurrentUserDep
from src.auth.models import User
from src.auth.schemas import AuthResponse, UserLogin, UserRegister, UserResponse, UserUpdate
from src.auth.utils import create_access_token
from src.config import settings
from src.database import DBDep
from src.exceptions import NotFoundError
from src.models import ErrorResponse, OkResponse

router = APIRouter(
    prefix="/api/auth",
    tags=["auth"],
)


def _issue_session_response(response: Response, user: User) -> AuthResponse:
    token = create_access_token(user.id, user.email, user.password_hash)
    response.set_cookie(
        key=settings.AUTH_COOKIE_NAME,
        value=token,
        max_age=settings.AUTH_TOKEN_TTL_SECONDS,
        httponly=True,
        samesite="lax",
        secure=settings.AUTH_COOKIE_SECURE,
        path="/",
    )
    return AuthResponse(user=UserResponse.model_validate(user), token=token)


@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    summary="Create a user account",
    description="Registers a new user account and starts an authenticated session.",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse, "description": "Validation error"},
        status.HTTP_409_CONFLICT: {"model": ErrorResponse, "description": "Email already exists"},
    },
)
async def register(
    payload: UserRegister,
    db: DBDep,
    response: Response,
) -> AuthResponse:
    user = await service.register_user(db, payload)
    return _issue_session_response(response, user)


@router.post(
    "/login",
    status_code=status.HTTP_200_OK,
    summary="Sign in",
    description="Authenticates an existing user and starts an authenticated session.",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse, "description": "Validation error"},
        status.HTTP_401_UNAUTHORIZED: {
            "model": ErrorResponse,
            "description": "Invalid credentials",
        },
    },
)
async def login(
    payload: UserLogin,
    db: DBDep,
    response: Response,
) -> AuthResponse:
    user = await service.authenticate_user(db, payload)
    return _issue_session_response(response, user)


@router.post(
    "/demo",
    status_code=status.HTTP_200_OK,
    summary="Sign in to demo account",
    description="Starts an authenticated session for the seeded Demo User account.",
)
async def login_demo(
    db: DBDep,
    response: Response,
) -> AuthResponse:
    if settings.ENVIRONMENT != "local" or not settings.ENABLE_DEMO_LOGIN:
        raise NotFoundError()
    user = await service.login_demo_user(db)
    return _issue_session_response(response, user)


@router.post(
    "/logout",
    status_code=status.HTTP_200_OK,
    summary="Sign out",
    description="Clears the authenticated session cookie.",
)
async def logout(response: Response) -> OkResponse:
    response.delete_cookie(key=settings.AUTH_COOKIE_NAME, path="/")
    return OkResponse()


@router.get(
    "/me",
    status_code=status.HTTP_200_OK,
    summary="Get current user",
    description="Returns the profile of the authenticated user.",
    responses={
        status.HTTP_401_UNAUTHORIZED: {
            "model": ErrorResponse,
            "description": "Authentication required",
        },
    },
)
async def get_me(current_user: CurrentUserDep) -> UserResponse:
    return UserResponse.model_validate(current_user)


@router.put(
    "/profile",
    status_code=status.HTTP_200_OK,
    summary="Update current user profile",
    description="Updates the authenticated user's display name and optionally password.",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse, "description": "Validation error"},
        status.HTTP_401_UNAUTHORIZED: {
            "model": ErrorResponse,
            "description": "Authentication required",
        },
    },
)
async def update_profile(
    payload: UserUpdate,
    current_user: CurrentUserDep,
    db: DBDep,
    response: Response,
) -> AuthResponse:
    updated = await service.update_user_profile(db, current_user, payload)
    return _issue_session_response(response, updated)
