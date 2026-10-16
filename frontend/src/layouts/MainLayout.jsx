// ─────────────────────────────────────────────
// MainLayout.jsx — sidebar + topbar + content
// Topbar shows the current user and a Logout button.
// ─────────────────────────────────────────────
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { getCurrentUser, clearAuth } from "../lib/auth";
import "./MainLayout.css";

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/products",  label: "Products" },
  { to: "/pos",       label: "POS" },
  { to: "/sales",     label: "Sales" },
  { to: "/reports",   label: "Reports" },
];

export default function MainLayout() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const handleLogout = () => {
    clearAuth();
    navigate("/login", { replace: true });
  };

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <h1 className="brand">LPG Store</h1>
        <nav>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main area */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-user">
            {user ? (
              <>
                <span className="user-name">{user.fullName || user.username}</span>
                <span className="user-role">{user.role}</span>
              </>
            ) : (
              <span>Not signed in</span>
            )}
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}