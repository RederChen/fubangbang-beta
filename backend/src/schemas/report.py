from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

ReportTarget = Literal["PRODUCT", "GUIDE"]
ReportReason = Literal["SPAM", "FRAUD", "PROHIBITED", "HARASSMENT", "MISLEADING", "OTHER"]
REASONS = [
    {"value": "SPAM", "label": "广告或重复信息"},
    {"value": "FRAUD", "label": "疑似诈骗"},
    {"value": "PROHIBITED", "label": "违规或违禁内容"},
    {"value": "HARASSMENT", "label": "骚扰或侵犯隐私"},
    {"value": "MISLEADING", "label": "虚假或误导信息"},
    {"value": "OTHER", "label": "其他问题"},
]


class ReportWrite(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    target_type: ReportTarget
    target_id: int = Field(gt=0, strict=True)
    reason: ReportReason
    description: str = Field(default="", max_length=1000)

    @field_validator("description")
    @classmethod
    def no_null_characters(cls, value: str) -> str:
        if "\x00" in value:
            raise ValueError("说明中不能包含空字符")
        return value

    @model_validator(mode="after")
    def explain_other(self):
        if self.reason == "OTHER" and len(self.description) < 5:
            raise ValueError("选择其他问题时，请填写至少 5 个字的说明")
        return self


class ReportRead(BaseModel):
    id: int
    target_type: ReportTarget
    target_id: int
    target_title: str
    target_exists: bool
    reason: ReportReason
    description: str
    status: Literal["PENDING", "UPHELD", "DISMISSED"]
    created_at: datetime
    processing_note: str | None = None
    reviewed_at: datetime | None = None
    target_hidden: bool = False


class ReportReceipt(BaseModel):
    created: bool
    report: ReportRead


class ReportPage(BaseModel):
    items: list[ReportRead]
    total: int
    page: int
    page_size: int
