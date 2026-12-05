from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, AfterValidator


def unique_ids(values: list[int]) -> list[int]:
    if len(values) != len(set(values)):
        raise ValueError("请勿重复选择标签")
    return values


TagIds = Annotated[
    list[Annotated[int, Field(strict=True, gt=0)]],
    Field(max_length=3),
    AfterValidator(unique_ids),
]


class TagRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
