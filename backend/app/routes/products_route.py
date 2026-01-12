from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

# PREPARE
from app.database.database import get_db
from app.dependencies.auth_dependency import get_current_user
from app.models.product_model import Product
from app.schemas.product_schema import ProductCreateSchema, ProductUpdateSchema, ProductResponseSchema


router = APIRouter(
    prefix="/products",
    tags=["Products"],
    dependencies=[Depends(get_current_user)]
)


# GET ALL
@router.get("/", response_model=list[ProductResponseSchema])
def get_products(db: Session = Depends(get_db)):
    products = db.query(Product).all()
    if not products:
        raise HTTPException(status_code=404, detail="No products found")
    return products

# GET ACTIVE PRODUCTS
@router.get("/active", response_model=list[ProductResponseSchema])
def get_active_products(db: Session = Depends(get_db)):
    products = db.query(Product).filter(Product.is_active == True).all()
    if not products:
        raise HTTPException(status_code=404, detail="No active products found")
    return products


# CREATE
@router.post("/", response_model=ProductResponseSchema)
def create_product(product: ProductCreateSchema, db: Session = Depends(get_db)):
    new_product = Product(**product.dict())
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product

# READ
@router.get("/{product_id}", response_model=ProductResponseSchema)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product  

# UPDATE
@router.put("/{product_id}", response_model=ProductResponseSchema)
def update_product(product_id: int, product_update: ProductUpdateSchema, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    for key, value in product_update.dict(exclude_unset=True).items():
        setattr(product, key, value)
    db.commit()
    db.refresh(product)
    return product

# ACTIVATE/DEACTIVATE PRODUCT
@router.patch("/{product_id}/toggle")
def toggle_product_status(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    product.is_active = not product.is_active
    db.commit()
    db.refresh(product)

    return product

