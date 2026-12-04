"""Wanted lifecycle and backwards-compatible SQLite upgrade acceptance tests."""
import sqlite3

import pytest
from sqlalchemy import create_engine, inspect, text

from src.database.wanted_migration import needs_wanted_upgrade, upgrade_wanted_schema
from src.database.session import _sqlite_connect_args
from tests.conftest import register_and_login


def publish(client, headers, **fields):
    payload = dict(title="Wanted textbook", category="教材", post_type="WANTED")
    payload.update(fields)
    response = client.post("/api/products", headers=headers, json=payload)
    assert response.status_code == 201, response.text
    return response.json()["data"]


def other_user(client):
    token = register_and_login(client, "another", "another@example.com")
    return {"Authorization": f"Bearer {token}"}


def test_wanted_optional_budget_image_and_contact_privacy(client, auth_header):
    item = publish(client, auth_header)
    assert item["post_type"] == "WANTED" and item["price"] == 0
    assert item["image_url"] == ""
    detail = client.get(f"/api/products/{item['id']}").json()["data"]
    assert detail == item
    assert "email" not in detail["seller"]
    assert client.get(f"/api/products/{item['id']}/contact").status_code == 401
    contact = client.get(f"/api/products/{item['id']}/contact", headers=other_user(client))
    assert contact.status_code == 200
    assert contact.json()["data"]["email"] == "seller@example.com"


def test_default_selling_and_combined_wanted_filter(client, auth_header):
    sale = publish(client, auth_header, post_type="SELLING", price=20)
    legacy_payload = dict(title="Legacy client", category="教材", price=12)
    legacy = client.post("/api/products", headers=auth_header, json=legacy_payload)
    assert legacy.status_code == 201 and legacy.json()["data"]["post_type"] == "SELLING"
    wanted = publish(client, auth_header, price=25.50)
    publish(client, auth_header, category="数码")
    response = client.get("/api/products", params=dict(post_type="WANTED", category="教材",
        keyword="textbook", status="AVAILABLE", page=1, page_size=1))
    assert [p["id"] for p in response.json()["data"]] == [wanted["id"]]
    selling = client.get("/api/products?post_type=SELLING").json()["data"]
    assert sale["id"] in [p["id"] for p in selling]
    assert all(p["post_type"] == "SELLING" for p in selling)
    assert client.get("/api/products?post_type=UNKNOWN").status_code == 422


def test_wanted_reference_cover_can_be_saved_and_cleared(client, auth_header):
    item = publish(client, auth_header, image_url="/api/uploads/reference.png")
    route = f"/api/products/{item['id']}"
    assert client.get(route).json()["data"]["image_url"] == "/api/uploads/reference.png"
    cleared = client.put(route, headers=auth_header, json={"image_url": ""})
    assert cleared.status_code == 200 and cleared.json()["data"]["image_url"] == ""
    assert client.get(route).json()["data"]["image_url"] == ""


def test_legacy_wanted_brand_url_is_not_rewritten_on_read(client, auth_header):
    legacy = publish(client, auth_header, image_url="/assets/images/logo_brand_transparent.png")
    assert client.get(f"/api/products/{legacy['id']}").json()["data"]["image_url"] == legacy["image_url"]


@pytest.mark.parametrize("price", [0, -1, None, "1.001", "NaN"])
def test_selling_invalid_price_rejected(client, auth_header, price):
    assert client.post("/api/products", headers=auth_header, json=dict(
        title="Selling", category="教材", price=price)).status_code == 422


def test_selling_omitted_price_rejected(client, auth_header):
    assert client.post("/api/products", headers=auth_header,
        json=dict(title="Selling", category="教材")).status_code == 422


@pytest.mark.parametrize("status", ["RESERVED", "SOLD"])
def test_wanted_disallows_sale_status_in_both_endpoints(client, auth_header, status):
    item = publish(client, auth_header)
    route = f"/api/products/{item['id']}"
    assert client.patch(route + "/status", headers=auth_header, json={"status": status}).status_code == 422
    assert client.put(route, headers=auth_header, json={"status": status, "title": "Must not save"}).status_code == 422
    saved = client.get(route).json()["data"]
    assert saved["status"] == "AVAILABLE" and saved["title"] == item["title"]


def test_wanted_owner_edit_close_reopen_delete(client, auth_header):
    item = publish(client, auth_header)
    route = f"/api/products/{item['id']}"
    for price in [25.50, 0]:
        saved = client.put(route, headers=auth_header, json={"price": price, "description": "Updated"})
        assert saved.status_code == 200 and saved.json()["data"]["price"] == price
    for status in ["OFFLINE", "AVAILABLE"]:
        saved = client.patch(route + "/status", headers=auth_header, json={"status": status})
        assert saved.status_code == 200 and saved.json()["data"]["status"] == status
    assert client.put(route, headers=auth_header, json={"post_type": "SELLING"}).status_code == 422
    assert client.delete(route, headers=auth_header).status_code == 200
    assert client.get(route).status_code == 404


def test_wanted_nonowner_cannot_mutate(client, auth_header):
    item = publish(client, auth_header)
    route = f"/api/products/{item['id']}"
    other = other_user(client)
    assert client.put(route, headers=other, json={"price": 1}).status_code == 403
    assert client.patch(route + "/status", headers=other, json={"status": "OFFLINE"}).status_code == 403
    assert client.delete(route, headers=other).status_code == 403


def test_wanted_cannot_enter_reservation_flow(client, auth_header):
    item = publish(client, auth_header)
    other = other_user(client)
    response = client.post(f"/api/products/{item['id']}/transactions", headers=other, json={})
    assert response.status_code == 400, response.text
    assert client.get("/api/transactions", headers=other).json()["data"] == []


@pytest.mark.parametrize("payload", [{"price": None}, {"category": None}, {"category": " "},
    {"image_url": None}, {"status": None}, {"post_typ": "WANTED"}])
def test_wanted_invalid_update_is_atomic(client, auth_header, payload):
    item = publish(client, auth_header, price=20)
    route = f"/api/products/{item['id']}"
    response = client.put(route, headers=auth_header, json={**payload, "description": "Do not persist"})
    assert response.status_code == 422
    assert client.get(route).json()["data"]["description"] is None


def legacy_database(tmp_path):
    database = tmp_path / "legacy.sqlite3"
    engine = create_engine(f"sqlite:///{database}")
    with engine.begin() as connection:
        connection.execute(text("CREATE TABLE products (id INTEGER PRIMARY KEY, title TEXT, price NUMERIC, status TEXT)"))
        connection.execute(text("INSERT INTO products VALUES (7, 'Old textbook', 20.50, 'SOLD'), (9, 'Old lamp', 12, 'AVAILABLE')"))
        connection.execute(text("CREATE TABLE users (id INTEGER PRIMARY KEY, password_hash TEXT)"))
        connection.execute(text("INSERT INTO users VALUES (2, 'unchanged-hash')"))
    return engine, database


def test_legacy_upgrade_backs_up_and_preserves_rows_idempotently(tmp_path):
    engine, database = legacy_database(tmp_path)
    assert needs_wanted_upgrade(engine)
    saved = upgrade_wanted_schema(engine)
    assert saved.is_file()
    with sqlite3.connect(saved) as backup:
        assert "post_type" not in {c[1] for c in backup.execute("PRAGMA table_info(products)")}
        assert backup.execute("SELECT * FROM products ORDER BY id").fetchall() == [
            (7, "Old textbook", 20.5, "SOLD"), (9, "Old lamp", 12, "AVAILABLE")]
    with engine.connect() as connection:
        assert connection.execute(text("SELECT id, post_type, status FROM products ORDER BY id")).all() == [
            (7, "SELLING", "SOLD"), (9, "SELLING", "AVAILABLE")]
        assert connection.execute(text("SELECT password_hash FROM users")).scalar_one() == "unchanged-hash"
    assert "ix_products_post_type" in {index["name"] for index in inspect(engine).get_indexes("products")}
    assert upgrade_wanted_schema(engine) is None
    assert len(list(database.parent.glob(".backups/*.sqlite3"))) == 1
    engine.dispose()


def test_backup_failure_prevents_schema_change(tmp_path, monkeypatch):
    engine, _ = legacy_database(tmp_path)
    def fail(*args, **kwargs):
        raise OSError("Simulated backup failure")
    monkeypatch.setattr(sqlite3, "connect", fail)
    with pytest.raises(OSError):
        upgrade_wanted_schema(engine)
    assert needs_wanted_upgrade(engine)
    engine.dispose()


def test_absolute_sqlite_parent_created_for_fresh_package(tmp_path):
    database = tmp_path / "missing" / "data" / "app.db"
    assert _sqlite_connect_args(f"sqlite:///{database}") == {"check_same_thread": False}
    assert database.parent.is_dir() and not database.exists()


def test_backup_fingerprints_support_legacy_and_new_type(tmp_path):
    from sqlalchemy.orm import Session
    from src.database.base import Base
    from src.models import Product, User
    from tools.db_admin import snapshot
    engine = create_engine(f"sqlite:///{tmp_path / 'full-legacy.db'}")
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        user = User(username="legacy", email="legacy@example.com", password_hash="unchanged")
        db.add(user)
        db.flush()
        db.add(Product(seller_id=user.id, title="Legacy book", price=20.5, category="教材"))
        db.commit()
    with engine.begin() as connection:
        connection.execute(text("DROP INDEX ix_products_post_type"))
        connection.execute(text("ALTER TABLE products DROP COLUMN post_type"))
    with engine.connect() as connection:
        original = snapshot(connection)
    upgrade_wanted_schema(engine)
    with engine.connect() as connection:
        assert snapshot(connection, include_post_type=False) == original
        assert snapshot(connection)["products"] != original["products"]
    engine.dispose()
