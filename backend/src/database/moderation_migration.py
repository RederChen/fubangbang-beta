"""Require a consistent backup before adding review tables to existing SQLite."""
from datetime import datetime, timezone
from pathlib import Path
import sqlite3
from uuid import uuid4

from sqlalchemy import inspect


def backup_before_moderation(engine):
    info = inspect(engine)
    if engine.dialect.name != "sqlite" or not info.has_table("users"):
        return None
    if all(info.has_table(name) for name in ["moderation_targets", "report_decisions", "moderation_audit"]):
        return None
    filename = engine.url.database
    if not filename or filename == ":memory:":
        return None
    original = Path(filename).resolve()
    folder = original.parent / ".backups"
    folder.mkdir(parents=True, exist_ok=True)
    name = f"before-moderation-{datetime.now(timezone.utc):%Y%m%dT%H%M%SZ}-{uuid4().hex[:8]}.sqlite3"
    target = folder / name
    with sqlite3.connect(original.as_uri() + "?mode=ro", uri=True) as source:
        with sqlite3.connect(target) as backup:
            source.backup(backup)
    return target
