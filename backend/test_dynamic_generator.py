
from pprint import pprint

from backend.database.connection_manager import (
    connection_manager,
)

from backend.schema_discovery import get_full_schema

from backend.sql_executor import execute_sql


connection = connection_manager.get_connection("demo")

schema = get_full_schema(connection)


print("\n--- Test 1: Valid query ---")

pprint(
    execute_sql(
        sql="SELECT name FROM customers",
        connection=connection,
        schema=schema,
    )
)


print("\n--- Test 2: Unknown table ---")

pprint(
    execute_sql(
        sql="SELECT * FROM employees",
        connection=connection,
        schema=schema,
    )
)


print("\n--- Test 3: Dangerous query ---")

pprint(
    execute_sql(
        sql="DELETE FROM customers",
        connection=connection,
        schema=schema,
    )
)


print("\n--- Test 4: Invalid column ---")

pprint(
    execute_sql(
        sql="SELECT phone_number FROM customers",
        connection=connection,
        schema=schema,
    )
)
