import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.storage import reset_storage


@pytest.fixture
def client() -> TestClient:
    reset_storage()
    return TestClient(app)
