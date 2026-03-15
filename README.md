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

## 本地开发说明

前端默认使用同域 `/api`，适合部署到 ECS 时交给 Nginx 统一转发。

如果你在本地直接用 Vite 开发，可以临时指定后端地址：

```powershell
$env:VITE_API_BASE_URL="http://127.0.0.1:8000/api"
npm.cmd run dev
```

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
- `ALLOWED_ORIGINS`

`ALLOWED_ORIGINS` 支持逗号分隔多个来源，例如：

```txt
http://localhost:5173,http://你的服务器公网IP
```

## ECS 部署准备

项目里已经提供了部署模板：

- `deploy/orbital-access.service`：后端 systemd 服务
- `deploy/nginx-orbital-access.conf`：Nginx 站点配置

推荐的 ECS 部署结构：

- Nginx 对外提供 `80/443`
- 前端构建产物位于 `frontend/dist`
- FastAPI 仅监听 `127.0.0.1:8000`
- Nginx 将 `/api/*` 转发到 FastAPI

## 下一步

你接下来可以登录 CentOS 服务器，安装运行环境，然后 `git clone` 这个仓库开始部署。
