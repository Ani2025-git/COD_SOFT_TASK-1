import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  const dashboardPath = user?.role === "employer" ? "/employer/dashboard" : "/candidate/dashboard";

  return (
    <header className="site-header">
      <div className="inner">
        <Link to="/" className="brand-logo" onClick={() => setOpen(false)}>
          <span className="pin" />
          JobBoard
        </Link>

        <button className="nav-toggle" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          ☰
        </button>

        <nav className={`nav-links ${open ? "open" : ""}`}>
          <NavLink to="/jobs" onClick={() => setOpen(false)}>Find Jobs</NavLink>
          {user?.role === "employer" && (
            <NavLink to="/employer/post-job" onClick={() => setOpen(false)}>Post a Job</NavLink>
          )}
          {user && <NavLink to={dashboardPath} onClick={() => setOpen(false)}>Dashboard</NavLink>}

          <div className="nav-actions">
            {!user ? (
              <>
                <Link to="/login" className="btn btn-outline btn-sm" onClick={() => setOpen(false)}>
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>
                  Sign up
                </Link>
              </>
            ) : (
              <>
                <span style={{ fontSize: "0.85rem", color: "var(--ink-soft)" }}>Hi, {user.name.split(" ")[0]}</span>
                <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                  Log out
                </button>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
