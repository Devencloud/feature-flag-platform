
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await login({ email, password });

      localStorage.setItem("accessToken", response.accessToken);
      localStorage.setItem("refreshToken", response.refreshToken);
      localStorage.setItem("adminEmail", email.trim());

      navigate("/home");
    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <header className="login-header">
        <Link to="/" className="login-brand">
          Flag Console
        </Link>

        <span className="login-header-label">ADMIN CONSOLE</span>
      </header>

      <main className="login-content">
        <div className="login-panel">
          <div className="login-eyebrow">
            <span className="login-dot"></span>
            SECURE ACCESS
          </div>

          <h1>Welcome back.</h1>

          <p className="login-description">
            Sign in to manage your feature flags and control releases.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            {error && <div className="login-error">{error}</div>}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="login-bottom-note">
            Authorized administrators only.
          </div>
        </div>

        <Link to="/" className="login-back-link">
          ← Back to Flag Console
        </Link>
      </main>
    </div>
  );
}
