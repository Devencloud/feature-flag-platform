import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../App.css";
import { API_BASE_URL } from "../api/client";

function LandingPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) throw new Error("Invalid email or password");

      const data = await response.json();
      
      // Save everything to localStorage
      localStorage.setItem("token", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("username", data.name);
      localStorage.setItem("userId", data.id);
      localStorage.setItem("userRole", data.role);

      navigate("/home");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="landing-page">
      <section className="brand-section">
        <header className="brand-header">
          <div className="brand-logo">
            <span className="logo-symbol">S</span>
            <span>SOCIAL<span className="brand-dot">.</span></span>
          </div>
        </header>

        <div className="brand-content">
          <div className="brand-heading">
            <h1>
              Your world,
              <br />
              <span>your moments.</span>
            </h1>
            <p>
              A little closer. A little more connected.
              <br />
              Share the moments that make life yours.
            </p>
          </div>

          <div className="visual-art">
            <div className="art-glow"></div>

            <div className="art-card art-card-left">
              <div className="art-image image-one">
                <span className="image-label">THE LITTLE THINGS</span>
              </div>
              <div className="art-card-caption">Moments worth keeping</div>
            </div>

            <div className="art-card art-card-main">
              <div className="art-image image-main">
                <div className="image-sun"></div>
                <div className="image-horizon"></div>
                <span className="image-label">LIFE IN COLOR</span>
              </div>
              <div className="art-card-caption">
                <span>✦</span> Make every moment count
              </div>
            </div>

            <div className="art-card art-card-right">
              <div className="art-image image-three">
                <span className="image-label">YOUR PEOPLE</span>
              </div>
              <div className="art-card-caption">Stay connected</div>
            </div>

            <div className="floating-heart">♥</div>
            <div className="floating-star">✦</div>
            <div className="floating-bubble">good vibes only ✨</div>
          </div>

          <div className="brand-footer">
            <span>CONNECT</span>
            <span className="footer-line"></span>
            <span>CREATE</span>
            <span className="footer-line"></span>
            <span>SHARE</span>
          </div>
        </div>
      </section>

      <section className="login-section">
        <div className="login-container">
          <div className="mobile-brand">
            <div className="brand-logo">
              <span className="logo-symbol">S</span>
              <span>SOCIAL<span className="brand-dot">.</span></span>
            </div>
          </div>

          <div className="login-heading">
            <span className="eyebrow">WELCOME BACK</span>
            <h2>Good to see you<span>.</span></h2>
            <p>Log in to catch up on what you've missed.</p>
          </div>

          {error && <p style={{ color: "#ff6b6b", fontSize: "14px", marginBottom: "10px" }}>{error}</p>}

          <form className="login-form" onSubmit={handleLogin}>
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button className="login-button" type="submit">
              Log in 
            </button>
          </form>

          <div className="signup-divider">
            <span></span>
            <p>NEW TO SOCIAL?</p>
            <span></span>
          </div>

          <Link to="/register" style={{ textDecoration: "none" }}>
            <button className="signup-button" type="button" style={{ width: "100%" }}>
              Create new account
            </button>
          </Link>

          <p className="login-note">
            By continuing, you agree to our <a href="#terms">Terms</a> and{" "}
            <a href="#privacy">Privacy Policy</a>.
          </p>
        </div>

        <footer className="login-footer">
          <span>© 2026 SOCIAL</span>
          <span>MADE FOR CONNECTION</span>
        </footer>
      </section>
    </main>
  );
}

export default LandingPage;