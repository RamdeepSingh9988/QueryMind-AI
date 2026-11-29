
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import logging
from backend.api_models import QueryRequest, QueryResponse
from backend.orchestrator import process_question
from backend.schema_discovery import get_full_schema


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
    allow_methods=["GET", "POST"],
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
def database_schema():

    return get_full_schema()



@app.post("/query", response_model=QueryResponse)
def query_database(request: QueryRequest):

    try:

        result = process_question(request.question)

        return QueryResponse(
            **{
                **result,
                "question": request.question
            }
        )

    except Exception:

        logger.exception("Query processing failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to process your question."
        )
