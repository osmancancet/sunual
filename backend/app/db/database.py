"""Database connection — lazy initialization.

PostgreSQL çalışmıyorsa backend yine de ayağa kalkar.
DB ihtiyaç olduğunda (get_db çağrıldığında) bağlantı dener.
"""

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from app.config import settings

_engine = None
_async_session = None


def _get_engine():
    global _engine
    if _engine is None:
        _engine = create_async_engine(settings.database_url, echo=False, pool_pre_ping=True)
    return _engine


def _get_session_factory():
    global _async_session
    if _async_session is None:
        _async_session = async_sessionmaker(
            _get_engine(), class_=AsyncSession, expire_on_commit=False
        )
    return _async_session


async def get_db():
    session_factory = _get_session_factory()
    async with session_factory() as session:
        yield session
