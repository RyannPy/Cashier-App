from fastapi import FastAPI
from app.database.database import engine, Base
from fastapi.middleware.cors import CORSMiddleware

# IMPORT ROUTES
from app.routes.products_route import router as products_router
from app.routes.auth_route import router as auth_router
from app.routes.transactions_route import router as transactions_router
from app.routes.finance_route import router as finance_router

app = FastAPI()

origins = [
    "http://localhost:5173",  # React
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

# INCLUDE ROUTES
app.include_router(products_router)
app.include_router(auth_router)
app.include_router(transactions_router)
app.include_router(finance_router)
