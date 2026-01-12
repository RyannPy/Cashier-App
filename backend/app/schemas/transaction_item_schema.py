from pydantic import BaseModel
from typing import List

class TransactionItemCreateSchema(BaseModel):
    product_id: int
    quantity: int

class TransactionItemResponseSchema(BaseModel):
    id: int
    product_id: int
    product_name: str
    quantity: int
    price_at_time: int

    class Config:
        orm_mode = True