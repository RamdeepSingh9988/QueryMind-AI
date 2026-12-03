
import os
from dotenv import load_dotenv
from uuid import uuid4
from backend.database.connection import test_connection
from backend.database.models import DatabaseConnectionRequest
from backend.database.models import (
    DatabaseConnection,
    DatabaseInfo,
)

load_dotenv()


class ConnectionManager:


    def register_connection(
        self,
        request: DatabaseConnectionRequest,
    ) -> DatabaseInfo:

        connection = DatabaseConnection(
            id=str(uuid4()),
            name=request.name,
            connection_url=request.connection_url,
            allowed_schemas=["public"],
        )

        # Verify connection before saving

        test_connection(connection)

        # Register only after successful connection

        self._connections[connection.id] = connection

        return DatabaseInfo(
            id=connection.id,
            name=connection.name,
            database_type=connection.database_type,
            allowed_schemas=connection.allowed_schemas,
        )


    
    def remove_connection(
        self,
        connection_id: str,
    ) -> None:

        if connection_id == "demo":

            raise ValueError(
                "Demo database cannot be removed"
            )

        if connection_id not in self._connections:

            raise ValueError(
                "Database connection not found"
            )

        del self._connections[connection_id]



    def __init__(self):

        self._connections: dict[
            str, DatabaseConnection
        ] = {}

        self._register_demo_database()

    def _register_demo_database(self):

        database_url = os.getenv("DATABASE_URL")

        if not database_url:
            raise RuntimeError(
                "DATABASE_URL is not configured"
            )

        connection = DatabaseConnection(
            id="demo",
            name="QueryMind Demo",
            connection_url=database_url,
            allowed_schemas=["public"],
        )

        self._connections[connection.id] = connection

    def get_connection(
        self,
        connection_id: str = "demo",
    ) -> DatabaseConnection:

        connection = self._connections.get(
            connection_id
        )

        if connection is None:
            raise ValueError(
                "Database connection not found"
            )

        return connection

    def list_connections(self) -> list[DatabaseInfo]:

        return [
            DatabaseInfo(
                id=connection.id,
                name=connection.name,
                database_type=connection.database_type,
                allowed_schemas=connection.allowed_schemas,
            )
            for connection in self._connections.values()
        ]


connection_manager = ConnectionManager()
