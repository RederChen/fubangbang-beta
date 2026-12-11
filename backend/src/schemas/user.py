from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator
import re


class UserRead(BaseModel):
    id: int
    username: str
    email: EmailStr
    avatar: str
    contact: str | None = None
    bio: str | None = None
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserUpdate(BaseModel):
    model_config = ConfigDict(extra='forbid')
    username: str | None = Field(default=None, min_length=2, max_length=50)
    email: EmailStr | None = None
    avatar: str | None = Field(default=None, max_length=500)
    contact: str | None = Field(default=None, max_length=100)
    bio: str | None = Field(default=None, max_length=255)

    @field_validator('username', 'email', 'avatar', mode='before')
    @classmethod
    def nonnull_text(cls, value):
        if not isinstance(value, str):
            raise ValueError('字段必须为非空字符串')
        value = value.strip()
        if not value:
            raise ValueError('字段不能为空')
        return value

    @field_validator('avatar')
    @classmethod
    def internal_avatar(cls, value):
        if not re.fullmatch(r'/api/uploads/[a-f0-9]{32}\.webp|/assets/avatars/[\w-]+\.(png|webp|jpg)', value):
            raise ValueError('请通过图片上传选择头像')
        return value


class PasswordChange(BaseModel):
    model_config = ConfigDict(extra='forbid')
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=6, max_length=128)
    confirm_password: str = Field(min_length=6, max_length=128)

    @model_validator(mode='after')
    def matching_passwords(self):
        if self.new_password != self.confirm_password:
            raise ValueError('两次输入的新密码不一致')
        if self.new_password == self.current_password:
            raise ValueError('新密码不能与当前密码相同')
        if not self.new_password.strip():
            raise ValueError('密码不能全为空格')
        return self


class SellerInfo(BaseModel):
    id: int
    name: str
    avatar: str


class SellerContact(BaseModel):
    id: int
    name: str
    avatar: str
    email: EmailStr
    contact: str | None = None

