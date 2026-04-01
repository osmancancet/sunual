import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, String, DateTime, Float, Integer, Text, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import DeclarativeBase, relationship


class Base(DeclarativeBase):
    pass


class Presentation(Base):
    __tablename__ = "presentations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(255), nullable=False, default="Başlıksız Sunum")
    theme = Column(JSON, default=dict)
    metadata_ = Column("metadata", JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    slides = relationship("Slide", back_populates="presentation", cascade="all, delete-orphan")
    source_nodes = relationship(
        "SourceNode", back_populates="presentation", cascade="all, delete-orphan"
    )


class Slide(Base):
    __tablename__ = "slides"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    presentation_id = Column(
        UUID(as_uuid=True), ForeignKey("presentations.id"), nullable=False
    )
    order = Column(Integer, nullable=False, default=0)
    elements = Column(JSON, default=list)
    notes = Column(Text, default="")
    importance_score = Column(Float, default=1.0)
    background = Column(JSON, default=lambda: {"type": "solid", "value": "#1a1a2e"})

    presentation = relationship("Presentation", back_populates="slides")


class SourceNode(Base):
    __tablename__ = "source_nodes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    presentation_id = Column(
        UUID(as_uuid=True), ForeignKey("presentations.id"), nullable=False
    )
    type = Column(String(50), nullable=False)
    title = Column(String(500), nullable=False)
    url = Column(Text)
    snippet = Column(Text, nullable=False)
    retrieved_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    confidence = Column(Float, default=1.0)

    presentation = relationship("Presentation", back_populates="source_nodes")
