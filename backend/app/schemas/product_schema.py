from pydantic import BaseModel
from typing import Optional

class ProductBaseSchema(BaseModel):
    name: str
    price: int
    stock: int
    description: Optional[str] = None
    image_url: Optional[str] = None

class ProductCreateSchema(ProductBaseSchema):
    pass

class ProductUpdateSchema(ProductBaseSchema):
    name: Optional[str] = None
    price: Optional[int] = None
    stock: Optional[int] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None

class ProductResponseSchema(BaseModel):
    id: int
    name: str
    price: int
    stock: int
    description: Optional[str] = None
    image_url: Optional[str] = None
    is_active: Optional[bool]
    
    class Config:
        from_attributes = True

