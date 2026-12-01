from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./events.db"
    frontend_origin: str = "http://localhost:5173"

    # Admin login. These come from .env, never from the source code.
    admin_username: str = ""
    admin_password_hash: str = ""
    secret_key: str = ""
    token_expire_minutes: int = 60


settings = Settings()