# 轨道访客终端

这是一个适合练习“前后端联调 + JWT 登录 + 最终部署上线”的最小案例。

## 技术栈

- 前端：React + Vite
- 后端：FastAPI
- 鉴权：JWT + 用户名密码
- 数据：不接数据库，使用固定演示账号

## 启动后端

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

后端默认运行在 `http://127.0.0.1:8000`。

## 启动前端

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

前端默认运行在 `http://127.0.0.1:5173`。

## 接口说明

- `POST /api/login`
  - 请求体：`{ "username": "你的用户名", "password": "你的密码" }`
  - 返回：JWT Token
- `GET /api/profile`
  - 请求头：`Authorization: Bearer <token>`
  - 返回：固定的中文任务信息

## 可选环境变量

- `APP_SECRET_KEY`
- `ACCESS_TOKEN_EXPIRE_MINUTES`
- `DEMO_USERNAME`
- `DEMO_PASSWORD`

## 下一步部署建议

- 前端部署到 Vercel 或 Netlify
- 后端部署到 Render 或 Railway
- 前端中的 API 地址改成你部署后的后端域名
