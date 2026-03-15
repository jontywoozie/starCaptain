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

## 传统 ECS 部署模板

项目里已经提供了传统部署模板：

- `deploy/orbital-access.service`：后端 systemd 服务
- `deploy/nginx-orbital-access.conf`：Nginx 站点配置

## Docker 部署

如果你的 ECS 是较老的 CentOS 7，推荐直接使用 Docker 部署，避免宿主机 Python 和 Node 版本过旧的问题。

项目已经包含这些 Docker 文件：

- `backend/Dockerfile`
- `frontend/Dockerfile`
- `frontend/deploy/nginx.conf`
- `compose.yaml`

### 服务器部署流程

1. 安装 Docker 与 Docker Compose
2. `git clone` 项目
3. 按需修改 `compose.yaml` 中的环境变量
4. 执行：

```bash
docker compose up -d --build
```

启动后：

- 前端访问：`http://你的服务器公网IP`
- 后端接口：`http://你的服务器公网IP/api/login`
