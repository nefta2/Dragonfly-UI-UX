import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from src.users.constants import UserRole


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    role: UserRole = UserRole.USER


class UserUpdate(BaseModel):
    email: EmailStr | None = None
    password: str | None = Field(default=None, min_length=8)
    role: UserRole | None = None


class ClerkSyncRequest(BaseModel):
    email: EmailStr


class UserResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    email: str
    role: str
    clerk_user_id: str | None = None
    created_at: datetime
    updated_at: datetime
