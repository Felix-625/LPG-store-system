// ─────────────────────────────────────────────
// MainLayout.jsx — sidebar + top bar + page content
// ─────────────────────────────────────────────
import { NavLink, Outlet } from "react-router-dom";
import "./MainLayout.css";

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/products",  label: "Products" },
  { to: "/pos",       label: "POS" },
  { to: "/sales",     label: "Sales" },
  { to: "/reports",   label: "Reports" },
];

export default function MainLayout() {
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

      {/* Main content area */}
      <div className="main-area">
        <header className="topbar">
          <span>Welcome</span>
        </header>
        <main className="content">
          {/* Outlet is where the matched page renders */}
          <Outlet />
        </main>
      </div>
    </div>
  );
}