
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

function Sidebar({ isOpen, onNavigate }) {
  const navigate = useNavigate();

  // Get logged-in user details
  const user = JSON.parse(
    localStorage.getItem("user") ||
    sessionStorage.getItem("user") ||
    "{}"
  );

  const userName = user.name || user.username || "SnapURL User";
  const userEmail = user.email || "Personal Account";

  const userInitial = userName.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");

    localStorage.removeItem("user");
    sessionStorage.removeItem("user");

    if (onNavigate) {
      onNavigate();
    }

    navigate("/login", { replace: true });
  };

  return (
    <aside
      className={`dashboard-sidebar ${isOpen ? "sidebar-open" : ""}`}
    >
      {/* Brand */}
      <div className="sidebar-brand">
        <span className="brand-icon">
          <svg
            viewBox="0 0 24 24"
            width="23"
            height="23"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        </span>
        <span>SnapURL</span>
      </div>

      {/* My Workspace */}
      <div className="sidebar-workspace">
        <div className="workspace-avatar">
          {userInitial}
        </div>

        <div className="workspace-info">
          <h4>{userName}</h4>
          <p>{userEmail}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-navigation">
        <NavLink
          to="/dashboard"
          onClick={onNavigate}
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="sidebar-icon">▦</span>
          Dashboard
        </NavLink>

        <NavLink
          to="/links"
          end
          onClick={onNavigate}
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="sidebar-icon">↗</span>
          My Links
        </NavLink>
      </nav>

      {/* Account & Logout */}
      <div className="sidebar-bottom">
        <div className="sidebar-user-avatar">
          {userInitial}
        </div>

        <div className="sidebar-user-info">
          <h4>{userName}</h4>
          <p>{userEmail}</p>
        </div>

        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="M16 17l5-5-5-5" />
            <path d="M21 12H9" />
          </svg>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
