
import { Link } from "react-router-dom";
import { logout } from "../api";
import "./Base.css";

export default function Base() {
    const isLoggedIn =
        localStorage.getItem("accessToken") ||
        localStorage.getItem("refreshToken");

    return (
        <div className="base-page">
            <header className="base-header">
                <Link to="/" className="base-brand">
                    Flag Console
                </Link>

                {isLoggedIn ? (
                    <button
                        onClick={logout}
                        className="base-signin"
                    >
                        Sign out <span>→</span>
                    </button>
                ) : (
                    <Link to="/login" className="base-signin">
                        Sign in <span>→</span>
                    </Link>
                )}
            </header>

            <main className="base-content">
                <section className="base-hero">
                    <div className="base-eyebrow">
                        <span className="base-status-dot"></span>
                        FEATURE FLAG MANAGEMENT
                    </div>

                    <h1>
                        Release with a dial,
                        <br />
                        <span>not a deploy.</span>
                    </h1>

                    <p className="base-description">
                        Control how your features reach users. Start small, monitor
                        your rollout, and gradually make new functionality available
                        without deploying your application again.
                    </p>

                    <div className="base-actions">
                        <Link to="/login" className="base-primary-button">
                            Access Dashboard <span>→</span>
                        </Link>

                        <a href="#features" className="base-secondary-button">
                            Explore features
                        </a>
                    </div>

                    <div className="base-hero-note">
                        Built for controlled releases and progressive delivery.
                    </div>
                </section>

                <section className="base-features" id="features">
                    <div className="base-section-heading">
                        <span>WHAT YOU CAN DO</span>
                        <h2>Control every release.</h2>
                        <p>
                            Manage feature availability with simple, targeted controls.
                        </p>
                    </div>

                    <div className="base-feature-grid">
                        <article className="base-feature-card">
                            <div className="base-feature-number">01</div>
                            <h3>Feature Management</h3>
                            <p>
                                Create, enable, disable, edit, and archive feature flags
                                from one central dashboard.
                            </p>
                        </article>

                        <article className="base-feature-card">
                            <div className="base-feature-number">02</div>
                            <h3>Percentage Rollouts</h3>
                            <p>
                                Gradually expose a feature to a percentage of users
                                instead of releasing it to everyone at once.
                            </p>
                        </article>

                        <article className="base-feature-card">
                            <div className="base-feature-number">03</div>
                            <h3>User Targeting</h3>
                            <p>
                                Control feature access using specific user IDs and
                                application roles.
                            </p>
                        </article>

                        <article className="base-feature-card">
                            <div className="base-feature-number">04</div>
                            <h3>Release Control</h3>
                            <p>
                                Quickly switch features off, and restore archived flags
                                when you need them again.
                            </p>
                        </article>
                    </div>
                </section>

                <footer className="base-footer">
                    <span>Flag Console</span>
                    <span>Controlled releases. Safer deployments.</span>
                </footer>
            </main>
        </div>
    );
}
