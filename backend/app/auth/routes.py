from fastapi import APIRouter, Depends, HTTPException, Response

from .deps import get_current_user, get_user_store
from .schemas import LoginRequest, SignupRequest, UserOut
from .security import DUMMY_HASH, clear_session_cookie, hash_password, set_session_cookie, verify_password
from .store import UserExists, UserStore

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/signup", status_code=201, response_model=UserOut)
def signup(body: SignupRequest, response: Response, store: UserStore = Depends(get_user_store)):
    try:
        store.create(body.username, hash_password(body.password))
    except UserExists:
        raise HTTPException(status_code=409, detail="Username already taken")
    set_session_cookie(response, body.username)
    return UserOut(username=body.username)


@router.post("/login", response_model=UserOut)
def login(body: LoginRequest, response: Response, store: UserStore = Depends(get_user_store)):
    user = store.get(body.username)
    ok = verify_password(user["password_hash"] if user else DUMMY_HASH, body.password)
    if not user or not ok:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    set_session_cookie(response, user["username"])
    return UserOut(username=user["username"])


@router.post("/logout", status_code=204)
def logout(response: Response):
    clear_session_cookie(response)
    response.status_code = 204
    return response


@router.get("/me", response_model=UserOut)
def me(username: str = Depends(get_current_user)):
    return UserOut(username=username)
