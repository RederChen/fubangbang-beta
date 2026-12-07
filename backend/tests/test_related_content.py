"""Behavioral acceptance for B04, including stale and unavailable content."""
import pytest


def create_product(client, headers, **changes):
    response = client.post('/api/products', headers=headers, json={
        'title': 'Related textbook', 'category': '教材', 'price': 10,
        'location': '铜盘校区 Library', **changes,
    })
    assert response.status_code == 201, response.text
    return response.json()['data']


def create_guide(client, headers, **changes):
    response = client.post('/api/forum/posts', headers=headers, json={
        'title': 'Campus guide', 'content': 'Useful campus notes', 'category': '学习', **changes,
    })
    assert response.status_code == 201, response.text
    return response.json()['data']


def related(client, kind, id_, **query):
    url = f'/api/products/{id_}/related-guides' if kind == 'product' else f'/api/forum/posts/{id_}/related-products'
    response = client.get(url, params=query)
    assert response.status_code == 200, response.text
    return response.json()['data']


def test_bidirectional_public_matches_have_no_contact_fields(client, auth_header):
    item = create_product(client, auth_header, tag_ids=[1])
    post = create_guide(client, auth_header, tag_ids=[1])
    assert [p['id'] for p in related(client, 'product', item['id'])] == [post['id']]
    result = related(client, 'post', post['id'])
    assert [p['id'] for p in result] == [item['id']]
    assert set(result[0]['seller']) == {'id', 'name', 'avatar'}
    assert set(related(client, 'product', item['id'])[0]['author']) == {'id', 'name', 'avatar'}


@pytest.mark.parametrize('kind', ['product', 'post'])
def test_shared_tag_count_wins_then_newest_id_without_duplicates(client, auth_header, kind):
    source_factory, target_factory = (create_product, create_guide) if kind == 'product' else (create_guide, create_product)
    source = source_factory(client, auth_header, tag_ids=[1, 2, 3])
    best = target_factory(client, auth_header, tag_ids=[1, 2, 3])
    old = target_factory(client, auth_header, tag_ids=[1])
    new = target_factory(client, auth_header, tag_ids=[2])
    target_factory(client, auth_header, tag_ids=[4])
    target_factory(client, auth_header)
    assert [p['id'] for p in related(client, kind, source['id'])] == [best['id'], new['id'], old['id']]
    assert [p['id'] for p in related(client, kind, source['id'], limit=1)] == [best['id']]


@pytest.mark.parametrize('kind', ['product', 'post'])
def test_legacy_untagged_sources_and_no_matches_return_empty(client, auth_header, kind):
    factory = create_product if kind == 'product' else create_guide
    source = factory(client, auth_header)
    assert related(client, kind, source['id']) == []
    source = factory(client, auth_header, tag_ids=[10])
    assert related(client, kind, source['id']) == []


@pytest.mark.parametrize('status', ['RESERVED', 'SOLD', 'OFFLINE'])
def test_unavailable_selling_items_are_excluded(client, auth_header, status):
    post = create_guide(client, auth_header, tag_ids=[1])
    item = create_product(client, auth_header, tag_ids=[1])
    assert client.patch(f"/api/products/{item['id']}/status", headers=auth_header, json={'status': status}).status_code == 200
    assert related(client, 'post', post['id']) == []


def test_wanted_close_reopen_delete_and_tag_edit_are_live(client, auth_header):
    post = create_guide(client, auth_header, tag_ids=[1])
    item = create_product(client, auth_header, post_type='WANTED', tag_ids=[1])
    url = f"/api/products/{item['id']}"
    assert related(client, 'post', post['id'])[0]['post_type'] == 'WANTED'
    for status, count in [('OFFLINE', 0), ('AVAILABLE', 1)]:
        assert client.patch(url + '/status', headers=auth_header, json={'status': status}).status_code == 200
        assert len(related(client, 'post', post['id'])) == count
    assert client.put(url, headers=auth_header, json={'tag_ids': [2]}).status_code == 200
    assert related(client, 'post', post['id']) == []
    assert client.put(url, headers=auth_header, json={'tag_ids': [1]}).status_code == 200
    assert len(related(client, 'post', post['id'])) == 1
    assert client.delete(url, headers=auth_header).status_code == 200
    assert related(client, 'post', post['id']) == []


def test_guide_edit_clear_delete_updates_both_directions(client, auth_header):
    item = create_product(client, auth_header, tag_ids=[1])
    post = create_guide(client, auth_header, tag_ids=[1])
    url = f"/api/forum/posts/{post['id']}"
    for ids, expected in [([2], 0), ([1], 1), ([], 0), ([1], 1)]:
        response = client.put(url, headers=auth_header, json={'title': 'Edited guide', 'content': 'Updated notes', 'category': '生活', 'tag_ids': ids})
        assert response.status_code == 200
        assert len(related(client, 'product', item['id'])) == expected
        assert len(related(client, 'post', post['id'])) == expected
    assert client.delete(url, headers=auth_header).status_code == 200
    assert related(client, 'product', item['id']) == []


@pytest.mark.parametrize('kind', ['product', 'post'])
def test_unknown_source_is_404(client, kind):
    url = '/api/products/99999/related-guides' if kind == 'product' else '/api/forum/posts/99999/related-products'
    assert client.get(url).status_code == 404


@pytest.mark.parametrize('limit', [0, -1, 13, 'invalid', 1.5])
def test_limit_is_validated(client, auth_header, limit):
    item = create_product(client, auth_header, tag_ids=[1])
    post = create_guide(client, auth_header, tag_ids=[1])
    assert client.get(f"/api/products/{item['id']}/related-guides", params={'limit': limit}).status_code == 422
    assert client.get(f"/api/forum/posts/{post['id']}/related-products", params={'limit': limit}).status_code == 422


def test_default_limit_and_cross_campus_matches(client, auth_header):
    post = create_guide(client, auth_header, tag_ids=[1])
    for i in range(14):
        create_product(client, auth_header, tag_ids=[1], location=['旗山校区', '铜盘校区', '怡山校区'][i % 3])
    assert len(related(client, 'post', post['id'])) == 6
    rows = related(client, 'post', post['id'], limit=12)
    assert len(rows) == 12 and len({p['location'] for p in rows}) == 3
