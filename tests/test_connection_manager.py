
import pytest

from backend.database.connection_manager import (
    connection_manager,
)


def test_demo_database_exists():

    connection = connection_manager.get_connection(
        "demo"
    )

    assert connection.id == "demo"

    assert connection.name == "QueryMind Demo"

    assert connection.database_type == "postgresql"


def test_list_connections():

    connections = connection_manager.list_connections()

    assert len(connections) >= 1

    assert any(
        connection.id == "demo"
        for connection in connections
    )


def test_connection_credentials_not_exposed():

    connections = connection_manager.list_connections()

    for connection in connections:

        public_data = connection.model_dump()

        assert "connection_url" not in public_data


def test_invalid_connection():

    with pytest.raises(
        ValueError,
        match="Database connection not found"
    ):

        connection_manager.get_connection(
            "unknown"
        )
