import uuid
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.users.constants import UserRole
from src.users.models import User
from src.users.schemas import UserCreate, UserUpdate


class UserRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_by_id(self, user_id: uuid.UUID) -> User | None:
        result = await self._session.execute(
            select(User).where(User.id == user_id, User.deleted_at.is_(None))
        )
        return result.scalar_one_or_none()

    async def get_by_email(self, email: str) -> User | None:
        result = await self._session.execute(
            select(User).where(User.email == email, User.deleted_at.is_(None))
        )
        return result.scalar_one_or_none()

    async def list(self, offset: int = 0, limit: int = 20) -> tuple[list[User], int]:
        query = select(User).where(User.deleted_at.is_(None))
        count_result = await self._session.execute(
            select(func.count()).select_from(query.subquery())
        )
        total = count_result.scalar_one()
        result = await self._session.execute(query.offset(offset).limit(limit))
        return list(result.scalars().all()), total

    async def create(self, data: UserCreate, password_hash: str) -> User:
        user = User(
            email=data.email,
            password_hash=password_hash,
            role=data.role,
        )
        self._session.add(user)
        await self._session.flush()
        await self._session.refresh(user)
        return user

    async def get_by_clerk_id(self, clerk_user_id: str) -> User | None:
        result = await self._session.execute(
            select(User).where(
                User.clerk_user_id == clerk_user_id,
                User.deleted_at.is_(None),
            )
        )
        return result.scalar_one_or_none()

    async def create_clerk_user(self, clerk_user_id: str, email: str) -> User:
        user = User(email=email, clerk_user_id=clerk_user_id, role=UserRole.USER)
        self._session.add(user)
        await self._session.flush()
        await self._session.refresh(user)
        return user

    async def update(self, user: User, data: dict[str, Any]) -> User:
        for key, value in data.items():
            setattr(user, key, value)
        await self._session.flush()
        await self._session.refresh(user)
        return user

    async def soft_delete(self, user: User) -> None:
        from datetime import datetime, timezone

        user.deleted_at = datetime.now(timezone.utc)
        await self._session.flush()
