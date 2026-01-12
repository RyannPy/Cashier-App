from pydantic import BaseModel
from datetime import datetime
from app.schemas.transaction_item_schema import TransactionItemCreateSchema, TransactionItemResponseSchema
from typing import List

class TransactionCreateSchema(BaseModel):
    items: List[TransactionItemCreateSchema]


class TransactionResponseSchema(BaseModel):
    id: int
    transaction_id: str
    date: datetime
    total_amount: int

    class Config:
        orm_mode = True

# DETAIL ITEMS TRANSACTION RESPONSE SCHEMA
class TransactionDetailResponseSchema(BaseModel):
    transaction_id: str
    date: datetime
    total_amount: int
    items: List[TransactionItemResponseSchema]

    class Config:
        orm_mode = True