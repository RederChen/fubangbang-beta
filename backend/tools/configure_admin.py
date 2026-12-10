"""Local maintainer-only role configuration. Never grants a role via HTTP."""
import argparse
from pathlib import Path
import re
import tempfile
import os

from sqlalchemy import inspect, select

from src.config.settings import settings
from src.database.session import SessionLocal, engine
from src.models.user import User


def write_ids(path: Path, ids: set[int]):
    text = path.read_text(encoding="utf-8") if path.exists() else ""
    value = "CAMPUSLINK_ADMIN_USER_IDS=" + ",".join(map(str, sorted(ids)))
    pattern = r"(?im)^\s*CAMPUSLINK_ADMIN_USER_IDS\s*=.*$"
    text = re.sub(pattern, value, text) if re.search(pattern, text) else text.rstrip() + "\n" + value + "\n"
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as temp:
        temp.write(text)
        temporary = Path(temp.name)
    os.replace(temporary, path)


def main():
    parser = argparse.ArgumentParser(description="Configure administrator access for an existing account")
    parser.add_argument("--username")
    parser.add_argument("--revoke", action="store_true")
    args = parser.parse_args()
    if not inspect(engine).has_table("users"):
        raise SystemExit("Start the application and register a separate reviewer account first.")
    username = args.username or input("Existing reviewer username / 输入已有审核账号用户名: ").strip()
    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.username == username, User.is_active.is_(True)))
        if not user:
            raise SystemExit("Active account not found. Register it in the application first.")
        ids = settings.admin_id_set
        if args.revoke:
            ids.discard(user.id)
        else:
            ids.add(user.id)
        write_ids(Path(__file__).resolve().parents[1] / ".env", ids)
        print(f"Administrator {'revoked' if args.revoke else 'granted'}: {user.username} (ID {user.id}).")
        print("Stop and restart the backend, then sign in to this account: Profile > Report review.")
        print("The database and existing content were not modified. No shared administrator password is provided.")


if __name__ == "__main__":
    main()
