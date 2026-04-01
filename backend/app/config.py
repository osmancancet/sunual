from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://sunuproje:sunuproje_dev@localhost:5432/sunuproje"
    redis_url: str = "redis://localhost:6379"

    openai_api_key: str = ""
    anthropic_api_key: str = ""
    google_api_key: str = ""

    pinecone_api_key: str = ""
    pinecone_index: str = "sunuproje"

    cors_origins: list[str] = [
        "http://localhost:3000",
        "http://localhost:3004",
        "http://localhost:3001",
    ]

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
