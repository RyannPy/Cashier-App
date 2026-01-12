from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user_model import User
from app.schemas.auth_schema import LoginSchema, TokenSchema
from app.core.security import verify_password, create_access_token

router = APIRouter(
    prefix="/auth",
    tags=["Auth"]
)

@router.post("/login", response_model=TokenSchema)
def login(
    data: LoginSchema,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.username == data.username).first()

    if not user or not verify_password(
        data.password, user.hashed_password
    ):
        raise HTTPException(status_code=401, detail="Username atau password salah.")
    
    token = create_access_token({
        "sub" : user.username,
        "role" : "kasir"
    })

    return {"access_token" : token}