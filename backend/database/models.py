
from typing import Literal
from pydantic import BaseModel, Field, SecretStr
from urllib.parse import urlsplit
from pydantic import field_validator, ConfigDict


class DatabaseConnection(BaseModel):

    id: str

    name: str

    database_type: Literal["postgresql"] = "postgresql"

    connection_url: SecretStr

    allowed_schemas: list[str] = Field(
        default_factory=lambda: ["public"]
    )


class DatabaseInfo(BaseModel):

    id: str

    name: str

    database_type: Literal["postgresql"]

    allowed_schemas: list[str]



class DatabaseConnectionRequest(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid",
    )

    name: str = Field(
        min_length=2,
        max_length=100,
    )

    connection_url: SecretStr

    @field_validator("connection_url")
    @classmethod
    def validate_connection_url(
        cls,
        value: SecretStr,
    ) -> SecretStr:

        url = value.get_secret_value()

        if len(url) > 4096:
            raise ValueError("Connection URL is too long")

        parsed = urlsplit(url)

        if parsed.scheme not in {
            "postgresql",
            "postgres",
        }:
            raise ValueError(
                "Only PostgreSQL connections are supported"
            )

        if not parsed.hostname:
            raise ValueError(
                "Database hostname is required"
            )

        if not parsed.path.strip("/"):
            raise ValueError(
                "Database name is required"
            )

        return value
