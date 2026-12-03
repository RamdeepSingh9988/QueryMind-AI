
import psycopg

from psycopg.rows import dict_row

from backend.database.models import DatabaseConnection


def create_connection(connection: DatabaseConnection):

    database_url = (
        connection.connection_url.get_secret_value()
    )

    conn = psycopg.connect(
        database_url,
        row_factory=dict_row,
        connect_timeout=5,
    )

    conn.read_only = True

    return conn


def test_connection(
    connection: DatabaseConnection,
) -> None:

    with create_connection(connection) as conn:

        with conn.cursor() as cursor:

            cursor.execute(
                "SET LOCAL statement_timeout = 5000"
            )

            cursor.execute("SELECT 1")

            cursor.fetchone()