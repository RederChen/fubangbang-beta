from fastapi import APIRouter

from src.dependencies.auth import DatabaseSession
from src.schemas.common import ApiResponse, success
from src.schemas.tag import TagRead
from src.services.tag_service import list_tags

router = APIRouter(prefix="/tags", tags=["Tags"])


@router.get("", response_model=ApiResponse[list[TagRead]])
def tags(db: DatabaseSession):
    return success([TagRead.model_validate(tag) for tag in list_tags(db)])
