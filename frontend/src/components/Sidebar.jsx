import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { logout } from "../api";
import "./Sidebar.css";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  const adminEmail = localStorage.getItem("adminEmail");

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        {!collapsed && (
          <Link to="/" className="sidebar-brand">
            Flag Console
          </Link>
        )}

        <button
          className="sidebar-toggle"
          onClick={() => setCollapsed((prev) => !prev)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "→" : "←"}
        </button>
      </div>

      {!collapsed && (
        <div className="sidebar-admin">
          <span className="sidebar-admin-label">SIGNED IN AS</span>
          <span className="sidebar-admin-email">{adminEmail}</span>
        </div>
      )}

      <nav className="sidebar-nav">
        <NavLink to="/home" end className="sidebar-link">
          <span className="sidebar-icon">⌂</span>
          {!collapsed && <span>Home</span>}
        </NavLink>

        <NavLink to="/archived" className="sidebar-link">
          <span className="sidebar-icon">▣</span>
          {!collapsed && <span>Archived Flags</span>}
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <button className="sidebar-logout" onClick={logout} title="Sign out">
          <span className="sidebar-icon">↪</span>
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  );
}