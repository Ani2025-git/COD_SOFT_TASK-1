import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { SERVER_ORIGIN } from "../api/axios";
import { useAuth } from "../context/AuthContext";

const STATUS_LABELS = {
  submitted: "Submitted",
  under_review: "Under Review",
  interview: "Interview",
  rejected: "Not Selected",
  hired: "Hired",
};

function ApplicationsPanel() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/applications/mine").then(({ data }) => setApplications(data.applications)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;

  if (applications.length === 0)
    return (
      <div className="empty-state">
        <p>You haven't applied to any jobs yet.</p>
        <Link to="/jobs" className="btn btn-primary">Browse open roles</Link>
      </div>
    );

  return (
    <div className="table-wrap card">
      <table>
        <thead>
          <tr>
            <th>Job</th>
            <th>Company</th>
            <th>Status</th>
            <th>Applied</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((a) => (
            <tr key={a._id}>
              <td>
                {a.job ? <Link to={`/jobs/${a.job._id}`} style={{ color: "var(--brand)", fontWeight: 600 }}>{a.job.title}</Link> : "Job removed"}
              </td>
              <td>{a.job?.companyName}</td>
              <td><span className={`status-badge status-${a.status}`}>{STATUS_LABELS[a.status]}</span></td>
              <td>{new Date(a.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProfilePanel() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name,
    headline: user.headline || "",
    location: user.location || "",
    bio: user.bio || "",
    skills: (user.skills || []).join(", "),
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.put("/candidate/profile", form);
      let latestUser = data.user;

      if (resumeFile) {
        const fd = new FormData();
        fd.append("resume", resumeFile);
        const res = await api.post("/candidate/resume", fd, { headers: { "Content-Type": "multipart/form-data" } });
        latestUser = res.data.user;
      }

      updateUser(latestUser);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save profile.");
    }
  };

  return (
    <div className="card card-pad" style={{ maxWidth: "560px" }}>
      {saved && <div className="alert alert-success">Profile updated.</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Full name</label>
          <input name="name" value={form.name} onChange={handleChange} />
        </div>
        <div className="field">
          <label>Headline</label>
          <input name="headline" value={form.headline} onChange={handleChange} placeholder="e.g. Frontend Developer, 3 years" />
        </div>
        <div className="field">
          <label>Location</label>
          <input name="location" value={form.location} onChange={handleChange} />
        </div>
        <div className="field">
          <label>Skills</label>
          <input name="skills" value={form.skills} onChange={handleChange} placeholder="Comma-separated, e.g. React, Node.js, SQL" />
        </div>
        <div className="field">
          <label>Bio</label>
          <textarea name="bio" value={form.bio} onChange={handleChange} />
        </div>
        <div className="field">
          <label>Resume</label>
          {user.resumeOriginalName && (
            <p style={{ fontSize: "0.85rem", marginBottom: "8px" }}>
              Current: <a href={`${SERVER_ORIGIN}${user.resumeUrl}`} target="_blank" rel="noreferrer" style={{ color: "var(--brand)" }}>{user.resumeOriginalName}</a>
            </p>
          )}
          <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setResumeFile(e.target.files[0])} />
          <div className="hint">Upload a general resume to keep on file (optional — you can also attach one per application).</div>
        </div>
        <button className="btn btn-primary" type="submit">Save profile</button>
      </form>
    </div>
  );
}

export default function CandidateDashboard() {
  const [tab, setTab] = useState("applications");

  return (
    <div className="container section">
      <h1 style={{ fontSize: "1.7rem" }}>Candidate dashboard</h1>

      <div className="dashboard">
        <div className="dashboard-nav">
          <button className={tab === "applications" ? "active" : ""} onClick={() => setTab("applications")}>My Applications</button>
          <button className={tab === "profile" ? "active" : ""} onClick={() => setTab("profile")}>Profile</button>
          <Link to="/jobs" className="btn btn-outline btn-sm" style={{ marginTop: "10px", width: "100%" }}>
            Browse jobs
          </Link>
        </div>

        <div>
          {tab === "applications" && <ApplicationsPanel />}
          {tab === "profile" && <ProfilePanel />}
        </div>
      </div>
    </div>
  );
}
