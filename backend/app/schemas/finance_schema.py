from pydantic import BaseModel
from datetime import date

class FinanceBaseSchema(BaseModel):
    total_transactions: int
    total_products_sold: int
    total_revenue: float

class FinanceResponseSchema(FinanceBaseSchema):

    class Config:
        orm_mode = True

class DailyFinanceSchema(BaseModel):
    date: date
    total_transactions: int
    total_revenue: float
    total_items_sold: int


class TopProductSchema(BaseModel):
    product_id: int
    product_name: str
    total_sold: int
    total_revenue: float