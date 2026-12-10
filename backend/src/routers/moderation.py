from typing import Literal

from fastapi import APIRouter, Query

from src.config.settings import settings
from src.dependencies.auth import AdminUser, CurrentUser, DatabaseSession
from src.schemas.common import success
from src.schemas.moderation import RestoreWrite, ReviewWrite
from src.services.moderation_service import admin_read, get_report, list_reports, restore_target, review_report

router = APIRouter(prefix="/moderation", tags=["Moderation"])


@router.get("/access")
def access(user: CurrentUser):
    return success(dict(is_admin=user.id in settings.admin_id_set, user_id=user.id))


@router.get("/reports")
def reports(_admin: AdminUser, db: DatabaseSession,
            status: Literal["PENDING", "UPHELD", "DISMISSED"] | None = None,
            target_type: Literal["PRODUCT", "GUIDE"] | None = None,
            page: int = Query(1, ge=1, le=1000000), page_size: int = Query(10, ge=1, le=50)):
    return success(list_reports(db, status, target_type, page, page_size))


@router.get("/reports/{report_id}")
def report(report_id: int, _admin: AdminUser, db: DatabaseSession):
    return success(admin_read(db, get_report(db, report_id)))


@router.post("/reports/{report_id}/review")
def review(report_id: int, payload: ReviewWrite, admin: AdminUser, db: DatabaseSession):
    return success(review_report(db, report_id, admin, payload), message="审核结果已保存")


@router.post("/targets/{moderation_id}/restore")
def restore(moderation_id: int, payload: RestoreWrite, admin: AdminUser, db: DatabaseSession):
    return success(restore_target(db, moderation_id, admin, payload), message="内容已恢复，历史审核记录保留")
