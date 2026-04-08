import uuid

from src.core.security import hash_password
from src.users.exceptions import UserAlreadyExistsException, UserNotFoundException
from src.users.repository import UserRepository
from src.users.schemas import UserCreate, UserResponse, UserUpdate
from src.core.pagination import PaginatedResponse, PaginationParams


class UserService:
    def __init__(self, repository: UserRepository) -> None:
        self._repo = repository

    async def list_users(self, params: PaginationParams) -> PaginatedResponse[UserResponse]:
        users, total = await self._repo.list(offset=params.offset, limit=params.size)
        return PaginatedResponse.create(
            items=[UserResponse.model_validate(u) for u in users],
            total=total,
            params=params,
        )

    async def get_user(self, user_id: uuid.UUID) -> UserResponse:
        user = await self._repo.get_by_id(user_id)
        if user is None:
            raise UserNotFoundException()
        return UserResponse.model_validate(user)

    async def create_user(self, data: UserCreate) -> UserResponse:
        existing = await self._repo.get_by_email(data.email)
        if existing is not None:
            raise UserAlreadyExistsException()
        password_hash = hash_password(data.password)
        user = await self._repo.create(data, password_hash)
        return UserResponse.model_validate(user)

    async def update_user(self, user_id: uuid.UUID, data: UserUpdate) -> UserResponse:
        user = await self._repo.get_by_id(user_id)
        if user is None:
            raise UserNotFoundException()
        update_data = data.model_dump(exclude_unset=True)
        if "password" in update_data:
            update_data["password_hash"] = hash_password(update_data.pop("password"))
        user = await self._repo.update(user, update_data)
        return UserResponse.model_validate(user)

    async def delete_user(self, user_id: uuid.UUID) -> None:
        user = await self._repo.get_by_id(user_id)
        if user is None:
            raise UserNotFoundException()
        await self._repo.soft_delete(user)

    async def sync_clerk_user(self, clerk_user_id: str, email: str) -> UserResponse:
        """Upsert a Clerk-authenticated user into the local database."""
        user = await self._repo.get_by_clerk_id(clerk_user_id)
        if user is None:
            existing = await self._repo.get_by_email(email)
            if existing is not None:
                user = await self._repo.update(existing, {"clerk_user_id": clerk_user_id})
            else:
                user = await self._repo.create_clerk_user(clerk_user_id, email)
        return UserResponse.model_validate(user)
