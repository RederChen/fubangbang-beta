"""Back up an existing SQLite installation before adding the report table."""
from datetime import datetime, timezone
from pathlib import Path
import sqlite3
from uuid import uuid4

from sqlalchemy import inspect


def backup_before_reporting(engine):
    info = inspect(engine)
    if engine.dialect.name != "sqlite" or not info.has_table("users") or info.has_table("content_reports"):
        return None
    filename = engine.url.database
    if not filename or filename == ":memory:":
        return None
    original = Path(filename).resolve()
    folder = original.parent / ".backups"
    folder.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    target = folder / f"before-reporting-{stamp}-{uuid4().hex[:8]}.sqlite3"
    with sqlite3.connect(original.as_uri() + "?mode=ro", uri=True) as source:
        with sqlite3.connect(target) as backup:
            source.backup(backup)
    return target
