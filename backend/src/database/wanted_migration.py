"""Add the wanted discriminator without rewriting existing products."""
from datetime import datetime, timezone
from pathlib import Path
import sqlite3
from uuid import uuid4

from sqlalchemy import inspect, text


def needs_wanted_upgrade(engine) -> bool:
    info = inspect(engine)
    return info.has_table("products") and "post_type" not in {c["name"] for c in info.get_columns("products")}


def upgrade_wanted_schema(engine, *, postgres_backup_confirmed=False):
    if not needs_wanted_upgrade(engine):
        return None
    backup = None
    if engine.dialect.name == "sqlite":
        filename = engine.url.database
        if filename and filename != ":memory:":
            original = Path(filename).resolve()
            folder = original.parent / ".backups"
            folder.mkdir(parents=True, exist_ok=True)
            stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
            backup = folder / f"before-wanted-{stamp}-{uuid4().hex[:8]}.sqlite3"
            # A consistent SQLite backup must succeed before any DDL is issued.
            with sqlite3.connect(original.as_uri() + "?mode=ro", uri=True) as source:
                with sqlite3.connect(backup) as destination:
                    source.backup(destination)
    elif engine.dialect.name == "postgresql":
        if not postgres_backup_confirmed:
            raise RuntimeError("Existing PostgreSQL schema needs an explicit backed-up upgrade: python -m tools.db_admin upgrade-wanted --output <private-backup-directory>")
    else:
        raise RuntimeError("Wanted migration supports SQLite and PostgreSQL only")
    with engine.begin() as connection:
        if engine.dialect.name == "postgresql":
            connection.execute(text("ALTER TABLE products ADD COLUMN IF NOT EXISTS post_type VARCHAR(7) NOT NULL DEFAULT 'SELLING'"))
        else:
            connection.execute(text("ALTER TABLE products ADD COLUMN post_type VARCHAR(7) NOT NULL DEFAULT 'SELLING'"))
        connection.execute(text("CREATE INDEX IF NOT EXISTS ix_products_post_type ON products (post_type)"))
    return backup
