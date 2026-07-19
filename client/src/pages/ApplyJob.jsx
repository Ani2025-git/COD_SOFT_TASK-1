import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function ApplyJob() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [form, setForm] = useState({ fullName: user?.name || "", email: user?.email || "", phone: "", coverLetter: "" });
  const [resumeFile, setResumeFile] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then(({ data }) => setJob(data.job)).catch(() => setError("Job not found."));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!resumeFile) {
      setError("Please attach your resume (PDF, DOC, or DOCX).");
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append("resume", resumeFile);
      await api.post(`/applications/${id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit your application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="container section empty-state">
        <h2>Application sent 🎉</h2>
        <p>We've emailed you a confirmation. You can track its status from your dashboard.</p>
        <Link to="/candidate/dashboard" className="btn btn-primary">Go to my dashboard</Link>
      </div>
    );
  }

  if (!job) return <div className="container section"><div className="spinner" /></div>;

  return (
    <div className="container section" style={{ maxWidth: "640px" }}>
      <Link to={`/jobs/${id}`} style={{ fontSize: "0.85rem", color: "var(--ink-soft)" }}>← Back to job</Link>
      <h1 style={{ fontSize: "1.6rem", marginTop: "10px" }}>Apply for {job.title}</h1>
      <p style={{ color: "var(--ink-soft)", marginBottom: "24px" }}>at {job.companyName} · {job.location}</p>

      <div className="card card-pad">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="field">
              <label htmlFor="fullName">Full name *</label>
              <input id="fullName" name="fullName" required value={form.fullName} onChange={handleChange} />
            </div>
            <div className="field">
              <label htmlFor="email">Email *</label>
              <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input id="phone" name="phone" value={form.phone} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="coverLetter">Cover letter</label>
            <textarea id="coverLetter" name="coverLetter" value={form.coverLetter} onChange={handleChange} placeholder="Tell them why you're a great fit (optional)" />
          </div>
          <div className="field">
            <label htmlFor="resume">Resume *</label>
            <input id="resume" type="file" accept=".pdf,.doc,.docx" onChange={(e) => setResumeFile(e.target.files[0])} />
            <div className="hint">PDF, DOC, or DOCX — up to 5MB.</div>
          </div>
          <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit application"}
          </button>
        </form>
      </div>
    </div>
  );
}
