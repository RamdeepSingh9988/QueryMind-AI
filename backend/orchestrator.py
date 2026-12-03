
from backend.sql_generator import generate_sql
from backend.sql_executor import execute_sql
from backend.sql_corrector import correct_sql
from backend.result_interpreter import interpret_results

from backend.schema_discovery import get_full_schema

from backend.database.connection_manager import (
    connection_manager,
)


def enrich_result(result: dict) -> dict:

    if result["status"] != "success":
        return result

    try:

        interpretation = interpret_results(
            question=result["question"],
            sql=result["sql"],
            data=result["data"],
            truncated=result.get("truncated", False),
        )

        return {
            **result,
            "interpretation": interpretation.model_dump(),
            "interpretation_status": "success",
        }

    except Exception:

        return {
            **result,
            "interpretation": None,
            "interpretation_status": "error",
        }


def process_question(
    question: str,
    connection_id: str = "demo",
) -> dict:

    # Step 1: Resolve database connection

    connection = connection_manager.get_connection(
        connection_id
    )

    # Step 2: Discover schema once

    schema = get_full_schema(connection)

    # Shared request context

    context = {
        "question": question,
        "connection_id": connection_id,
    }

    # Step 3: Generate SQL

    ai_response = generate_sql(
        question=question,
        schema=schema,
    )

    if ai_response.status != "success":

        return {
            **context,
            "status": ai_response.status,
            "message": ai_response.message,
            "sql": None,
            "data": [],
        }

    if not ai_response.sql:

        return {
            **context,
            "status": "error",
            "message": "AI did not generate SQL",
            "data": [],
        }

    # Step 4: Validate and execute SQL

    result = execute_sql(
        sql=ai_response.sql,
        connection=connection,
        schema=schema,
    )

    # Step 5: Self-correction

    if (
        result["status"] == "error"
        and result.get("retryable", False)
    ):

        corrected = correct_sql(
            question=question,
            failed_sql=ai_response.sql,
            error_type=result["error_type"],
            schema=schema,
        )

        if corrected.status != "success":

            return {
                **context,
                "status": corrected.status,
                "message": corrected.message,
                "sql": None,
                "data": [],
                "retry_count": 1,
            }

        if not corrected.sql:

            return {
                **context,
                "status": "error",
                "message": "SQL correction failed",
                "data": [],
                "retry_count": 1,
            }

        # Step 6: Execute corrected SQL

        corrected_result = execute_sql(
            sql=corrected.sql,
            connection=connection,
            schema=schema,
        )

        return enrich_result({
            **context,
            "original_sql": ai_response.sql,
            "sql": corrected.sql,
            "retry_count": 1,
            "self_corrected": (
                corrected_result["status"] == "success"
            ),
            **corrected_result,
        })

    # Step 7: Interpret successful results

    return enrich_result({
        **context,
        "sql": ai_response.sql,
        "retry_count": 0,
        "self_corrected": False,
        **result,
    })
