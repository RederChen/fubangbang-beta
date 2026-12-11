from datetime import datetime
import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from src.schemas.user import SellerInfo
from src.schemas.tag import TagIds, TagRead

ForumCategory = Literal["备考", "新生", "宿舍", "学习", "生活"]


class PostWrite(BaseModel):
    image_urls: list[str] | None = Field(default=None, max_length=6)
    tag_ids: TagIds = Field(default_factory=list)
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=120)
    content: str = Field(min_length=1, max_length=10000)
    category: ForumCategory
    image_url: str = Field(default="", max_length=500)

    @field_validator("image_url")
    @classmethod
    def local_image_only(cls, value: str) -> str:
        if value and not re.fullmatch(r"(?:/api/uploads/[0-9a-f]{32}\.webp|/assets/images/[a-zA-Z0-9_-]+\.(?:png|jpg|webp))", value):
            raise ValueError("请使用平台上传的封面图片")
        return value

    @model_validator(mode="after")
    def validate_gallery(self):
        if 'image_urls' not in self.model_fields_set:
            return self
        if self.image_urls is None:
            raise ValueError('图片列表不能为null')
        if len(self.image_urls) != len(set(self.image_urls)):
            raise ValueError('帖子图片不能重复')
        for url in self.image_urls:
            if not url:
                raise ValueError('图片地址不能为空')
            self.local_image_only(url)
        return self


class CommentWrite(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    content: str = Field(min_length=1, max_length=1000)


class PostRead(BaseModel):
    image_urls: list[str] = Field(default_factory=list)
    tags: list[TagRead] = Field(default_factory=list)
    id: int
    title: str
    content: str
    summary: str
    category: ForumCategory
    tag: str
    tagType: str
    image_url: str
    author: SellerInfo
    comment_count: int
    created_at: datetime
    updated_at: datetime
    created_date: str


class CommentRead(BaseModel):
    id: int
    post_id: int
    content: str
    author: SellerInfo
    created_at: datetime
    updated_at: datetime


class PostPage(BaseModel):
    items: list[PostRead]
    total: int
    page: int
    page_size: int


class CommentPage(BaseModel):
    items: list[CommentRead]
    total: int
    page: int
    page_size: int
