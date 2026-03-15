from __future__ import annotations

import os
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from auth import create_access_token, decode_access_token, verify_password


SECRET_KEY = os.getenv("APP_SECRET_KEY", "dev-secret-change-me")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
DEMO_USERNAME = os.getenv("DEMO_USERNAME", "captain")
DEMO_PASSWORD = os.getenv("DEMO_PASSWORD", "starlight-9")
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")


app = FastAPI(
    title="轨道访客 API",
    description="一个用于练习前后端联调与 JWT 登录的迷你服务。",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in ALLOWED_ORIGINS if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


class ProfileResponse(BaseModel):
    codename: str
    access_level: str
    station: str
    briefing: str
    tips: list[str]


def get_current_user(
    authorization: Annotated[str | None, Header()] = None,
) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="缺少 Bearer Token，请先登录。",
        )

    token = authorization.split(" ", 1)[1].strip()
    payload = decode_access_token(token, SECRET_KEY)
    username = payload.get("sub")
    if username != DEMO_USERNAME:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="当前用户不存在或未授权。",
        )
    return username


@app.post("/api/login", response_model=LoginResponse)
def login(body: LoginRequest) -> LoginResponse:
    is_valid_username = body.username == DEMO_USERNAME
    is_valid_password = verify_password(body.password, DEMO_PASSWORD)
    if not (is_valid_username and is_valid_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名或密码错误。",
        )

    access_token = create_access_token(
        subject=body.username,
        secret_key=SECRET_KEY,
        expires_minutes=ACCESS_TOKEN_EXPIRE_MINUTES,
    )
    return LoginResponse(
        access_token=access_token,
        expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@app.get("/api/profile", response_model=ProfileResponse)
def read_profile(current_user: Annotated[str, Depends(get_current_user)]) -> ProfileResponse:
    return ProfileResponse(
        codename=f"{current_user.upper()} 指挥官",
        access_level="极光级权限",
        station="K-7 轨道中继站",
        briefing=(
            "欢迎回来，指挥官。当前太阳风平稳，观测甲板已重新开放，"
            "咖啡机也成功度过了昨夜的高负载运转。"
        ),
        tips=[
            "前端和后端可以分别部署到不同平台。",
            "JWT 可以让前端在无服务端会话的情况下完成身份校验。",
            "这个示例不接数据库，所以重启服务不会带来额外的数据迁移成本。",
        ],
    )
