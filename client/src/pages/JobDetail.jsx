import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .get(`/jobs/${id}`)
      .then(({ data }) => setJob(data.job))
      .catch(() => setError("This job posting could not be found."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container section"><div className="spinner" /></div>;
  if (error || !job)
    return (
      <div className="container section empty-state">
        <p>{error || "Job not found."}</p>
        <Link to="/jobs" className="btn btn-outline">Back to listings</Link>
      </div>
    );

  const salaryText =
    job.salaryMin || job.salaryMax
      ? `${job.currency} ${job.salaryMin?.toLocaleString() || "—"} – ${job.salaryMax?.toLocaleString() || "—"}`
      : null;

  const handleApplyClick = () => {
    if (!user) {
      navigate("/login", { state: { from: `/jobs/${id}/apply` } });
      return;
    }
    if (user.role !== "candidate") return;
    navigate(`/jobs/${id}/apply`);
  };

  return (
    <div className="container section">
      <Link to="/jobs" style={{ fontSize: "0.85rem", color: "var(--ink-soft)" }}>← Back to listings</Link>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "28px", marginTop: "16px" }} className="job-detail-grid">
        <div>
          <div className="card card-pad">
            <div className="job-meta-row">
              <span className="tag tag-accent">{job.jobType}</span>
              <span className="tag">{job.category}</span>
              {job.status === "closed" && <span className="tag tag-danger">Closed</span>}
            </div>
            <h1 style={{ fontSize: "1.8rem" }}>{job.title}</h1>
            <p style={{ color: "var(--ink-soft)", fontWeight: 600 }}>
              {job.companyName} · {job.location}
            </p>

            <h3 style={{ marginTop: "28px" }}>About this role</h3>
            <p style={{ whiteSpace: "pre-line", color: "var(--ink-soft)" }}>{job.description}</p>

            {job.responsibilities && (
              <>
                <h3>Responsibilities</h3>
                <p style={{ whiteSpace: "pre-line", color: "var(--ink-soft)" }}>{job.responsibilities}</p>
              </>
            )}

            {job.requirements && (
              <>
                <h3>Requirements</h3>
                <p style={{ whiteSpace: "pre-line", color: "var(--ink-soft)" }}>{job.requirements}</p>
              </>
            )}
          </div>
        </div>

        <aside>
          <div className="card card-pad" style={{ position: "sticky", top: "84px" }}>
            {salaryText && (
              <>
                <div style={{ fontSize: "0.78rem", color: "var(--ink-faint)", textTransform: "uppercase" }}>Salary range</div>
                <div className="salary" style={{ fontSize: "1.1rem", marginBottom: "16px" }}>{salaryText}</div>
              </>
            )}
            <div style={{ fontSize: "0.78rem", color: "var(--ink-faint)", textTransform: "uppercase" }}>Applicants so far</div>
            <div style={{ marginBottom: "20px" }}>{job.applicantCount || 0}</div>

            {job.status === "closed" ? (
              <button className="btn btn-outline btn-block" disabled>Applications closed</button>
            ) : user?.role === "employer" ? (
              <p style={{ fontSize: "0.85rem", color: "var(--ink-faint)" }}>
                Employer accounts can't apply to jobs.
              </p>
            ) : (
              <button className="btn btn-primary btn-block" onClick={handleApplyClick}>
                Apply for this job
              </button>
            )}

            {job.employer?.companyDescription && (
              <>
                <h4 style={{ marginTop: "24px", fontSize: "0.95rem" }}>About {job.companyName}</h4>
                <p style={{ fontSize: "0.85rem", color: "var(--ink-soft)" }}>{job.employer.companyDescription}</p>
              </>
            )}
            {job.employer?.companyWebsite && (
              <a
                href={job.employer.companyWebsite}
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: "0.85rem", color: "var(--brand)", fontWeight: 600 }}
              >
                Visit company website →
              </a>
            )}
          </div>
        </aside>
      </div>
      <style>{`
        @media (max-width: 820px) {
          .job-detail-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
