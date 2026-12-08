import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../App.css";
import { API_BASE_URL } from "../api/client";

function Register() {
  // We keep the state variable as 'name' to match your backend DTO
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        if (response.status === 409) {
          throw new Error("Email is already registered.");
        }
        throw new Error("Registration failed. Password must be at least 8 characters.");
      }

      setSuccess(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#1b1a1d" }}>
      <div className="login-container" style={{ width: "100%", maxWidth: "410px", padding: "40px", background: "#1b1a1d", borderRadius: "16px", border: "1px solid #302d34" }}>
        
        <div className="brand-logo" style={{ justifyContent: "center", marginBottom: "40px" }}>
          <span className="logo-symbol">S</span>
          <span>SOCIAL<span className="brand-dot">.</span></span>
        </div>

        <div className="login-heading" style={{ textAlign: "center" }}>
          <span className="eyebrow">JOIN SOCIAL</span>
          <h2>Create an account<span>.</span></h2>
          <p>Start sharing your moments today.</p>
        </div>

        {error && <p style={{ color: "#ff6b6b", textAlign: "center", fontSize: "14px" }}>{error}</p>}
        {success && <p style={{ color: "#4ade80", textAlign: "center", fontSize: "14px" }}>Account created! Redirecting to login...</p>}

        <form className="login-form" onSubmit={handleRegister}>
          {/* LABEL CHANGED TO USERNAME */}
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            placeholder="devendra"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />

          <button className="login-button" type="submit">
            Create account
          </button>
        </form>

        <div className="signup-divider">
          <span></span>
          <p>ALREADY HAVE AN ACCOUNT?</p>
          <span></span>
        </div>

        <Link to="/login" style={{ textDecoration: "none" }}>
          <button className="signup-button" type="button" style={{ width: "100%" }}>
            Log in instead
          </button>
        </Link>
      </div>
    </div>
  );
}

export default Register;