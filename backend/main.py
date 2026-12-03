
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import logging
from backend.api_models import QueryRequest, QueryResponse
from backend.orchestrator import process_question
from backend.schema_discovery import get_full_schema
from backend.database.connection_manager import (
    connection_manager
)
from backend.database.models import DatabaseInfo
import os
import psycopg
from fastapi import Response

from backend.database.models import (
    DatabaseConnectionRequest,
    DatabaseInfo,
)


logger = logging.getLogger(__name__)
app = FastAPI(
    title="QueryMind AI",
    description="AI-powered natural language to SQL platform",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"]
)


@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "service": "QueryMind AI",
        "version": "1.0.0"
    }


@app.get("/schema")
def database_schema(
    connection_id: str = Query(
        default="demo",
        min_length=1,
        max_length=100,
    ),
):

    try:
        connection = connection_manager.get_connection(
            connection_id
        )

    except ValueError:
        raise HTTPException(
            status_code=404,
            detail="Database connection not found",
        )

    return get_full_schema(connection)

@app.get(
    "/databases",
    response_model=list[DatabaseInfo]
)
def list_databases():

    return connection_manager.list_connections()



@app.post("/query", response_model=QueryResponse)
def query_database(request: QueryRequest):

    try:

        connection_manager.get_connection(
            request.connection_id
        )

    except ValueError:

        raise HTTPException(
            status_code=404,
            detail="Database connection not found",
        )

    try:

        result = process_question(
            question=request.question,
            connection_id=request.connection_id,
        )

        return QueryResponse(
            **{
                **result,
                "question": request.question,
                "connection_id": request.connection_id,
            }
        )

    except Exception:

        logger.exception("Query processing failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to process your question.",
        )

def require_custom_connections_enabled():

    if os.getenv("ENABLE_CUSTOM_CONNECTIONS") != "true":

        raise HTTPException(
            status_code=403,
            detail="Custom database connections are disabled",
        )



@app.post(
    "/databases",
    response_model=DatabaseInfo,
    status_code=201,
)
def register_database(
    request: DatabaseConnectionRequest,
):

    require_custom_connections_enabled()

    try:

        return connection_manager.register_connection(
            request
        )

    except (psycopg.Error, ValueError):

        raise HTTPException(
            status_code=400,
            detail="Unable to connect to PostgreSQL. "
                   "Check your connection details.",
        )



@app.delete(
    "/databases/{connection_id}",
    status_code=204,
)
def remove_database(connection_id: str):

    require_custom_connections_enabled()

    if connection_id == "demo":

        raise HTTPException(
            status_code=400,
            detail="Demo database cannot be removed",
        )

    try:

        connection_manager.remove_connection(
            connection_id
        )

    except ValueError:

        raise HTTPException(
            status_code=404,
            detail="Database connection not found",
        )

    return Response(status_code=204)
    