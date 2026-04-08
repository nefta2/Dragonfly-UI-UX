import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health_check(client: AsyncClient) -> None:
    response = await client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.asyncio
async def test_create_user(client: AsyncClient) -> None:
    response = await client.post(
        "/api/v1/users",
        json={"email": "test@example.com", "password": "password123"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "test@example.com"
    assert "password_hash" not in data
    assert "id" in data


@pytest.mark.asyncio
async def test_list_users(client: AsyncClient) -> None:
    response = await client.get("/api/v1/users")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data
    assert "page" in data


@pytest.mark.asyncio
async def test_get_user_not_found(client: AsyncClient) -> None:
    import uuid
    response = await client.get(f"/api/v1/users/{uuid.uuid4()}")
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_soft_delete_user(client: AsyncClient) -> None:
    # Create a user first
    create_response = await client.post(
        "/api/v1/users",
        json={"email": "delete@example.com", "password": "password123"},
    )
    assert create_response.status_code == 201
    user_id = create_response.json()["id"]

    # Delete the user
    delete_response = await client.delete(f"/api/v1/users/{user_id}")
    assert delete_response.status_code == 204

    # Verify user is not found
    get_response = await client.get(f"/api/v1/users/{user_id}")
    assert get_response.status_code == 404
