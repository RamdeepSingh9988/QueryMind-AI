
from backend.database.connection import create_connection

from backend.database.models import DatabaseConnection

from backend.database.connection_manager import (
    connection_manager,
)


def get_tables(
    connection: DatabaseConnection | None = None,
):

    connection = connection or (
        connection_manager.get_connection("demo")
    )

    with create_connection(connection) as conn:

        with conn.cursor() as cursor:

            cursor.execute("""
                SELECT table_name
                FROM information_schema.tables
                WHERE table_schema = 'public'
                AND table_type = 'BASE TABLE'
                ORDER BY table_name
            """)

            return [
                row["table_name"]
                for row in cursor.fetchall()
            ]


def get_columns(
    table_name: str,
    connection: DatabaseConnection | None = None,
):

    connection = connection or (
        connection_manager.get_connection("demo")
    )

    with create_connection(connection) as conn:

        with conn.cursor() as cursor:

            cursor.execute("""
                SELECT
                    column_name AS name,
                    data_type AS type
                FROM information_schema.columns
                WHERE table_schema = 'public'
                AND table_name = %s
                ORDER BY ordinal_position
            """, (table_name,))

            return cursor.fetchall()


def get_database_schema(
    connection: DatabaseConnection | None = None,
):

    connection = connection or (
        connection_manager.get_connection("demo")
    )

    tables = get_tables(connection)

    return {
        table: get_columns(table, connection)
        for table in tables
    }


def get_foreign_keys(
    connection: DatabaseConnection | None = None,
):

    connection = connection or (
        connection_manager.get_connection("demo")
    )

    with create_connection(connection) as conn:

        with conn.cursor() as cursor:

            cursor.execute("""
                SELECT
                    source_table.relname AS table,
                    source_column.attname AS column,
                    target_table.relname AS references_table,
                    target_column.attname AS references_column

                FROM pg_constraint AS constraint_info

                JOIN pg_class AS source_table
                    ON source_table.oid = constraint_info.conrelid

                JOIN pg_class AS target_table
                    ON target_table.oid = constraint_info.confrelid

                JOIN pg_namespace AS source_schema
                    ON source_schema.oid = source_table.relnamespace

                JOIN pg_namespace AS target_schema
                    ON target_schema.oid = target_table.relnamespace

                CROSS JOIN LATERAL
                    unnest(
                        constraint_info.conkey,
                        constraint_info.confkey
                    ) AS keys(source_key, target_key)

                JOIN pg_attribute AS source_column
                    ON source_column.attrelid = source_table.oid
                    AND source_column.attnum = keys.source_key

                JOIN pg_attribute AS target_column
                    ON target_column.attrelid = target_table.oid
                    AND target_column.attnum = keys.target_key

                WHERE constraint_info.contype = 'f'
                    AND source_schema.nspname = 'public'
                    AND target_schema.nspname = 'public'

                    AND has_table_privilege(
                        source_table.oid, 'SELECT'
                    )

                    AND has_table_privilege(
                        target_table.oid, 'SELECT'
                    )
            """)

            return cursor.fetchall()


def get_full_schema(
    connection: DatabaseConnection | None = None,
):

    connection = connection or (
        connection_manager.get_connection("demo")
    )

    return {
        "tables": get_database_schema(connection),
        "relationships": get_foreign_keys(connection),
    }
