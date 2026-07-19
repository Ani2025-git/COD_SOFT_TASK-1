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

function JobsPanel({ jobs, onRefresh, onViewApplicants }) {
  const closeJob = async (job) => {
    await api.put(`/jobs/${job._id}`, { status: job.status === "open" ? "closed" : "open" });
    onRefresh();
  };
  const deleteJob = async (job) => {
    if (!confirm(`Delete "${job.title}"? This cannot be undone.`)) return;
    await api.delete(`/jobs/${job._id}`);
    onRefresh();
  };

  if (jobs.length === 0)
    return (
      <div className="empty-state">
        <p>You haven't posted any jobs yet.</p>
        <Link to="/employer/post-job" className="btn btn-primary">Post your first job</Link>
      </div>
    );

  return (
    <div className="table-wrap card">
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Status</th>
            <th>Applicants</th>
            <th>Posted</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job._id}>
              <td><Link to={`/jobs/${job._id}`} style={{ fontWeight: 600, color: "var(--brand)" }}>{job.title}</Link></td>
              <td><span className={`status-badge ${job.status === "open" ? "status-submitted" : "status-rejected"}`}>{job.status}</span></td>
              <td>
                <button className="btn btn-outline btn-sm" onClick={() => onViewApplicants(job)}>
                  {job.applicantCount} applicant{job.applicantCount === 1 ? "" : "s"}
                </button>
              </td>
              <td>{new Date(job.createdAt).toLocaleDateString()}</td>
              <td style={{ display: "flex", gap: "6px" }}>
                <Link to={`/employer/edit-job/${job._id}`} className="btn btn-outline btn-sm">Edit</Link>
                <button className="btn btn-outline btn-sm" onClick={() => closeJob(job)}>
                  {job.status === "open" ? "Close" : "Reopen"}
                </button>
                <button className="btn btn-danger-outline btn-sm" onClick={() => deleteJob(job)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ApplicantsPanel({ job, onBack }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get(`/applications/job/${job._id}`).then(({ data }) => setApplications(data.applications)).finally(() => setLoading(false));
  };

  useEffect(load, [job._id]);

  const updateStatus = async (appId, status) => {
    await api.put(`/applications/${appId}/status`, { status });
    load();
  };

  return (
    <div>
      <button className="btn btn-outline btn-sm" style={{ marginBottom: "16px" }} onClick={onBack}>← Back to jobs</button>
      <h3>Applicants for "{job.title}"</h3>

      {loading ? (
        <div className="spinner" />
      ) : applications.length === 0 ? (
        <div className="empty-state"><p>No applicants yet.</p></div>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Resume</th>
                <th>Status</th>
                <th>Applied</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a._id}>
                  <td>{a.fullName}</td>
                  <td>{a.email}</td>
                  <td>
                    <a href={`${SERVER_ORIGIN}${a.resumeUrl}`} target="_blank" rel="noreferrer" style={{ color: "var(--brand)", fontWeight: 600 }}>
                      View resume
                    </a>
                  </td>
                  <td>
                    <select value={a.status} onChange={(e) => updateStatus(a._id, e.target.value)}>
                      {Object.entries(STATUS_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>{label}</option>
                      ))}
                    </select>
                  </td>
                  <td>{new Date(a.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ProfilePanel() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name,
    companyName: user.companyName || "",
    companyWebsite: user.companyWebsite || "",
    companyDescription: user.companyDescription || "",
  });
  const [saved, setSaved] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { data } = await api.put("/employer/profile", form);
    updateUser(data.user);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="card card-pad" style={{ maxWidth: "560px" }}>
      {saved && <div className="alert alert-success">Profile updated.</div>}
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Your name</label>
          <input name="name" value={form.name} onChange={handleChange} />
        </div>
        <div className="field">
          <label>Company name</label>
          <input name="companyName" value={form.companyName} onChange={handleChange} />
        </div>
        <div className="field">
          <label>Company website</label>
          <input name="companyWebsite" value={form.companyWebsite} onChange={handleChange} placeholder="https://" />
        </div>
        <div className="field">
          <label>Company description</label>
          <textarea name="companyDescription" value={form.companyDescription} onChange={handleChange} />
        </div>
        <button className="btn btn-primary" type="submit">Save profile</button>
      </form>
    </div>
  );
}

export default function EmployerDashboard() {
  const [tab, setTab] = useState("jobs");
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ openJobs: 0, closedJobs: 0, totalApplications: 0 });
  const [selectedJob, setSelectedJob] = useState(null);

  const loadAll = () => {
    api.get("/employer/jobs").then(({ data }) => setJobs(data.jobs));
    api.get("/employer/stats").then(({ data }) => setStats(data));
  };

  useEffect(loadAll, []);

  return (
    <div className="container section">
      <h1 style={{ fontSize: "1.7rem" }}>Employer dashboard</h1>

      <div className="stat-row">
        <div className="stat-card"><div className="num">{stats.openJobs}</div><div className="label">Open jobs</div></div>
        <div className="stat-card"><div className="num">{stats.closedJobs}</div><div className="label">Closed jobs</div></div>
        <div className="stat-card"><div className="num">{stats.totalApplications}</div><div className="label">Total applicants</div></div>
      </div>

      <div className="dashboard">
        <div className="dashboard-nav">
          <button className={tab === "jobs" ? "active" : ""} onClick={() => { setTab("jobs"); setSelectedJob(null); }}>My Jobs</button>
          <button className={tab === "profile" ? "active" : ""} onClick={() => setTab("profile")}>Company Profile</button>
          <Link to="/employer/post-job" className="btn btn-primary btn-sm" style={{ marginTop: "10px", width: "100%" }}>
            + Post a job
          </Link>
        </div>

        <div>
          {tab === "jobs" && !selectedJob && (
            <JobsPanel jobs={jobs} onRefresh={loadAll} onViewApplicants={setSelectedJob} />
          )}
          {tab === "jobs" && selectedJob && (
            <ApplicantsPanel job={selectedJob} onBack={() => setSelectedJob(null)} />
          )}
          {tab === "profile" && <ProfilePanel />}
        </div>
      </div>
    </div>
  );
}
