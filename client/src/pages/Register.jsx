import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("candidate");
  const [form, setForm] = useState({ name: "", email: "", password: "", companyName: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await register({ ...form, role });
      navigate(user.role === "employer" ? "/employer/dashboard" : "/candidate/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="card card-pad auth-card">
        <h2>Create your account</h2>
        <p className="auth-sub">Join JobBoard as a candidate or an employer.</p>

        <div className="role-toggle">
          <button type="button" className={role === "candidate" ? "active" : ""} onClick={() => setRole("candidate")}>
            I'm a candidate
          </button>
          <button type="button" className={role === "employer" ? "active" : ""} onClick={() => setRole("employer")}>
            I'm an employer
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" name="name" required value={form.name} onChange={handleChange} />
          </div>

          {role === "employer" && (
            <div className="field">
              <label htmlFor="companyName">Company name</label>
              <input id="companyName" name="companyName" required value={form.companyName} onChange={handleChange} />
            </div>
          )}

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={handleChange}
            />
            <div className="hint">At least 6 characters.</div>
          </div>

          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? "Creating account…" : `Sign up as ${role}`}
          </button>
        </form>

        <p style={{ marginTop: "18px", fontSize: "0.88rem", textAlign: "center", color: "var(--ink-soft)" }}>
          Already have an account? <Link to="/login" style={{ color: "var(--brand)", fontWeight: 600 }}>Log in</Link>
        </p>
      </div>
    </div>
  );
}
