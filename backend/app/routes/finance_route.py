from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session
from datetime import date, timedelta

from app.dependencies.auth_dependency import get_current_user
from app.models.product_model import Product
from app.models.transaction_item_model import TransactionItem
from app.schemas.finance_schema import DailyFinanceSchema, FinanceResponseSchema, TopProductSchema
from app.database.database import get_db
from app.models.transaction_model import Transaction

router = APIRouter(
    prefix="/finance",
    tags=["Finance"],
    dependencies=[Depends(get_current_user)]

)

# GET FINANCIAL SUMMARY
@router.get("/summary", response_model=FinanceResponseSchema)
def get_financial_summary(db: Session = Depends(get_db)):
    total_transactions = db.query(Transaction).count()
    total_products_sold = db.query(Transaction).join(Transaction.items).with_entities(
        func.sum(TransactionItem.quantity)
    ).scalar() or 0
    total_revenue = db.query(Transaction).with_entities(
        func.sum(Transaction.total_amount)
    ).scalar() or 0

    summary = FinanceResponseSchema(
        id=1,
        total_transactions=total_transactions,
        total_products_sold=total_products_sold,
        total_revenue=total_revenue
    )
    return summary

# GET FINANCIAL TODAY
@router.get("/summary/today", response_model=FinanceResponseSchema)
def get_financial_summary_today(db: Session = Depends(get_db)):

    today = date.today()
    total_transactions = db.query(Transaction).filter(
        func.date(Transaction.date) == today
    ).count()
    total_products_sold = db.query(Transaction).join(Transaction.items).filter(
        func.date(Transaction.date) == today
    ).with_entities(
        func.sum(TransactionItem.quantity)
    ).scalar() or 0
    total_revenue = db.query(Transaction).filter(
        func.date(Transaction.date) == today
    ).with_entities(
        func.sum(Transaction.total_amount)
    ).scalar() or 0

    summary = FinanceResponseSchema(
        total_transactions=total_transactions,
        total_products_sold=total_products_sold,
        total_revenue=total_revenue
    )
    
    return summary




# GET FINANCE DAILY
@router.get("/daily", response_model=list[DailyFinanceSchema])
def get_daily_finance(start: date , end: date, db: Session = Depends(get_db)):
        
    results = (
        db.query(
            func.date(Transaction.date).label("date"),
            func.count(Transaction.id).label("total_transactions"),
            func.coalesce(func.sum(Transaction.total_amount), 0).label("total_revenue"),
            func.coalesce(func.sum(TransactionItem.quantity), 0).label("total_items_sold")
        )
        .join(TransactionItem, Transaction.id == TransactionItem.transaction_id)
        .filter(func.date(Transaction.date).between(start, end))
        .group_by(func.date(Transaction.date))
        .order_by(func.date(Transaction.date))
        .all()
    )

    return [
        {
            "date": r.date,
            "total_transactions": r.total_transactions,
            "total_revenue": r.total_revenue,
            "total_items_sold": r.total_items_sold
        }
        for r in results
    ]


# GET FINANCE TOP PRODUCT
@router.get("/top-products", response_model=list[TopProductSchema])
def get_top_products(limit: int = 5, db: Session = Depends(get_db)):
    results = (
        db.query(
            Product.id.label("product_id"),
            Product.name.label("product_name"),
            func.sum(TransactionItem.quantity).label("total_sold"),
            func.sum(
                TransactionItem.quantity * TransactionItem.price_at_time
            ).label("total_revenue")
        )
        .join(TransactionItem, Product.id == TransactionItem.product_id)
        .group_by(Product.id, Product.name)
        .order_by(func.sum(TransactionItem.quantity).desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "product_id": r.product_id,
            "product_name": r.product_name,
            "total_sold": r.total_sold,
            "total_revenue": r.total_revenue
        }
        for r in results
    ]
