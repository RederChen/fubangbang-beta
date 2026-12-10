from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class ReviewWrite(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    decision: Literal["UPHELD", "DISMISSED"]
    action: Literal["KEEP", "HIDE"] = "KEEP"
    note: str = Field(min_length=5, max_length=1000)
    expected_version: int = Field(ge=0, strict=True)

    @field_validator("note")
    @classmethod
    def valid_note(cls, value):
        if "\x00" in value:
            raise ValueError("处理说明不能包含空字符")
        return value

    @model_validator(mode="after")
    def consistent_action(self):
        if self.decision == "DISMISSED" and self.action != "KEEP":
            raise ValueError("驳回举报不能下架内容")
        return self


class RestoreWrite(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    note: str = Field(min_length=5, max_length=1000)
    expected_version: int = Field(ge=1, strict=True)
    request_id: UUID
    _valid_note = field_validator("note")(ReviewWrite.valid_note.__func__)


class AuditRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    report_id: int | None
    moderation_id: int | None
    actor_name: str
    action: str
    note: str
    hidden_before: bool
    hidden_after: bool
    version_before: int
    version_after: int
    created_at: datetime
