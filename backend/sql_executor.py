
import psycopg

from backend.database.connection import create_connection

from backend.database.models import DatabaseConnection

from backend.database.connection_manager import (
    connection_manager,
)

from backend.schema_discovery import get_full_schema

from backend.sql_validator import validate_sql


MAX_ROWS = 100

QUERY_TIMEOUT_MS = 5000


def execute_sql(
    sql: str,
    connection: DatabaseConnection | None = None,
    schema: dict | None = None,
) -> dict:

    if connection is None:
        connection = connection_manager.get_connection("demo")

    try:

        if schema is None:
            schema = get_full_schema(connection)

        allowed_tables = set(schema["tables"].keys())

        allowed_schemas = {"public"}

        valid, message = validate_sql(
            sql=sql,
            allowed_tables=allowed_tables,
            allowed_schemas=allowed_schemas,
        )

        if not valid:
            return {
                "status": "rejected",
                "message": message,
                "data": [],
            }

        with create_connection(connection) as conn:

            with conn.cursor() as cursor:

                cursor.execute(
                    f"SET LOCAL statement_timeout = {QUERY_TIMEOUT_MS}"
                )

                cursor.execute(
                    "SET LOCAL search_path = pg_catalog, public, pg_temp"
                )

                cursor.execute(sql)

                rows = cursor.fetchmany(MAX_ROWS + 1)

                return {
                    "status": "success",
                    "message": "Query executed successfully",
                    "data": rows[:MAX_ROWS],
                    "row_count": min(len(rows), MAX_ROWS),
                    "truncated": len(rows) > MAX_ROWS,
                }

    except psycopg.Error as error:

        error_code = error.sqlstate

        recoverable_errors = {
            "42703": "Undefined column",
            "42P01": "Undefined table",
            "42601": "SQL syntax error",
            "42803": "Grouping error",
            "42883": "Undefined function",
        }

        return {
            "status": "error",
            "message": "Database query failed",
            "error_code": error_code,
            "error_type": recoverable_errors.get(
                error_code,
                "Database error",
            ),
            "retryable": error_code in recoverable_errors,
            "data": [],
        }
