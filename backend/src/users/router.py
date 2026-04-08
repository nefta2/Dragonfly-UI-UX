import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, status

from src.auth.dependencies import get_current_user
from src.core.pagination import PaginatedResponse, PaginationParams
from src.users.dependencies import get_user_service
from src.users.models import User
from src.users.schemas import UserCreate, UserResponse, UserUpdate
from src.users.service import UserService

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=PaginatedResponse[UserResponse])
async def list_users(
    params: Annotated[PaginationParams, Depends()],
    service: Annotated[UserService, Depends(get_user_service)],
    _: Annotated[User, Depends(get_current_user)],
) -> PaginatedResponse[UserResponse]:
    return await service.list_users(params)


@router.post("", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    data: UserCreate,
    service: Annotated[UserService, Depends(get_user_service)],
) -> UserResponse:
    return await service.create_user(data)


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: uuid.UUID,
    service: Annotated[UserService, Depends(get_user_service)],
) -> UserResponse:
    return await service.get_user(user_id)


@router.patch("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: uuid.UUID,
    data: UserUpdate,
    service: Annotated[UserService, Depends(get_user_service)],
) -> UserResponse:
    return await service.update_user(user_id, data)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: uuid.UUID,
    service: Annotated[UserService, Depends(get_user_service)],
) -> None:
    await service.delete_user(user_id)
