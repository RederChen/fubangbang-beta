from io import BytesIO
from pathlib import Path
import sqlite3

import pytest
from PIL import Image
from sqlalchemy import create_engine, inspect
from src.config.settings import settings
from src.database.release_migration import backup_before_release
from src.database.base import Base
from tests.conftest import register_and_login


@pytest.fixture(autouse=True)
def isolated_uploads(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, 'upload_dir', str(tmp_path / 'uploads'))
    monkeypatch.setattr(settings, 'upload_storage', 'local')


def publish(client, headers, **fields):
    data=dict(title='Release item',price=10,category='教材')
    data.update(fields)
    response=client.post('/api/products',headers=headers,json=data)
    assert response.status_code==201,response.text
    return response.json()['data']


def test_avatar_upload_save_and_relogin(client,auth_header):
    image=BytesIO();Image.new('RGB',(24,24),'green').save(image,'PNG')
    upload=client.post('/api/uploads',headers=auth_header,files={'file':('avatar.png',image.getvalue(),'image/png')})
    assert upload.status_code==201
    url=upload.json()['data']['image_url']
    saved=client.put('/api/users/me',headers=auth_header,json={'avatar':url})
    assert saved.status_code==200 and saved.json()['data']['avatar']==url
    assert client.get(url).status_code==200
    login=client.post('/api/auth/login',json={'username':'seller','password':'123456'})
    assert login.json()['data']['user']['avatar']==url
    assert client.put('/api/users/me',headers=auth_header,json={'avatar':'/assets/avatars/avatar_cat.png'}).status_code==200


@pytest.mark.parametrize('payload',[{'username':None},{'email':None},{'avatar':None},{'username':'  '},{'avatar':'https://invalid.example/avatar.png'},{'avatar':'/api/uploads/'+'0'*32+'.webp'}])
def test_profile_invalid_edits_return_validation(client,auth_header,payload):
    assert client.put('/api/users/me',headers=auth_header,json=payload).status_code==422
    assert client.get('/api/users/me',headers=auth_header).json()['data']['username']=='seller'


def test_password_change_revokes_all_old_sessions_but_not_other_users(client,auth_header):
    second=client.post('/api/auth/login',json={'username':'seller','password':'123456'}).json()['data']['token']
    other={'Authorization':'Bearer '+register_and_login(client,'visitor','visitor@example.com')}
    response=client.post('/api/users/me/password',headers=auth_header,json={'current_password':'123456','new_password':'newpass123','confirm_password':'newpass123'})
    assert response.status_code==200
    for headers in [auth_header,{'Authorization':'Bearer '+second}]:
        assert client.get('/api/users/me',headers=headers).status_code==401
    assert client.get('/api/users/me',headers=other).status_code==200
    assert client.post('/api/auth/login',json={'username':'seller','password':'123456'}).status_code==401
    current=client.post('/api/auth/login',json={'username':'seller','password':'newpass123'})
    assert current.status_code==200
    token=current.json()['data']['token']
    assert client.get('/api/users/me',headers={'Authorization':'Bearer '+token}).status_code==200


@pytest.mark.parametrize('old,new,confirm,status',[('wrong','newpass123','newpass123',400),('123456','newpass123','different',422),('123456','123456','123456',422),('123456','   ','   ',422)])
def test_invalid_password_changes_keep_original_session(client,auth_header,old,new,confirm,status):
    assert client.post('/api/users/me/password',headers=auth_header,json={'current_password':old,'new_password':new,'confirm_password':confirm}).status_code==status
    assert client.get('/api/users/me',headers=auth_header).status_code==200


def test_multi_images_cover_edit_ownership_and_legacy(client,auth_header):
    urls=[f'/assets/images/test-{i}.webp' for i in range(6)]
    item=publish(client,auth_header,image_urls=urls)
    assert item['image_urls']==urls and item['image_url']==urls[0]
    id=item['id'];route=f'/api/products/{id}'
    assert client.get(route).json()['data']['image_urls']==urls
    saved=client.put(route,headers=auth_header,json={'description':'Only edit text'})
    assert saved.json()['data']['image_urls']==urls
    other={'Authorization':'Bearer '+register_and_login(client,'visitor','visitor@example.com')}
    assert client.put(route,headers=other,json={'image_urls':list(reversed(urls))}).status_code==403
    new=[urls[3],urls[0]]
    result=client.put(route,headers=auth_header,json={'image_urls':new})
    assert result.status_code==200,result.text
    assert result.json()['data']['image_urls']==new and result.json()['data']['image_url']==new[0]
    assert client.put(route,headers=auth_header,json={'image_urls':[]}).status_code==422
    assert client.get(route).json()['data']['image_urls']==new
    legacy=publish(client,auth_header)
    assert legacy['image_urls']==[legacy['image_url']]
    wanted=publish(client,auth_header,post_type='WANTED',price=0,image_urls=[])
    assert wanted['image_urls']==[] and wanted['image_url']==''


@pytest.mark.parametrize('images',[None,[],['/assets/images/test.webp']*2,[f'/assets/images/{i}.webp' for i in range(7)],['javascript:alert(1)'],['/assets/../../bad.webp']])
def test_invalid_multi_image_input(client,auth_header,images):
    assert client.post('/api/products',headers=auth_header,json={'title':'Bad images','category':'教材','price':10,'image_urls':images}).status_code==422


def test_owner_offline_management_and_public_access(client,auth_header):
    item=publish(client,auth_header,title='Downlist fixture')
    route=f"/api/products/{item['id']}"
    assert client.patch(route+'/status',headers=auth_header,json={'status':'OFFLINE'}).status_code==200
    assert client.get(route).status_code==404
    other={'Authorization':'Bearer '+register_and_login(client,'visitor','visitor@example.com')}
    assert client.get(route,headers=other).status_code==404
    assert client.get(route,headers=auth_header).status_code==200
    assert not client.get('/api/products?keyword=Downlist').json()['data']
    assert client.get('/api/users/me/products',headers=auth_header).json()['data'][0]['id']==item['id']
    assert client.put(route,headers=auth_header,json={'title':'Edited offline'}).status_code==200
    assert client.patch(route+'/status',headers=auth_header,json={'status':'AVAILABLE'}).status_code==200
    assert client.get(route).status_code==200


def test_owner_pagination_and_literal_search(client,auth_header):
    from sqlalchemy import select
    from src.models.user import User
    from src.models.product import Product
    from src.database.session import get_db
    provider = client.app.dependency_overrides[get_db]()
    with next(provider) as db:
        owner=db.scalar(select(User).where(User.username=='seller'))
        db.add_all(Product(seller_id=owner.id,title=f'Item {i}',category='教材',price=10) for i in range(105))
        db.commit()
    provider.close()
    first=client.get('/api/users/me/products?page=1&page_size=100',headers=auth_header).json()['data']
    second=client.get('/api/users/me/products?page=2&page_size=100',headers=auth_header).json()['data']
    assert len(first)==100 and len(second)==5 and not ({p['id'] for p in first}&{p['id'] for p in second})
    assert client.get('/api/products',params={'keyword':'%'}).json()['data']==[]


def test_global_price_order_precedes_pagination(client,auth_header):
    high=publish(client,auth_header,price=90)
    low=publish(client,auth_header,price=2)
    middle=publish(client,auth_header,price=30)
    wanted=publish(client,auth_header,price=0,post_type='WANTED')
    pages=[client.get('/api/products',params={'sort':'price-asc','page_size':1,'page':i}).json()['data'][0]['id'] for i in range(1,5)]
    assert pages==[low['id'],middle['id'],high['id'],wanted['id']]


def test_release_upgrade_backup_preserves_existing_rows(tmp_path):
    path=tmp_path/'old.db'
    with sqlite3.connect(path) as conn:
        conn.execute('CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT)')
        conn.execute("INSERT INTO users VALUES (1,'old account')")
    engine=create_engine('sqlite:///'+str(path))
    backup=backup_before_release(engine)
    assert backup and Path(backup).exists()
    with sqlite3.connect(backup) as conn:assert conn.execute('SELECT username FROM users').fetchone()[0]=='old account'
    Base.metadata.create_all(engine)
    assert {'product_images','user_security'}<=set(inspect(engine).get_table_names())
    assert backup_before_release(engine) is None
    with sqlite3.connect(path) as conn:assert conn.execute('SELECT username FROM users').fetchone()[0]=='old account'
    engine.dispose()
