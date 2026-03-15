import { startTransition, useEffect, useState } from "react";
import { clearStoredToken, getProfile, getStoredToken, login, setStoredToken } from "./api.js";

function LoginForm({ busy, error, onLogin }) {
  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function submit(event) {
    event.preventDefault();
    onLogin(form);
  }

  return (
    <section className="card card--hero">
      <p className="eyebrow">K-7 轨道中继站</p>
      <h1>访客接入终端</h1>
      <p className="lead">
        一个适合练习 React、Python、JWT 登录与部署上线的迷你联调项目。
      </p>

      <div className="credential-hint">
        <span>演示账号信息</span>
        <strong>用户名和密码已单独告知</strong>
      </div>

      <form className="login-form" onSubmit={submit}>
        <label>
          用户名
          <input
            autoComplete="username"
            name="username"
            onChange={updateField}
            placeholder="请输入用户名"
            value={form.username}
          />
        </label>

        <label>
          密码
          <input
            autoComplete="current-password"
            name="password"
            onChange={updateField}
            placeholder="请输入密码"
            type="password"
            value={form.password}
          />
        </label>

        <button disabled={busy} type="submit">
          {busy ? "正在验证身份..." : "进入空间站"}
        </button>
      </form>

      {error ? <p className="error-banner">{error}</p> : null}
    </section>
  );
}

function ProfileView({ busy, error, onLogout, profile }) {
  return (
    <section className="card card--dashboard">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">安全简报</p>
          <h1>{profile?.codename ?? "..."}</h1>
        </div>

        <button className="ghost-button" onClick={onLogout} type="button">
          退出登录
        </button>
      </div>

      {busy ? <p className="status-line">正在解码你的任务简报...</p> : null}
      {error ? <p className="error-banner">{error}</p> : null}

      {profile ? (
        <div className="grid">
          <article className="panel">
            <span>访问等级</span>
            <strong>{profile.access_level}</strong>
          </article>
          <article className="panel">
            <span>当前站点</span>
            <strong>{profile.station}</strong>
          </article>
          <article className="panel panel--wide">
            <span>简报内容</span>
            <p>{profile.briefing}</p>
          </article>
          <article className="panel panel--wide">
            <span>部署提示</span>
            <ul>
              {profile.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </article>
        </div>
      ) : null}
    </section>
  );
}

export default function App() {
  const [token, setToken] = useState(() => getStoredToken());
  const [profile, setProfile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setProfile(null);
      return;
    }

    let cancelled = false;

    async function loadProfile() {
      setBusy(true);
      setError("");
      try {
        const payload = await getProfile(token);
        if (!cancelled) {
          startTransition(() => {
            setProfile(payload);
          });
        }
      } catch (requestError) {
        if (!cancelled) {
          clearStoredToken();
          setToken(null);
          setProfile(null);
          setError(requestError.message);
        }
      } finally {
        if (!cancelled) {
          setBusy(false);
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleLogin(credentials) {
    setBusy(true);
    setError("");
    try {
      const payload = await login(credentials);
      setStoredToken(payload.access_token);
      setToken(payload.access_token);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function handleLogout() {
    clearStoredToken();
    setToken(null);
    setProfile(null);
    setError("");
  }

  return (
    <main className="app-shell">
      <div className="background-orb background-orb--one" />
      <div className="background-orb background-orb--two" />
      {!token ? (
        <LoginForm busy={busy} error={error} onLogin={handleLogin} />
      ) : (
        <ProfileView busy={busy} error={error} onLogout={handleLogout} profile={profile} />
      )}
    </main>
  );
}
