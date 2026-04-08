from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, status

from src.core.clerk import verify_clerk_token
from src.users.dependencies import get_user_service
from src.users.schemas import ClerkSyncRequest, UserResponse
from src.users.service import UserService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/sync", response_model=UserResponse)
async def sync_clerk_user(
    data: ClerkSyncRequest,
    authorization: Annotated[str, Header()],
    service: Annotated[UserService, Depends(get_user_service)],
) -> UserResponse:
    """Verify Clerk JWT and upsert the user in the local database."""
    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization header format",
        )
    token = authorization.removeprefix("Bearer ")
    payload = await verify_clerk_token(token)
    clerk_user_id: str | None = payload.get("sub")
    if not clerk_user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token missing subject",
        )
    return await service.sync_clerk_user(clerk_user_id=clerk_user_id, email=data.email)
