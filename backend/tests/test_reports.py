"""B05 contract, isolation, duplicate races and immutable deletion receipts."""
from concurrent.futures import ThreadPoolExecutor
import sqlite3

import pytest
from sqlalchemy import create_engine, inspect

from tests.conftest import register_and_login
from src.database.base import Base
from src.database.report_migration import backup_before_reporting
from src.database.session import configure_sqlite_engine


@pytest.fixture
def reporting(client, auth_header):
    token = register_and_login(client, "reporter", "reporter@example.com")
    reporter = {"Authorization": "Bearer " + token}
    products = []
    for kind in ("SELLING", "WANTED"):
        response = client.post('/api/products', headers=auth_header, json={
            "title": kind + ' report target', 'category': '教材', 'price': 10, 'post_type': kind})
        assert response.status_code == 201
        products.append(response.json()['data'])
    response = client.post('/api/forum/posts', headers=auth_header, json={
        'title': 'Reportable guide', 'content': 'Original guide', 'category': '学习'})
    assert response.status_code == 201
    return reporter, products, response.json()['data']


def submit(client, headers, kind, target, **changes):
    return client.post('/api/reports', headers=headers, json={
        'target_type': kind, 'target_id': target, 'reason': 'SPAM', **changes})


@pytest.mark.parametrize('selection', [0, 1, 2])
def test_product_wanted_and_guide_reports_are_pending_and_private(client, reporting, selection):
    headers, products, guide = reporting
    target = products[selection] if selection < 2 else guide
    response = submit(client, headers, 'PRODUCT' if selection < 2 else 'GUIDE', target['id'], description='  Accurate details  ')
    assert response.status_code == 201
    receipt = response.json()['data']; report = receipt['report']
    assert receipt['created'] is True and report['status'] == 'PENDING'
    assert report['description'] == 'Accurate details' and report['target_title'] == target['title']
    assert report['target_exists'] is True
    assert not {'reporter_id', 'email', 'password_hash', 'contact'} & set(report)
    assert client.get('/api/reports/'+str(report['id']), headers=headers).json()['data'] == report


@pytest.mark.parametrize('route,method', [('/api/reports', 'post'), ('/api/reports/mine', 'get'), ('/api/reports/1', 'get')])
def test_report_operations_require_login(client, route, method):
    kwargs = {'json': {'target_type': 'PRODUCT', 'target_id': 1, 'reason': 'SPAM'}} if method == 'post' else {}
    assert getattr(client, method)(route, **kwargs).status_code == 401


@pytest.mark.parametrize('change', [
    {'target_type': 'COMMENT'}, {'target_id': 0}, {'target_id': -1}, {'target_id': True}, {'target_id': '1'},
    {'reason': ''}, {'reason': 'MADE_UP'}, {'description': 'x'*1001}, {'description': None},
    {'description': '\x00'}, {'reason': 'OTHER', 'description': '    '}, {'status': 'RESOLVED'},
    {'reporter_id': 999}, {'target_title': 'forged'},
])
def test_invalid_reports_are_atomic(client, reporting, change):
    headers, products, _ = reporting
    assert submit(client, headers, 'PRODUCT', products[0]['id'], **change).status_code == 422
    assert client.get('/api/reports/mine', headers=headers).json()['data']['total'] == 0


def test_reason_catalog_and_other_explanation(client, reporting):
    headers, products, _ = reporting
    catalog = client.get('/api/reports/reasons').json()['data']
    assert {r['value'] for r in catalog} == {'SPAM', 'FRAUD', 'PROHIBITED', 'HARASSMENT', 'MISLEADING', 'OTHER'}
    assert submit(client, headers, 'PRODUCT', products[0]['id'], reason='OTHER', description='需要进一步核实的信息').status_code == 201


@pytest.mark.parametrize('kind', ['PRODUCT', 'GUIDE'])
def test_unknown_target_and_self_report_create_no_record(client, reporting, auth_header, kind):
    headers, products, guide = reporting
    assert submit(client, headers, kind, 999999).status_code == 404
    target = products[0] if kind == 'PRODUCT' else guide
    assert submit(client, auth_header, kind, target['id']).status_code == 400
    assert client.get('/api/reports/mine', headers=auth_header).json()['data']['total'] == 0


def test_duplicate_does_not_change_reason_or_create_another_record(client, reporting):
    headers, products, _ = reporting
    first = submit(client, headers, 'PRODUCT', products[0]['id'], reason='FRAUD').json()['data']
    duplicate = submit(client, headers, 'PRODUCT', products[0]['id'], reason='OTHER', description='A different later message')
    assert duplicate.status_code == 200
    assert duplicate.json()['data'] == {'created': False, 'report': first['report']}
    assert client.get('/api/reports/mine', headers=headers).json()['data']['total'] == 1


def test_two_simultaneous_submissions_converge(client, reporting):
    headers, products, _ = reporting
    with ThreadPoolExecutor(max_workers=2) as pool:
        responses = list(pool.map(lambda _: submit(client, headers, 'PRODUCT', products[0]['id']), range(2)))
    assert sorted(r.status_code for r in responses) == [200, 201]
    assert len({r.json()['data']['report']['id'] for r in responses}) == 1
    assert client.get('/api/reports/mine', headers=headers).json()['data']['total'] == 1


def test_reporter_isolation_and_no_moderation_or_target_permission(client, reporting, auth_header):
    headers, products, _ = reporting
    item = products[0]
    report = submit(client, headers, 'PRODUCT', item['id']).json()['data']['report']
    other_token = register_and_login(client, 'other_reporter', 'other_reporter@example.com')
    other = {'Authorization':'Bearer '+other_token}
    assert client.get('/api/reports/mine', headers=other).json()['data']['items'] == []
    assert client.get('/api/reports/'+str(report['id']), headers=other).status_code == 404
    assert client.get('/api/reports/'+str(report['id']), headers=auth_header).status_code == 404
    assert client.patch('/api/reports/'+str(report['id']), headers=headers, json={'status':'RESOLVED'}).status_code == 405
    assert client.delete('/api/reports/'+str(report['id']), headers=headers).status_code == 405
    assert client.delete('/api/products/'+str(item['id']), headers=headers).status_code == 403
    assert client.get('/api/products/'+str(item['id'])).json()['data']['status'] == 'AVAILABLE'
    assert submit(client, other, 'PRODUCT', item['id']).status_code == 201


def test_pagination_and_deterministic_order(client, reporting):
    headers, products, guide = reporting
    ids=[]
    for kind,target in [('PRODUCT', products[0]), ('PRODUCT', products[1]), ('GUIDE', guide)]:
        ids.append(submit(client, headers, kind, target['id']).json()['data']['report']['id'])
    first = client.get('/api/reports/mine?page_size=2', headers=headers).json()['data']
    second = client.get('/api/reports/mine?page=2&page_size=2', headers=headers).json()['data']
    assert first['total']==3 and [r['id'] for r in first['items']+second['items']] == ids[::-1]
    for query in ('page=0','page=-1','page_size=0','page_size=51','page=abc'):
        assert client.get('/api/reports/mine?'+query, headers=headers).status_code == 422


@pytest.mark.parametrize('kind', ['PRODUCT','GUIDE'])
def test_history_snapshot_survives_target_edit_delete_and_reused_sqlite_id(client, reporting, auth_header, kind):
    headers, products, guide = reporting
    target = products[1] if kind=='PRODUCT' else guide
    record = submit(client, headers, kind, target['id']).json()['data']['report']
    url='/api/products/' if kind=='PRODUCT' else '/api/forum/posts/'
    update={'title':'Changed target title'}
    if kind=='GUIDE':update.update(content='changed',category='学习')
    assert client.put(url+str(target['id']), headers=auth_header, json=update).status_code==200
    assert client.get('/api/reports/'+str(record['id']), headers=headers).json()['data']['target_title']==target['title']
    assert client.delete(url+str(target['id']), headers=auth_header).status_code==200
    history=client.get('/api/reports/'+str(record['id']), headers=headers).json()['data']
    assert history['target_exists'] is False and history['target_title']==target['title']
    assert submit(client, headers, kind, target['id']).status_code==404
    payload={'title':'Replacement content','category':'教材','price':5} if kind=='PRODUCT' else {'title':'Replacement guide','category':'学习','content':'replacement'}
    replacement=client.post(url.rstrip('/'), headers=auth_header,json=payload).json()['data']
    assert submit(client, headers,kind,replacement['id']).status_code==201
    assert client.get('/api/reports/'+str(record['id']),headers=headers).json()['data']['target_exists'] is False


def test_additive_reporting_upgrade_backs_up_legacy_rows_once(tmp_path):
    path=tmp_path/'legacy.db'; engine=create_engine('sqlite:///'+str(path)); configure_sqlite_engine(engine)
    tables=[t for t in Base.metadata.sorted_tables if t.name!='content_reports']
    Base.metadata.create_all(engine,tables=tables)
    with engine.begin() as con:
        con.exec_driver_sql("INSERT INTO users (id,username,email,password_hash,is_active,avatar) VALUES (7,'legacy','old@example.com','original-hash',1,'avatar')")
    backup=backup_before_reporting(engine)
    assert backup and backup.is_file()
    with sqlite3.connect(backup) as con: assert con.execute('SELECT password_hash FROM users WHERE id=7').fetchone()[0]=='original-hash'
    Base.metadata.create_all(engine)
    with engine.connect() as con: assert con.exec_driver_sql('SELECT password_hash FROM users WHERE id=7').scalar()=='original-hash'
    assert inspect(engine).has_table('content_reports')
    assert backup_before_reporting(engine) is None
    assert len(list((tmp_path/'.backups').glob('*')))==1
    engine.dispose()
