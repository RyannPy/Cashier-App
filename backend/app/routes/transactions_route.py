from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from uuid import uuid4

from app.database.database import get_db
from app.dependencies.auth_dependency import get_current_user
from app.models.product_model import Product
from app.models.transaction_model import Transaction
from app.models.transaction_item_model import TransactionItem
from app.models.user_model import User
from app.schemas.transaction_schema import (
    TransactionCreateSchema,
    TransactionResponseSchema,
    TransactionDetailResponseSchema,
)

router = APIRouter(
    prefix="/transactions",
    tags=["Transactions"],
    dependencies=[Depends(get_current_user)]

)

# CREATE TRANSACTION
@router.post("/", response_model=TransactionResponseSchema)
def create_transaction(
    transaction: TransactionCreateSchema,
    db: Session = Depends(get_db),
):
    total_amount = 0
    transaction_items_data = []

    # Validasi & hitung total
    for item in transaction.items:
        product = db.query(Product).filter(
            Product.id == item.product_id,
            Product.is_active == True
        ).first()

        if not product:
            raise HTTPException(
                status_code=404,
                detail=f"Product with ID {item.product_id} not found or inactive."
            )

        if product.stock < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for product {product.name}."
            )

        subtotal = product.price * item.quantity
        total_amount += subtotal

        transaction_items_data.append({
            "product_id": product.id,
            "quantity": item.quantity,
            "price_at_time": product.price
        })

    # Simpan transaksi utama
    new_transaction = Transaction(
        transaction_id=str(uuid4()),
        total_amount=total_amount
    )

    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)

    # Simpan item transaksi & update stok
    for item in transaction_items_data:
        transaction_item = TransactionItem(
            transaction_id=new_transaction.id,
            product_id=item["product_id"],
            quantity=item["quantity"],
            price_at_time=item["price_at_time"]
        )
        db.add(transaction_item)

        product = db.query(Product).filter(
            Product.id == item["product_id"]
        ).first()
        product.stock -= item["quantity"]

    db.commit()

    # Return response
    return new_transaction



# GET TRANSACTIONS
@router.get("/transactions", response_model=list[TransactionResponseSchema])
def get_transactions(
    db: Session = Depends(get_db)
):
    return db.query(Transaction).all()



# GET TRANSACTION BY ID
@router.get("/{transaction_id}", response_model=TransactionDetailResponseSchema)
def get_transaction_detail_by_id(
    transaction_id: str,
    db: Session = Depends(get_db)
):
    transaction = (
        db.query(Transaction)
        .options(
            joinedload(Transaction.items)
            .joinedload(TransactionItem.product)
        )
        .filter(Transaction.transaction_id == transaction_id)
        .first()
    )

    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")

    return {
        "transaction_id": transaction.transaction_id,
        "date": transaction.date,
        "total_amount": transaction.total_amount,
        "items": [
            {
                "id": item.id,
                "product_id": item.product_id,
                "product_name": item.product.name,
                "quantity": item.quantity,
                "price_at_time": item.price_at_time,
            }
            for item in transaction.items
        ],
    }

