from unittest.mock import patch
from fastapi.testclient import TestClient

from backend.main import app


client = TestClient(app)


def test_health():

    response = client.get("/health")

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "healthy"
    assert data["service"] == "QueryMind AI"



@patch("backend.main.process_question")
def test_successful_query(mock_process):

    mock_process.return_value = {
        "status": "success",
        "sql": "SELECT name FROM customers;",
        "data": [
            {"name": "Alice"},
            {"name": "Bob"},
            {"name": "Charlie"}
        ],
        "row_count": 3
    }

    response = client.post(
        "/query",
        json={
            "question": "Show all customers"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "success"
    assert data["row_count"] == 3
    assert data["question"] == "Show all customers"
    assert data["retry_count"] == 0
    assert data["self_corrected"] is False

    mock_process.assert_called_once_with(
    question="Show all customers",
    connection_id="demo",
)



@patch("backend.main.process_question")
def test_invalid_question(mock_process):

    response = client.post(
        "/query",
        json={"question": ""}
    )

    assert response.status_code == 422

    mock_process.assert_not_called()



@patch("backend.main.process_question")
def test_clarification(mock_process):

    mock_process.return_value = {
        "status": "needs_clarification",
        "message": "Do you mean revenue or units sold?"
    }

    response = client.post(
        "/query",
        json={
            "question": "Which products are popular?"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "needs_clarification"
    assert data["sql"] is None
    assert data["data"] == []
    assert data["row_count"] == 0



@patch("backend.main.process_question")
def test_server_error(mock_process):

    mock_process.side_effect = Exception(
        "OpenAI service unavailable"
    )

    response = client.post(
        "/query",
        json={
            "question": "Show all customers"
        }
    )

    assert response.status_code == 500

    assert response.json() == {
        "detail": "Unable to process your question."
    }



@patch("backend.main.get_full_schema")
def test_schema(mock_schema):

    mock_schema.return_value = {
        "tables": {
            "customers": [
                {
                    "column_name": "id",
                    "data_type": "integer"
                }
            ]
        },
        "relationships": []
    }

    response = client.get("/schema")

    assert response.status_code == 200

    data = response.json()

    assert "tables" in data
    assert "customers" in data["tables"]
    assert "relationships" in data

    mock_schema.assert_called_once()



def test_cors():

    response = client.options(
        "/query",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type"
        }
    )

    assert response.status_code == 200

    assert response.headers[
        "access-control-allow-origin"
    ] == "http://localhost:3000"
