from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from uuid import uuid4

import pytest

from tests.conftest import register_and_login
from src.config.settings import settings


@pytest.fixture
def scene(client, monkeypatch):
    users = {}
    for name in ['owner', 'reader', 'reviewer', 'reviewer_two']:
        token = register_and_login(client, 'mod_'+name, 'mod_'+name+'@example.com')
        headers = {'Authorization': 'Bearer '+token}
        users[name] = dict(headers=headers, id=client.get('/api/users/me', headers=headers).json()['data']['id'])
    monkeypatch.setattr(settings, 'admin_user_ids', f"{users['reviewer']['id']},{users['reviewer_two']['id']}")
    product = client.post('/api/products', headers=users['owner']['headers'], json=dict(title='Moderation textbook', category='教材', price=15, tag_ids=[1])).json()['data']
    guide = client.post('/api/forum/posts', headers=users['owner']['headers'], json=dict(title='Moderation guide', content='A campus guide', category='学习', tag_ids=[1])).json()['data']
    return dict(client=client, users=users, product=product, guide=guide)


def report(scene, kind='PRODUCT', reader='reader', target=None):
    target_id = target or scene['product' if kind=='PRODUCT' else 'guide']['id']
    response = scene['client'].post('/api/reports', headers=scene['users'][reader]['headers'],
        json=dict(target_type=kind, target_id=target_id, reason='SPAM', description='Repeated promotional content'))
    assert response.status_code==201, response.text
    return response.json()['data']['report']


def review(scene, receipt, *, decision='UPHELD', action='HIDE', version=0, who='reviewer', note='Checked original content and applied the decision'):
    return scene['client'].post(f"/api/moderation/reports/{receipt['id']}/review", headers=scene['users'][who]['headers'],
        json=dict(decision=decision, action=action, note=note, expected_version=version))


def detail(scene, receipt):
    response=scene['client'].get(f"/api/moderation/reports/{receipt['id']}",headers=scene['users']['reviewer']['headers'])
    assert response.status_code==200,response.text
    return response.json()['data']


@pytest.mark.parametrize('path,method,body',[
    ('/moderation/reports','get',None),('/moderation/reports/1','get',None),
    ('/moderation/reports/1/review','post',dict(decision='DISMISSED',note='No violation found',expected_version=0)),
    ('/moderation/targets/1/restore','post',dict(note='Restore checked content',expected_version=1,request_id=str(uuid4()))),
])
def test_admin_api_rejects_anonymous_and_ordinary_accounts(scene,path,method,body):
    client=scene['client']
    for headers,expected in [({},401),(scene['users']['reader']['headers'],403)]:
        response=client.request(method,'/api'+path,headers=headers,**({'json':body} if body else {}))
        assert response.status_code==expected,response.text


def test_configured_identity_cannot_be_claimed_by_registration_or_profile(scene):
    c=scene['client'];reader=scene['users']['reader']['headers']
    c.put('/api/users/me',headers=reader,json={'is_admin':True,'admin_user_ids':'2','role':'admin'})
    assert not c.get('/api/moderation/access',headers=reader).json()['data']['is_admin']
    token=register_and_login(c,'new_admin_claim','claim@example.com')
    assert not c.get('/api/moderation/access',headers={'Authorization':'Bearer '+token}).json()['data']['is_admin']


@pytest.mark.parametrize('kind',['PRODUCT','GUIDE'])
@pytest.mark.parametrize('decision,action',[('UPHELD','HIDE'),('UPHELD','KEEP'),('DISMISSED','KEEP')])
def test_review_result_private_history_and_notification(scene,kind,decision,action):
    item=report(scene,kind);result=review(scene,item,decision=decision,action=action)
    assert result.status_code==200,result.text
    saved=result.json()['data']['report'];assert saved['status']==decision and saved['processing_note'] and saved['reviewed_at']
    assert saved['target_hidden']==(action=='HIDE') and len(saved['audit'])==1
    c=scene['client'];headers=scene['users']['reader']['headers']
    history=c.get('/api/reports/mine',headers=headers).json()['data']['items'];assert history[0]['status']==decision
    assert c.get(f"/api/reports/{item['id']}",headers=scene['users']['owner']['headers']).status_code==404
    notices=c.get('/api/notifications',headers=headers).json()['data']['items']
    assert len(notices)==1 and notices[0]['link']=='/my-reports' and notices[0]['kind']=='report_review'
    assert c.get('/api/moderation/reports',headers=scene['users']['reviewer']['headers'],params={'status':decision,'target_type':kind}).json()['data']['total']==1
    assert c.get('/api/moderation/reports',headers=scene['users']['reviewer']['headers'],params={'status':'PENDING'}).json()['data']['total']==0


def test_wanted_content_can_be_reviewed_and_hidden(scene):
    c=scene['client'];wanted=c.post('/api/products',headers=scene['users']['owner']['headers'],json=dict(title='Wanted book',post_type='WANTED',price=0,category='教材')).json()['data']
    item=report(scene,target=wanted['id']);assert review(scene,item).status_code==200
    assert c.get(f"/api/products/{wanted['id']}").status_code==404


@pytest.mark.parametrize('kind',['PRODUCT','GUIDE'])
def test_visibility_all_surfaces_restore_and_unchanged_original_data(scene,kind):
    c=scene['client'];target=scene['product' if kind=='PRODUCT' else 'guide'];reader=scene['users']['reader']['headers'];owner=scene['users']['owner']['headers']
    if kind=='PRODUCT':
        c.post(f"/api/products/{target['id']}/favorite",headers=reader)
        trade=c.post(f"/api/products/{target['id']}/transactions",headers=reader,json={'note':'Keep existing reservation'}).json()['data']
    item=report(scene,kind);assert review(scene,item).status_code==200
    root='/api/products' if kind=='PRODUCT' else '/api/forum/posts'
    assert c.get(root+'/'+str(target['id'])).status_code==404
    assert c.get(root,params={'keyword':'Moderation','tag_id':1}).json()['data']==([] if kind=='PRODUCT' else dict(items=[],total=0,page=1,page_size=20))
    related=c.get(f"/api/forum/posts/{scene['guide']['id']}/related-products" if kind=='PRODUCT' else f"/api/products/{scene['product']['id']}/related-guides")
    assert related.status_code==200 and related.json()['data']==[]
    assert c.get(root+'/'+str(target['id'])+('/related-guides' if kind=='PRODUCT' else '/related-products')).status_code==404
    assert c.put(root+'/'+str(target['id'])+'/like',headers=reader).status_code==404
    if kind=='PRODUCT':
        assert c.get('/api/favorites',headers=reader).json()['data']==[]
        assert c.get(root+'/'+str(target['id'])+'/contact',headers=reader).status_code==404
        assert c.post(root+'/'+str(target['id'])+'/transactions',headers=reader,json={}).status_code==404
        assert c.patch('/api/transactions/'+str(trade['id']),headers=owner,json={'status':'ACCEPTED'}).status_code==404
        assert len(c.get('/api/transactions',headers=reader).json()['data'])==1
        assert c.patch('/api/transactions/'+str(trade['id']),headers=reader,json={'status':'CANCELLED'}).status_code==200
    else:
        assert c.get(root+'/'+str(target['id'])+'/comments').status_code==404
        assert c.post(root+'/'+str(target['id'])+'/comments',headers=reader,json={'content':'No new interactions'}).status_code==404
    duplicate=c.post('/api/reports',headers=reader,json=dict(target_type=kind,target_id=target['id'],reason='OTHER',description='Do not overwrite original'))
    assert duplicate.status_code==200 and duplicate.json()['data']['report']['reason']=='SPAM'
    state=detail(scene,item);payload=dict(note='Restored after corrective review',expected_version=state['target_version'],request_id=str(uuid4()))
    result=c.post(f"/api/moderation/targets/{state['moderation_id']}/restore",headers=scene['users']['reviewer']['headers'],json=payload)
    assert result.status_code==200,result.text
    replay=c.post(f"/api/moderation/targets/{state['moderation_id']}/restore",headers=scene['users']['reviewer']['headers'],json=payload)
    assert replay.status_code==200 and not replay.json()['data']['created']
    public=c.get(root+'/'+str(target['id']));assert public.status_code==200 and public.json()['data']['title']==target['title']
    final=detail(scene,item);assert final['status']=='UPHELD' and not final['target_hidden'] and len(final['audit'])==2


def test_duplicate_review_conflicts_and_same_target_second_report_does_not_restore(scene):
    first=report(scene);assert review(scene,first).json()['data']['created']
    repeat=review(scene,first);assert repeat.status_code==200 and not repeat.json()['data']['created']
    assert review(scene,first,who='reviewer_two',decision='DISMISSED',action='KEEP').status_code==409
    assert len(detail(scene,first)['audit'])==1
    token=register_and_login(scene['client'],'third_reporter','third@example.com');headers={'Authorization':'Bearer '+token}
    hidden=scene['client'].post('/api/reports',headers=headers,json=dict(target_type='PRODUCT',target_id=scene['product']['id'],reason='SPAM'))
    assert hidden.status_code==404


def test_stale_target_version_rolls_back_decision_and_notification(scene):
    first=report(scene)
    second=report(scene,reader='reviewer_two')
    assert review(scene,first).status_code==200
    stale=review(scene,second,decision='DISMISSED',action='KEEP',version=0)
    assert stale.status_code==409
    assert detail(scene,second)['status']=='PENDING'
    good=review(scene,second,decision='DISMISSED',action='KEEP',version=1)
    assert good.status_code==200 and detail(scene,first)['target_hidden']


@pytest.mark.parametrize('who',['reader','owner'])
def test_conflict_of_interest_cannot_review_own_report_or_content(scene,monkeypatch,who):
    monkeypatch.setattr(settings,'admin_user_ids',str(scene['users'][who]['id']))
    item=report(scene)
    assert review(scene,item,who=who).status_code==403


@pytest.mark.parametrize('change',[
    {'note':''},{'note':'    '},{'note':'abcd'},{'note':'x'*1001},{'note':'bad\x00note'},
    {'decision':'PENDING'},{'decision':'DISMISSED','action':'HIDE'},{'action':'DELETE'},
    {'expected_version':-1},{'expected_version':True},{'expected_version':'0'},{'reporter_id':1},
])
def test_invalid_review_never_changes_record(scene,change):
    item=report(scene);payload=dict(decision='UPHELD',action='HIDE',note='Valid explanation',expected_version=0);payload.update(change)
    response=scene['client'].post(f"/api/moderation/reports/{item['id']}/review",headers=scene['users']['reviewer']['headers'],json=payload)
    assert response.status_code==422,response.text
    assert detail(scene,item)['status']=='PENDING' and detail(scene,item)['audit']==[]


@pytest.mark.parametrize('kind',['PRODUCT','GUIDE'])
def test_deleted_target_review_and_id_reuse_safety(scene,kind):
    item=report(scene,kind);target=scene['product' if kind=='PRODUCT' else 'guide'];root='/api/products' if kind=='PRODUCT' else '/api/forum/posts'
    assert scene['client'].delete(root+'/'+str(target['id']),headers=scene['users']['owner']['headers']).status_code==200
    assert review(scene,item).status_code==404
    assert review(scene,item,action='KEEP').status_code==200
    saved=detail(scene,item);assert not saved['target_exists'] and saved['target_title']==target['title']
    body=dict(title='Replacement',category='教材',price=12) if kind=='PRODUCT' else dict(title='Replacement',content='Different content',category='学习')
    replacement=scene['client'].post(root,headers=scene['users']['owner']['headers'],json=body).json()['data']
    assert replacement['id']==target['id']
    assert not detail(scene,item)['target_exists'] and scene['client'].get(root+'/'+str(replacement['id'])).status_code==200
    assert report(scene,kind,target=replacement['id'])['id']!=item['id']


def test_concurrent_review_claim_is_atomic(scene):
    item=report(scene);barrier=Barrier(2)
    def run(who):
        barrier.wait()
        return review(scene,item,who=who)
    with ThreadPoolExecutor(max_workers=2) as pool:responses=list(pool.map(run,['reviewer','reviewer_two']))
    assert sorted(r.status_code for r in responses)==[200,409],[r.text for r in responses]
    assert len(detail(scene,item)['audit'])==1


def test_pagination_filter_bounds_and_hidden_restore_conflict(scene):
    item=report(scene);assert review(scene,item).status_code==200
    state=detail(scene,item);c=scene['client'];headers=scene['users']['reviewer']['headers']
    for params in [{'page':0},{'page_size':51},{'status':'APPROVED'},{'target_type':'COMMENT'}]:
        assert c.get('/api/moderation/reports',headers=headers,params=params).status_code==422
    restore=dict(note='Corrective restoration',expected_version=999,request_id=str(uuid4()))
    assert c.post(f"/api/moderation/targets/{state['moderation_id']}/restore",headers=headers,json=restore).status_code==409
    assert len(detail(scene,item)['audit'])==1 and detail(scene,item)['target_hidden']


@pytest.mark.parametrize('same_key',[True,False])
def test_concurrent_restoration_has_one_effect_and_one_audit(scene,same_key):
    item=report(scene);assert review(scene,item).status_code==200
    state=detail(scene,item);barrier=Barrier(2);shared=str(uuid4())
    def restore(index):
        payload=dict(note='Restore after a deliberate review',expected_version=state['target_version'],request_id=shared if same_key else str(uuid4()))
        barrier.wait()
        return scene['client'].post(f"/api/moderation/targets/{state['moderation_id']}/restore",headers=scene['users']['reviewer']['headers'],json=payload)
    with ThreadPoolExecutor(max_workers=2) as pool:responses=list(pool.map(restore,[0,1]))
    assert sorted(r.status_code for r in responses)==([200,200] if same_key else [200,409]),[r.text for r in responses]
    saved=detail(scene,item);assert not saved['target_hidden'] and len(saved['audit'])==2


def test_revoking_configured_admin_denies_existing_session(scene,monkeypatch):
    headers=scene['users']['reviewer']['headers'];assert scene['client'].get('/api/moderation/reports',headers=headers).status_code==200
    monkeypatch.setattr(settings,'admin_user_ids','')
    assert not scene['client'].get('/api/moderation/access',headers=headers).json()['data']['is_admin']
    assert scene['client'].get('/api/moderation/reports',headers=headers).status_code==403


@pytest.mark.parametrize('note',['too','x'*1001,'bad\x00explanation'])
def test_restore_validation_never_adds_an_audit(scene,note):
    item=report(scene);review(scene,item);state=detail(scene,item)
    response=scene['client'].post(f"/api/moderation/targets/{state['moderation_id']}/restore",headers=scene['users']['reviewer']['headers'],
        json=dict(note=note,expected_version=state['target_version'],request_id=str(uuid4())))
    assert response.status_code==422
    assert detail(scene,item)['target_hidden'] and len(detail(scene,item)['audit'])==1


def test_local_admin_configuration_preserves_existing_private_settings(tmp_path):
    from tools.configure_admin import write_ids
    path=tmp_path/'.env'
    path.write_text('PRIVATE_TEST_SETTING=retain-me\nCAMPUSLINK_ADMIN_USER_IDS=1\n',encoding='utf-8')
    write_ids(path,{2,3});assert path.read_text(encoding='utf-8')=='PRIVATE_TEST_SETTING=retain-me\nCAMPUSLINK_ADMIN_USER_IDS=2,3\n'
    write_ids(path,set());assert 'CAMPUSLINK_ADMIN_USER_IDS=\n' in path.read_text(encoding='utf-8')


def test_profile_stats_are_not_capped_by_product_list_pagination(scene):
    from src.main import app
    from src.database.session import get_db
    from src.models.product import Product
    generator=app.dependency_overrides[get_db]()
    db=next(generator)
    try:
        db.add_all([Product(seller_id=scene['users']['owner']['id'],title=f'Counted item {i}',price=1,category='教材') for i in range(105)])
        db.commit()
    finally:generator.close()
    c=scene['client'];owner=scene['users']['owner']['headers'];reader=scene['users']['reader']['headers']
    assert c.get('/api/users/me/stats').status_code==401
    assert c.get('/api/users/me/stats',headers=owner).json()['data']['published_count']==106
    assert len(c.get('/api/users/me/products',headers=owner).json()['data'])==100
    assert c.get('/api/users/me/stats',headers=reader).json()['data']['published_count']==0
    item=report(scene);review(scene,item)
    assert c.get('/api/users/me/stats',headers=owner).json()['data']['published_count']==105
