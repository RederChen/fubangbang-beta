from fastapi import APIRouter, Query, Response

from src.dependencies.auth import CurrentUser, DatabaseSession
from src.schemas.common import ApiResponse, success
from src.schemas.report import REASONS, ReportPage, ReportRead, ReportReceipt, ReportWrite
from src.services.report_service import list_own_reports, own_report, read_report, submit_report

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("/reasons")
def reasons():
    return success(REASONS)


@router.post("", response_model=ApiResponse[ReportReceipt])
def create_report(payload: ReportWrite, current_user: CurrentUser, db: DatabaseSession, response: Response):
    report, created = submit_report(db, current_user, payload)
    response.status_code = 201 if created else 200
    return success(ReportReceipt(created=created, report=read_report(db, report)),
                   code=response.status_code, message="举报已保存，待处理" if created else "已提交过该内容，请查看原记录")


@router.get("/mine", response_model=ApiResponse[ReportPage])
def mine(current_user: CurrentUser, db: DatabaseSession,
         page: int = Query(1, ge=1, le=1000000), page_size: int = Query(20, ge=1, le=50)):
    return success(ReportPage(**list_own_reports(db, current_user, page, page_size)))


@router.get("/{report_id}", response_model=ApiResponse[ReportRead])
def detail(report_id: int, current_user: CurrentUser, db: DatabaseSession):
    return success(read_report(db, own_report(db, current_user, report_id)))
