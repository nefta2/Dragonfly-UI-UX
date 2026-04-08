import uuid
from unittest.mock import AsyncMock, MagicMock

import pytest

from src.users.constants import UserRole
from src.users.exceptions import UserAlreadyExistsException, UserNotFoundException
from src.users.models import User
from src.users.repository import UserRepository
from src.users.schemas import UserCreate, UserUpdate
from src.users.service import UserService
from src.core.pagination import PaginationParams


def make_user(email: str = "test@example.com") -> User:
    user = MagicMock(spec=User)
    user.id = uuid.uuid4()
    user.email = email
    user.role = UserRole.USER
    user.password_hash = "hashed"
    from datetime import datetime, timezone
    user.created_at = datetime.now(timezone.utc)
    user.updated_at = datetime.now(timezone.utc)
    user.deleted_at = None
    return user


@pytest.fixture
def mock_repo() -> UserRepository:
    repo = AsyncMock(spec=UserRepository)
    return repo


@pytest.fixture
def service(mock_repo: UserRepository) -> UserService:
    return UserService(mock_repo)


@pytest.mark.asyncio
async def test_create_user_success(service: UserService, mock_repo: AsyncMock) -> None:
    mock_repo.get_by_email.return_value = None
    user = make_user("new@example.com")
    mock_repo.create.return_value = user

    data = UserCreate(email="new@example.com", password="password123")
    result = await service.create_user(data)

    assert result.email == "new@example.com"
    mock_repo.create.assert_called_once()


@pytest.mark.asyncio
async def test_create_user_duplicate_email(service: UserService, mock_repo: AsyncMock) -> None:
    mock_repo.get_by_email.return_value = make_user("existing@example.com")

    data = UserCreate(email="existing@example.com", password="password123")
    with pytest.raises(UserAlreadyExistsException):
        await service.create_user(data)


@pytest.mark.asyncio
async def test_get_user_not_found(service: UserService, mock_repo: AsyncMock) -> None:
    mock_repo.get_by_id.return_value = None

    with pytest.raises(UserNotFoundException):
        await service.get_user(uuid.uuid4())
