"""Sprint 2 contract, authorization, filtering and upgrade acceptance."""
import pytest
from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import Session

from src.database import init_db
from src.database.base import Base
from src.database.session import configure_sqlite_engine
from src.models import Product, User
from src.models.tag import Tag
from src.services.tag_service import seed_tags
from tests.conftest import register_and_login


def catalog(client):
    response = client.get('/api/tags')
    assert response.status_code == 200
    return response.json()['data']


def product(client, headers, **values):
    payload = dict(title='Tagged textbook', category='教材', price=10, location='福州大学旗山校区 图书馆')
    payload.update(values)
    response = client.post('/api/products', json=payload, headers=headers)
    assert response.status_code == 201, response.text
    return response.json()['data']


def guide(client, headers, **values):
    payload = dict(title='Revision guide', content='Useful notes', category='学习')
    payload.update(values)
    response = client.post('/api/forum/posts', json=payload, headers=headers)
    assert response.status_code == 201, response.text
    return response.json()['data']


def test_catalog_stable_and_shared_across_selling_wanted_and_guides(client, auth_header):
    tags = catalog(client)
    assert len(tags) == 10 and len({tag['name'] for tag in tags}) == 10
    assert catalog(client) == tags
    ids = [tags[0]['id'], tags[2]['id']]
    for kind in ['SELLING', 'WANTED']:
        item = product(client, auth_header, post_type=kind, tag_ids=ids)
        assert [tag['id'] for tag in item['tags']] == ids
        assert client.get(f"/api/products/{item['id']}").json()['data']['tags'] == item['tags']
    post = guide(client, auth_header, tag_ids=ids)
    assert post['tags'] == item['tags']
    assert post['category'] == post['tag'] == '学习'  # Legacy category contract remains intact.
    assert client.get(f"/api/forum/posts/{post['id']}").json()['data']['tags'] == post['tags']


@pytest.mark.parametrize('ids', [[999999], [1, 1], [1, 2, 3, 4], [0], [-1], ['1'], [True], None, '1'])
def test_invalid_tags_do_not_create_content(client, auth_header, ids):
    assert client.post('/api/products', headers=auth_header,
        json=dict(title='Invalid', category='教材', price=10, tag_ids=ids)).status_code == 422
    assert client.post('/api/forum/posts', headers=auth_header,
        json=dict(title='Invalid', content='Notes', category='学习', tag_ids=ids)).status_code == 422
    assert client.get('/api/products').json()['data'] == []
    assert client.get('/api/forum/posts').json()['data']['total'] == 0


def test_product_tag_edit_clear_omit_and_invalid_update_atomicity(client, auth_header):
    ids = [tag['id'] for tag in catalog(client)[:3]]
    item = product(client, auth_header, tag_ids=ids[:1])
    url = f"/api/products/{item['id']}"
    assert client.put(url, headers=auth_header, json={'tag_ids': ids}).status_code == 200
    assert client.put(url, headers=auth_header, json={'price': 20}).json()['data']['tags'] == catalog(client)[:3]
    for invalid in [[999999], None, [ids[0], ids[0]]]:
        assert client.put(url, headers=auth_header, json={'price': 77, 'tag_ids': invalid}).status_code == 422
        saved = client.get(url).json()['data']
        assert saved['price'] == 20 and len(saved['tags']) == 3
    assert client.put(url, headers=auth_header, json={'tag_ids': []}).json()['data']['tags'] == []


def test_guide_tag_edit_clear_and_legacy_client_preserves_tags(client, auth_header):
    ids = [tag['id'] for tag in catalog(client)[:2]]
    post = guide(client, auth_header, tag_ids=ids)
    url = f"/api/forum/posts/{post['id']}"
    payload = dict(title='Updated guide', content='Updated notes', category='备考')
    assert len(client.put(url, headers=auth_header, json=payload).json()['data']['tags']) == 2
    assert client.put(url, headers=auth_header, json={**payload, 'title': 'Must not save', 'tag_ids': [999999]}).status_code == 422
    assert client.get(url).json()['data']['title'] == 'Updated guide'
    assert client.put(url, headers=auth_header, json={**payload, 'tag_ids': ids[:1]}).json()['data']['tags'] == catalog(client)[:1]
    assert client.put(url, headers=auth_header, json={**payload, 'tag_ids': []}).json()['data']['tags'] == []


def test_tags_remain_owner_only_and_login_required(client, auth_header):
    id_ = catalog(client)[0]['id']
    item = product(client, auth_header, tag_ids=[id_])
    post = guide(client, auth_header, tag_ids=[id_])
    other = {'Authorization': 'Bearer ' + register_and_login(client, 'reader', 'reader@example.com')}
    for url, payload in [(f"/api/products/{item['id']}", {'tag_ids': []}),
        (f"/api/forum/posts/{post['id']}", dict(title='Other', content='Other', category='学习', tag_ids=[]))]:
        assert client.put(url, json=payload).status_code == 401
        assert client.put(url, json=payload, headers=other).status_code == 403
        assert len(client.get(url).json()['data']['tags']) == 1


def test_untagged_legacy_payloads_and_deletion_keep_catalog(client, auth_header):
    assert product(client, auth_header)['tags'] == []
    assert guide(client, auth_header)['tags'] == []
    before = catalog(client)
    ids = [before[0]['id']]
    item = product(client, auth_header, tag_ids=ids)
    post = guide(client, auth_header, tag_ids=ids)
    assert client.delete(f"/api/products/{item['id']}", headers=auth_header).status_code == 200
    assert client.delete(f"/api/forum/posts/{post['id']}", headers=auth_header).status_code == 200
    assert catalog(client) == before
    assert client.get('/api/products', params={'tag_id': ids[0]}).json()['data'] == []
    assert client.get('/api/forum/posts', params={'tag_id': ids[0]}).json()['data']['total'] == 0


def test_campus_type_category_keyword_and_tag_filters_combine(client, auth_header):
    tag = catalog(client)[0]['id']
    target = product(client, auth_header, post_type='WANTED', tag_ids=[tag], title='Math target')
    product(client, auth_header, post_type='WANTED', tag_ids=[tag], title='Math other', location='福州大学铜盘校区 图书馆')
    product(client, auth_header, post_type='SELLING', tag_ids=[tag], title='Math sale')
    product(client, auth_header, post_type='WANTED', title='Math untagged')
    product(client, auth_header, post_type='WANTED', tag_ids=[tag], title='Math laptop', category='数码')
    query = dict(campus='旗山校区', post_type='WANTED', category='教材', keyword='Math', tag_id=tag, page_size=1)
    assert [item['id'] for item in client.get('/api/products', params=query).json()['data']] == [target['id']]
    assert client.get('/api/products', params={**query, 'page': 2}).json()['data'] == []
    assert client.get('/api/products', params={**query, 'campus': '怡山校区'}).json()['data'] == []


def test_guide_tag_filter_total_and_pagination(client, auth_header):
    tag = catalog(client)[0]['id']
    ids = [guide(client, auth_header, tag_ids=[tag], title=f'Math {i}')['id'] for i in range(3)]
    guide(client, auth_header, title='Math untagged')
    params = dict(tag_id=tag, category='学习', keyword='Math', page_size=2)
    first = client.get('/api/forum/posts', params=params).json()['data']
    second = client.get('/api/forum/posts', params={**params, 'page': 2}).json()['data']
    assert first['total'] == second['total'] == 3
    assert [p['id'] for p in first['items'] + second['items']] == list(reversed(ids))


@pytest.mark.parametrize('campus', ['旗山校区', '铜盘校区', '怡山校区'])
def test_campus_filter_preserves_old_locations_without_guessing(client, auth_header, campus):
    target = product(client, auth_header, location=f'福州大学{campus} 生活区')
    old = product(client, auth_header, location='图书馆')
    assert [p['id'] for p in client.get('/api/products', params={'campus': campus}).json()['data']] == [target['id']]
    assert old['id'] in [p['id'] for p in client.get('/api/products').json()['data']]


@pytest.mark.parametrize('params', [{'campus': 'Unknown'}, {'tag_id': 0}, {'tag_id': -1}, {'tag_id': 'bad'}])
def test_invalid_filter_parameters(client, params):
    assert client.get('/api/products', params=params).status_code == 422


def test_unknown_tag_filter_returns_empty(client):
    assert client.get('/api/products?tag_id=999999').json()['data'] == []
    assert client.get('/api/forum/posts?tag_id=999999').json()['data']['total'] == 0


def test_additive_upgrade_and_restart_preserve_existing_content(tmp_path, monkeypatch):
    path = tmp_path / 'legacy.db'
    engine = create_engine(f'sqlite:///{path}')
    configure_sqlite_engine(engine)
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        user = User(username='legacy', email='legacy@example.com', password_hash='unchanged-hash')
        db.add(user); db.flush()
        db.add(Product(seller_id=user.id, title='Old book', price=10, category='教材', location='Original location'))
        db.commit()
    with engine.begin() as conn:
        conn.execute(text('DROP TABLE product_tags'))
        conn.execute(text('DROP TABLE forum_post_tags'))
        conn.execute(text('DROP TABLE tags'))
    monkeypatch.setattr(init_db, 'engine', engine)
    init_db.create_tables()
    with Session(engine) as db:
        item = db.scalar(select(Product))
        assert item.title == 'Old book' and item.location == 'Original location' and item.tags == []
        assert db.scalar(select(User)).password_hash == 'unchanged-hash'
        tags = [(t.id, t.name) for t in db.scalars(select(Tag).order_by(Tag.id))]
        item.tags = [db.get(Tag, tags[0][0])]
        db.commit()
    engine.dispose()
    init_db.create_tables()
    seed_tags(engine)
    with Session(engine) as db:
        assert [(t.id, t.name) for t in db.scalars(select(Tag).order_by(Tag.id))] == tags
        assert [t.name for t in db.scalar(select(Product)).tags] == [tags[0][1]]
    from tools.db_admin import snapshot, ensure_empty
    with engine.connect() as connection:
        fingerprints = snapshot(connection)
        assert fingerprints['tags']['rows'] == 10
        assert fingerprints['product_tags']['rows'] == 1
        assert fingerprints['forum_post_tags']['rows'] == 0
        assert snapshot(connection) == fingerprints
        with pytest.raises(RuntimeError, match='contains data'):
            ensure_empty(connection)
    engine.dispose()
