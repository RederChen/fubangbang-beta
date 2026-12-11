import sqlite3
from pathlib import Path

import pytest
from sqlalchemy import create_engine

from src.config.settings import settings
from src.database.base import Base
from src.database.release_migration import backup_before_release
from tests.conftest import register_and_login

BASE = dict(title='多图学习笔记', content='课程笔记与校园经验', category='学习', tag_ids=[1])
IMAGES = ['/assets/images/goods_math_book.png', '/assets/images/fzu_campus_bg.png', '/assets/images/logo_fubangbang_clean.png']


def create(client, auth, **extra):
    r = client.post('/api/forum/posts', headers=auth, json={**BASE, **extra})
    assert r.status_code == 201, r.text
    return r.json()['data']


def test_gallery_create_reorder_omit_clear_and_legacy(client, auth_header):
    post = create(client, auth_header, image_urls=IMAGES)
    url = f"/api/forum/posts/{post['id']}"
    assert post['image_urls'] == IMAGES and post['image_url'] == IMAGES[0]
    for endpoint in ['/api/forum/posts', '/api/forum/posts/mine']:
        assert client.get(endpoint, headers=auth_header).json()['data']['items'][0]['image_urls'] == IMAGES
    changed = [IMAGES[2], IMAGES[0]]
    r = client.put(url, headers=auth_header, json={**BASE, 'image_urls': changed}).json()['data']
    assert r['image_urls'] == changed and r['image_url'] == changed[0]
    assert client.put(url, headers=auth_header, json=BASE).json()['data']['image_urls'] == changed
    assert client.put(url, headers=auth_header, json={**BASE, 'image_url': changed[0]}).json()['data']['image_urls'] == changed
    assert client.put(url, headers=auth_header, json={**BASE, 'image_url': IMAGES[1]}).json()['data']['image_urls'] == [IMAGES[1]]
    cleared = client.put(url, headers=auth_header, json={**BASE, 'image_urls': []}).json()['data']
    assert cleared['image_urls'] == [] and cleared['image_url'] == ''
    legacy = create(client, auth_header, image_url=IMAGES[0])
    assert legacy['image_urls'] == [IMAGES[0]]
    assert create(client, auth_header)['image_urls'] == []


@pytest.mark.parametrize('images', [None, [''], [IMAGES[0]] * 2, [f'/assets/images/file{i}.png' for i in range(7)], ['https://example.com/x.png'], ['javascript:alert(1)'], ['/assets/images/../../x.png']])
def test_invalid_images_do_not_change_existing_content(client, auth_header, images):
    post = create(client, auth_header, image_urls=IMAGES)
    url = f"/api/forum/posts/{post['id']}"
    assert client.put(url, headers=auth_header, json={**BASE, 'title': 'invalid replacement', 'image_urls': images}).status_code == 422
    saved = client.get(url).json()['data']
    assert saved['title'] == BASE['title'] and saved['image_urls'] == IMAGES


def test_gallery_permissions_deletion_and_six_image_limit(client, auth_header):
    images = [f'/assets/images/file{i}.png' for i in range(6)]
    post = create(client, auth_header, image_urls=images)
    url = f"/api/forum/posts/{post['id']}"
    other = {'Authorization': 'Bearer ' + register_and_login(client, 'gallery_reader', 'gallery@example.com')}
    assert client.put(url, headers=other, json={**BASE, 'image_urls': []}).status_code == 403
    assert client.delete(url, headers=other).status_code == 403
    assert client.get(url).json()['data']['image_urls'] == images
    from src.database.session import get_db
    from src.models.release import ForumPostImage
    from sqlalchemy import select
    assert client.delete(url, headers=auth_header).status_code == 200
    provider = client.app.dependency_overrides[get_db]()
    db = next(provider)
    assert not db.scalars(select(ForumPostImage).where(ForumPostImage.post_id == post['id'])).all()
    provider.close()


def test_moderator_sees_all_images_and_hidden_gallery_stays_private(client, auth_header, monkeypatch):
    post = create(client, auth_header, image_urls=IMAGES)
    reader = {'Authorization': 'Bearer ' + register_and_login(client, 'gallery_reporter', 'reporter@example.com')}
    admin = {'Authorization': 'Bearer ' + register_and_login(client, 'gallery_reviewer', 'reviewer@example.com')}
    admin_id = client.get('/api/users/me', headers=admin).json()['data']['id']
    monkeypatch.setattr(settings, 'admin_user_ids', str(admin_id))
    report = client.post('/api/reports', headers=reader, json=dict(target_type='GUIDE', target_id=post['id'], reason='OTHER', description='检查全部图片')).json()['data']['report']
    endpoint = f"/api/moderation/reports/{report['id']}"
    assert client.get(endpoint, headers=admin).json()['data']['current_content']['image_urls'] == IMAGES
    assert client.post(endpoint+'/review', headers=admin, json=dict(decision='UPHELD', action='HIDE', note='检查全部图片后下架', expected_version=0)).status_code == 200
    assert client.get(f"/api/forum/posts/{post['id']}").status_code == 404
    assert client.get(endpoint, headers=admin).json()['data']['current_content']['image_urls'] == IMAGES


def test_existing_release_database_backed_up_before_forum_table(tmp_path):
    db_path = tmp_path/'existing.db'
    with sqlite3.connect(db_path) as db:
        for name in ['users', 'product_images', 'user_security']:
            db.execute(f'CREATE TABLE {name} (id INTEGER PRIMARY KEY)')
        db.execute('INSERT INTO users VALUES (7)')
    engine = create_engine('sqlite:///'+str(db_path))
    backup = backup_before_release(engine)
    assert backup and Path(backup).exists()
    with sqlite3.connect(backup) as db:
        assert db.execute('SELECT id FROM users').fetchone()[0] == 7
        assert db.execute("SELECT name FROM sqlite_master WHERE name='forum_post_images'").fetchone() is None
    Base.metadata.create_all(engine)
    assert backup_before_release(engine) is None
    engine.dispose()
