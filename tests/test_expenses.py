from fastapi.testclient import TestClient


def test_create_get_and_delete_expense(client: TestClient) -> None:
    created = client.post("/expenses", json={"description": "Simit", "amount": 15})
    assert created.status_code == 201
    expense_id = created.json()["id"]

    fetched = client.get(f"/expenses/{expense_id}")
    assert fetched.json() == {
        "id": expense_id,
        "description": "Simit",
        "amount": 15.0,
        "category": "other",
    }

    assert client.delete(f"/expenses/{expense_id}").status_code == 204
    assert client.get(f"/expenses/{expense_id}").status_code == 404
