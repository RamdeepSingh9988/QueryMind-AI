
from typing import Literal, Any
from pydantic import BaseModel, Field, ConfigDict

from backend.result_interpreter import InterpretationResponse


class QueryRequest(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid",
    )

    question: str = Field(
        min_length=3,
        max_length=2000,
        description="Natural language database question",
    )

    connection_id: str = Field(
        default="demo",
        min_length=1,
        max_length=100,
        description="Selected database connection ID",
    )


class QueryResponse(BaseModel):

    status: Literal[
        "success",
        "needs_clarification",
        "cannot_answer",
        "rejected",
        "error"
    ]

    question: str

    message: str | None = None

    sql: str | None = None

    original_sql: str | None = None

    data: list[dict[str, Any]] = Field(
        default_factory=list
    )

    row_count: int = 0

    truncated: bool = False

    retry_count: int = 0

    self_corrected: bool = False

    interpretation: InterpretationResponse | None = None

    interpretation_status: Literal[
        "success",
        "error"
    ] | None = None

    error_code: str | None = None

    error_type: str | None = None

    retryable: bool = False
