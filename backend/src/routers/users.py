from fastapi import APIRouter, Query
from sqlalchemy import func, or_, select

from src.dependencies.auth import CurrentUser, DatabaseSession
from src.schemas.common import ApiResponse, success
from src.schemas.product import ProductRead
from src.schemas.user import UserRead, UserUpdate, PasswordChange
from src.services.product_service import list_products, serialize_product
from src.services.user_service import serialize_user, update_user, change_password
from src.models.product import Product
from src.models.product import ProductStatus
from src.models.forum import ForumPost
from src.models.favorite import Favorite
from src.models.transaction import TransactionRequest, TransactionStatus
from src.services.visibility import visible


router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me/stats")
def get_my_stats(current_user: CurrentUser, db: DatabaseSession):
    return success(dict(
        published_count=db.scalar(select(func.count()).select_from(Product).where(Product.seller_id == current_user.id, visible("PRODUCT", Product.id))),
        favorites_count=db.scalar(select(func.count()).select_from(Favorite).join(Product, Favorite.product_id == Product.id).where(Favorite.user_id == current_user.id, Product.status != ProductStatus.OFFLINE, visible("PRODUCT", Product.id))),
        post_count=db.scalar(select(func.count()).select_from(ForumPost).where(ForumPost.author_id == current_user.id, visible("GUIDE", ForumPost.id))),
        order_count=db.scalar(select(func.count()).select_from(TransactionRequest).where(
            or_(TransactionRequest.buyer_id == current_user.id, TransactionRequest.seller_id == current_user.id),
            TransactionRequest.status == TransactionStatus.COMPLETED)),
    ))


@router.get("/me", response_model=ApiResponse[UserRead])
def get_me(current_user: CurrentUser) -> ApiResponse[UserRead]:
    return success(serialize_user(current_user))


@router.put("/me", response_model=ApiResponse[UserRead])
def update_me(
    payload: UserUpdate,
    current_user: CurrentUser,
    db: DatabaseSession,
) -> ApiResponse[UserRead]:
    return success(
        serialize_user(update_user(db, current_user, payload)),
        message="用户信息已更新",
    )


@router.get("/me/products", response_model=ApiResponse[list[ProductRead]])
def get_my_products(
    current_user: CurrentUser,
    db: DatabaseSession,
    page: int = Query(1, ge=1, le=1000000),
    page_size: int = Query(100, ge=1, le=100),
) -> ApiResponse[list[ProductRead]]:
    products = list_products(
        db, seller_id=current_user.id, page=page, page_size=page_size
    )
    return success([serialize_product(item) for item in products])


@router.post('/me/password')
def update_password(payload: PasswordChange, current_user: CurrentUser, db: DatabaseSession):
    change_password(db, current_user, payload)
    return success(None, message='密码已修改，请使用新密码重新登录')

